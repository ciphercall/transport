<?php

namespace Tests\Feature;

use App\Models\User;
use App\Pcns\Events;
use App\Pcns\Outbox;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PcnsTest extends TestCase
{
    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'database.connections.sqlite.url' => null,
            'database.connections.sqlite.foreign_key_constraints' => false,
            'pcns.enabled' => true,
            'pcns.sandbox' => false,
            'pcns.app' => 'transport',
            'pcns.origin' => 'http://127.0.0.1:5173',
        ]);
        DB::purge('sqlite');
        foreach ([
            'users',
            'companies',
            'sectors',
            'user_manages_sectors',
            'roles',
            'permissions',
            'user_has_roles',
            'role_has_permissions',
            't_trips',
            'trip_suspense_settlements',
            'pcns_tables',
        ] as $name) {
            $file = glob(database_path('migrations/*_create_'.$name.($name === 'pcns_tables' ? '' : '_table').'.php'))[0];
            $this->runMigration($file);
        }
        $this->runMigration(glob(database_path('migrations/*_create_pcns_embedded_tables.php'))[0]);
        foreach ([1, 2, 3] as $id) {
            DB::table('users')->insert([
                'id' => $id,
                'name' => 'User '.$id,
                'email' => $id.'@example.test',
                'password' => 'dummy',
                'isSuperAdmin' => $id === 1 ? '1' : '0',
                'status' => 1,
            ]);
        }
        DB::table('companies')->insert(['id' => 1, 'nameEn' => 'Company 1']);
        DB::table('companies')->insert(['id' => 2, 'nameEn' => 'Company 2']);
        DB::table('sectors')->insert(['companyId' => 1, 'name' => 'Test']);
        DB::table('user_manages_sectors')->insert(['userId' => 2, 'sectorId' => 1]);
        DB::table('user_manages_sectors')->insert(['userId' => 3, 'sectorId' => 1]);
        DB::table('t_trips')->insert(['companyId' => 1, 'vehicleArrangement' => 'ownVehicle', 'status' => 'delivered']);
        DB::table('trip_suspense_settlements')->insert([
            'trip_id' => 1,
            'settlement_date' => today(),
            'status' => 'pending',
            'created_at' => now(),
        ]);
        $this->admin = User::find(1);
        $this->actingAs($this->admin)->withoutMiddleware(\App\Http\Middleware\JwtMiddleware::class);
        Http::preventStrayRequests();
    }

    private function runMigration(string $file): void
    {
        $method = new \ReflectionMethod(app('migrator'), 'resolvePath');
        $method->invoke(app('migrator'), $file)->up();
    }

    private function emitSettlementPending(?string $suffix = null): void
    {
        $record = Events::settlement(1);
        $this->assertNotNull($record);
        Outbox::emit(
            'transport.trip.settlement_pending',
            $record,
            $suffix ? ['dedupe_suffix' => $suffix] : [],
        );
    }

    public function test_rollback_duplicate_and_reminders(): void
    {
        DB::beginTransaction();
        $this->emitSettlementPending();
        $this->assertDatabaseCount('pcns_notifications', 1);
        $this->assertDatabaseHas('pcns_notifications', [
            'user_id' => 1,
            'event_key' => 'transport.trip.settlement_pending',
            'record_type' => 'trip_settlement',
            'record_id' => '1',
            'company_ref' => '1',
            'priority' => 'high',
        ]);
        $this->assertDatabaseHas('pcns_events', [
            'event_key' => 'transport.trip.settlement_pending',
            'recipient_count' => 1,
            'status' => 'delivered',
        ]);
        DB::rollBack();
        $this->assertDatabaseCount('pcns_notifications', 0);
        $this->assertDatabaseCount('pcns_events', 0);

        DB::table('pcns_rules')->where('event_key', 'transport.trip.settlement_pending')
            ->update(['reminder_minutes' => 10, 'escalate_minutes' => 15]);
        DB::transaction(function () {
            $this->emitSettlementPending();
            $this->emitSettlementPending();
        });
        $this->assertDatabaseCount('pcns_notifications', 1);
        $this->travel(20)->minutes();
        $this->artisan('pcns:reminders')->assertSuccessful();
        $this->assertDatabaseHas('pcns_notifications', [
            'event_key' => 'transport.trip.settlement_overdue',
            'priority' => 'critical',
            'user_id' => 1,
        ]);
        DB::table('trip_suspense_settlements')->update(['status' => 'settled']);
        $this->travel(20)->minutes();
        $this->artisan('pcns:reminders')->assertSuccessful();
        $this->assertDatabaseCount('pcns_notifications', 2);
        Http::assertNothingSent();
    }

    public function test_rule_preview_version_and_permissions(): void
    {
        DB::transaction(fn () => $this->emitSettlementPending());
        $path = '/api/v2/pcns/rules';
        $this->getJson($path)->assertOk()->assertJsonPath('outbox', [])->assertJsonPath('paused', false);
        $this->postJson($path.'/1/preview', ['record_id' => 1])->assertOk()->assertJsonPath('recipients.0.id', 1);
        $this->patchJson($path.'/1', ['version' => 1, 'priority' => 'low'])->assertOk()->assertJsonPath('version', 2);
        $this->patchJson($path.'/1', ['version' => 1])->assertStatus(409);
        $this->assertDatabaseCount('pcns_rule_audit', 1);
        $row = DB::table('pcns_notifications')->first();
        $this->actingAs(User::find(2));
        $this->getJson($path)->assertForbidden();
        $this->getJson('/api/v2/pcns/inbox?company=2')->assertForbidden();
        $this->getJson('/api/v2/pcns/inbox')->assertOk()->assertJsonCount(0, 'data');
        $this->patchJson('/api/v2/pcns/inbox/'.$row->id.'/read')->assertNotFound();
        $this->getJson('/api/v2/pcns/inbox/resolve?record_id=1&route_key='.Events::SETTLEMENT_ROUTE)->assertForbidden();
    }

    public function test_inbox_filters_read_state_and_cursor(): void
    {
        DB::transaction(fn () => $this->emitSettlementPending());
        $row = DB::table('pcns_notifications')->first();

        $this->getJson('/api/v2/pcns/inbox')
            ->assertOk()
            ->assertJsonPath('data.0.event_key', 'transport.trip.settlement_pending')
            ->assertJsonPath('data.0.route_key', Events::SETTLEMENT_ROUTE)
            ->assertJsonPath('data.0.record_id', '1')
            ->assertJsonPath('data.0.unread', true)
            ->assertJsonPath('data.0.title.en', 'Settlement pending')
            ->assertJsonPath('data.0.body.en', 'Review settlement #1 for trip #1.');
        $this->getJson('/api/v2/pcns/inbox/unread-count')->assertOk()->assertJsonPath('data.unread', 1);
        $this->getJson('/api/v2/pcns/inbox?priority=high')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v2/pcns/inbox?priority=low')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/v2/pcns/inbox?company=1')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v2/pcns/inbox?unread=1')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v2/pcns/inbox?user_id=2')->assertStatus(422);

        $this->patchJson('/api/v2/pcns/inbox/'.$row->id.'/read')->assertOk()->assertJsonPath('success', true);
        $this->getJson('/api/v2/pcns/inbox/unread-count')->assertOk()->assertJsonPath('data.unread', 0);
        $this->patchJson('/api/v2/pcns/inbox/99999/read')->assertNotFound();

        DB::transaction(fn () => $this->emitSettlementPending('second'));
        $this->assertDatabaseCount('pcns_notifications', 2);
        $this->postJson('/api/v2/pcns/inbox/read-all')->assertOk()->assertJsonPath('data.updated', 1);
        $this->getJson('/api/v2/pcns/inbox/unread-count')->assertOk()->assertJsonPath('data.unread', 0);

        foreach ([3, 2, 1] as $i) {
            DB::table('pcns_notifications')->insert([
                'user_id' => 1,
                'event_key' => 'transport.trip.settlement_pending',
                'schema_version' => 1,
                'record_type' => 'trip_settlement',
                'record_id' => (string) (10 + $i),
                'company_ref' => '1',
                'title' => json_encode(['en' => 'Row '.$i, 'bn' => 'Row '.$i]),
                'body' => json_encode(['en' => 'Body '.$i, 'bn' => 'Body '.$i]),
                'priority' => 'normal',
                'created_at' => now()->subMinutes($i),
                'updated_at' => now()->subMinutes($i),
            ]);
        }
        $first = $this->getJson('/api/v2/pcns/inbox?limit=2')->assertOk()->assertJsonCount(2, 'data');
        $cursor = $first->json('next_cursor');
        $this->assertNotNull($cursor);
        $second = $this->getJson('/api/v2/pcns/inbox?limit=2&cursor='.urlencode($cursor))
            ->assertOk()
            ->assertJsonCount(2, 'data');
        $this->assertNotNull($second->json('data.0.id'));
    }

    public function test_inbox_isolation_between_users(): void
    {
        DB::transaction(fn () => $this->emitSettlementPending());
        $row = DB::table('pcns_notifications')->first();
        $this->assertDatabaseHas('pcns_notifications', ['user_id' => 1]);

        $this->actingAs(User::find(3));
        $this->getJson('/api/v2/pcns/inbox')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/v2/pcns/inbox/unread-count')->assertOk()->assertJsonPath('data.unread', 0);
        $this->patchJson('/api/v2/pcns/inbox/'.$row->id.'/read')->assertNotFound();
        $this->assertNull(DB::table('pcns_notifications')->where('id', $row->id)->value('read_at'));
    }

    public function test_resolve_link_checks_route_record_and_access(): void
    {
        $this->getJson('/api/v2/pcns/inbox/resolve?record_id=1&route_key='.Events::SETTLEMENT_ROUTE)
            ->assertOk()
            ->assertExactJson(['path' => '/expense-settles-index/1']);
        $this->getJson('/api/v2/pcns/inbox/resolve?record_id=1&route_key=transport.unknown')
            ->assertStatus(422);
        $this->getJson('/api/v2/pcns/inbox/resolve?record_id=abc&route_key='.Events::SETTLEMENT_ROUTE)
            ->assertStatus(422);
        $this->getJson('/api/v2/pcns/inbox/resolve?record_id=999&route_key='.Events::SETTLEMENT_ROUTE)
            ->assertForbidden();
        $this->actingAs(User::find(2))
            ->getJson('/api/v2/pcns/inbox/resolve?record_id=1&route_key='.Events::SETTLEMENT_ROUTE)
            ->assertForbidden();
    }

    public function test_event_matrix_and_local_context(): void
    {
        $this->assertCount(10, Events::all());
        $this->assertCount(5, Events::routes());
        foreach (Events::all() as $def) {
            $this->assertDatabaseHas('permissions', ['name' => $def['permission']]);
        }
        $this->assertDatabaseHas('permissions', ['name' => 'notification.manage']);

        $this->getJson('/api/v2/pcns/context')
            ->assertOk()
            ->assertJsonPath('socket', false)
            ->assertJsonPath('enabled', true)
            ->assertJsonPath('manage', true)
            ->assertJsonPath('sandbox', false)
            ->assertJsonCount(10, 'events');
        $this->getJson('/api/v2/pcns/socket-token')
            ->assertOk()
            ->assertJsonPath('socket', false)
            ->assertJsonPath('url', null)
            ->assertJsonPath('key', null)
            ->assertJsonPath('channel', 'private-user.1');
        $this->postJson('/api/v2/pcns/socket-authorize', ['socket_id' => '1.2', 'token' => 'x'])
            ->assertForbidden();
        Http::assertNothingSent();
    }

    public function test_sandbox_and_disabled_modes(): void
    {
        config(['pcns.sandbox' => true]);
        DB::transaction(fn () => $this->emitSettlementPending());
        $this->assertDatabaseCount('pcns_notifications', 0);
        $this->assertDatabaseHas('pcns_events', ['status' => 'sandbox', 'recipient_count' => 1]);

        config(['pcns.sandbox' => false, 'pcns.enabled' => false]);
        DB::transaction(fn () => $this->emitSettlementPending('again'));
        $this->assertDatabaseCount('pcns_notifications', 0);
        $this->assertDatabaseCount('pcns_events', 1);
    }

    public function test_demo_seed_writes_local_inbox_row(): void
    {
        $this->artisan('pcns:demo-seed')->assertSuccessful();
        $this->assertDatabaseHas('pcns_notifications', [
            'event_key' => 'transport.trip.settlement_pending',
            'user_id' => 1,
        ]);
    }
}
