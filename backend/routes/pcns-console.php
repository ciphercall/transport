<?php

use App\Pcns\Events;
use App\Pcns\Outbox;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

Artisan::command('pcns:reminders', function () {
    if (
        ! config('pcns.enabled')
        || ! Schema::hasTable('pcns_rules')
    ) {
        return 0;
    }
    foreach (Events::all() as $eventKey => $def) {
        if (empty($def['reminder_allowed'])) {
            continue;
        }
        $exists = DB::table('pcns_rules')
            ->where('enabled', true)
            ->where('event_key', $eventKey)
            ->where('reminder_minutes', '>', 0)
            ->exists();
        if (! $exists) {
            continue;
        }
        foreach (Events::reminderCandidates($eventKey) as $row) {
            $record = Events::eventRecord($eventKey, $row->id);
            if (! $record) {
                continue;
            }
            DB::transaction(function () use ($eventKey, $record) {
                Outbox::emit($eventKey, $record, [], true);
            });
        }
    }

    return 0;
});

Artisan::command('pcns:scan', function () {
    if (! config('pcns.enabled')) {
        return 0;
    }
    Events::scan();
    $this->info('PCNS detector scan completed.');

    return 0;
});

Artisan::command('pcns:demo-seed', function () {
    if (! Schema::hasTable('pcns_notifications')) {
        $this->error('Run php artisan migrate first.');

        return 1;
    }
    $admin = DB::table('users')->where('isSuperAdmin', '1')->where('status', 1)->orderBy('id')->first()
        ?? DB::table('users')->where('status', 1)->orderBy('id')->first();
    if (! $admin) {
        $this->error('No active user found.');

        return 1;
    }
    $settlement = DB::table('trip_suspense_settlements')->where('status', 'pending')->orderBy('id')->first();
    if (! $settlement) {
        $trip = DB::table('t_trips')->whereNull('deleted_at')->orderBy('id')->first();
        if (! $trip) {
            $this->error('No trip found for demo notification.');

            return 1;
        }
        $id = DB::table('trip_suspense_settlements')->insertGetId([
            'trip_id' => $trip->id,
            'vehicle_id' => $trip->vehicleId,
            'settlement_date' => today(),
            'status' => 'pending',
            'note' => 'PCNS demo',
            'cr_by' => $admin->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    } else {
        $id = $settlement->id;
    }
    DB::table('pcns_rules')->where('event_key', 'transport.trip.settlement_pending')->update(['enabled' => 1]);
    DB::transaction(function () use ($id) {
        $record = Events::settlement($id);
        if ($record) {
            Outbox::emit('transport.trip.settlement_pending', $record, ['dedupe_suffix' => 'demo:'.now()->timestamp]);
        }
    });
    $this->info("PCNS demo event queued for settlement #$id.");

    return 0;
});
