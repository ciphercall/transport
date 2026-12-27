<?php

namespace App\Pcns;

use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

final class Access
{
    public static function active($u): bool
    {
        return $u && (int) $u->status === 1 && (int) ($u->isBanned ?? 0) !== 1 && empty($u->deleted_at);
    }

    public static function isSuperAdmin($u): bool
    {
        return (int) ($u->isSuperAdmin ?? 0) === 1;
    }

    public static function allows($u, string $permission): bool
    {
        if (! self::active($u)) {
            return false;
        }
        if (
            self::isSuperAdmin($u)
            || ((int) ($u->isAdmin ?? 0) === 1 && $permission !== 'notification.manage')
        ) {
            return true;
        }

        return DB::table('user_has_roles as ur')
            ->join('role_has_permissions as rp', 'rp.roleId', '=', 'ur.roleId')
            ->join('permissions as p', 'p.id', '=', 'rp.permissionId')
            ->where('ur.userId', $u->id)
            ->where('p.name', $permission)
            ->exists();
    }

    /** @return Collection<int, object{id:int,name:string}> */
    public static function companies($u): Collection
    {
        $q = DB::table('companies as c')
            ->whereNull('c.deleted_at')
            ->select('c.id', 'c.nameEn as name');
        if (! self::isSuperAdmin($u)) {
            $default = $u->defaultCompanyId ?? null;
            $q->where(function ($scope) use ($u, $default) {
                $scope->whereIn(
                    'c.id',
                    DB::table('user_manages_sectors as us')
                        ->join('sectors as s', 's.id', '=', 'us.sectorId')
                        ->whereNull('s.deleted_at')
                        ->where('us.userId', $u->id)
                        ->select('s.companyId'),
                );
                if ($default) {
                    $scope->orWhere('c.id', $default);
                }
            });
        }

        return $q->orderBy('c.id')->get();
    }

    public static function canView($user, string $routeKey, $record): bool
    {
        if (! self::active($user) || ! $record) {
            return false;
        }
        $permissions = match ($routeKey) {
            Events::SETTLEMENT_ROUTE => ['exSettle.read'],
            Events::TRIP_ROUTE => [
                'trip.cancelled.notify',
                'trip.approval_requested.notify',
                'trip.approved.notify',
            ],
            Events::VEHICLE_ROUTE => [
                'vehicle.fitness_expiring.notify',
                'vehicle.insurance_expiring.notify',
            ],
            Events::MAINTENANCE_ROUTE => ['maintenance.due.notify'],
            Events::FUEL_ROUTE => ['fuel.anomaly_detected.notify'],
            default => [],
        };
        if ($permissions) {
            $ok = false;
            foreach ($permissions as $permission) {
                if (self::allows($user, $permission)) {
                    $ok = true;
                    break;
                }
            }
            if (! $ok) {
                return false;
            }
        }
        $companyId = $record->company_id ?? null;
        if (! $companyId) {
            return self::isSuperAdmin($user);
        }

        return self::companies($user)->contains('id', $companyId);
    }

    public static function resolve($rule, string $eventKey, $record): Collection
    {
        $def = Events::get($eventKey);
        $targets = DB::table('pcns_rule_recipients')->where('rule_id', $rule->id)->get();
        $approverPermission = $def['approver_permission'] ?? null;
        $users = User::query()
            ->where('status', 1)
            ->where(function ($q) use ($targets, $record, $approverPermission) {
                $q->whereIn('id', $targets->where('kind', 'user')->pluck('ref'));
                $q->orWhereIn(
                    'id',
                    DB::table('user_has_roles')
                        ->select('userId')
                        ->whereIn('roleId', $targets->where('kind', 'role')->pluck('ref')),
                );
                if ($targets->contains('kind', 'requester') && ($record->cr_by ?? null)) {
                    $q->orWhere('id', $record->cr_by);
                }
                if ($targets->contains('kind', 'approver')) {
                    $q->orWhere('isSuperAdmin', '1')->orWhere('isAdmin', '1');
                    if ($approverPermission) {
                        $q->orWhereIn(
                            'id',
                            DB::table('user_has_roles as ur')
                                ->join('role_has_permissions as rp', 'rp.roleId', '=', 'ur.roleId')
                                ->join('permissions as p', 'p.id', '=', 'rp.permissionId')
                                ->where('p.name', $approverPermission)
                                ->select('ur.userId'),
                        );
                    }
                }
            });
        if ($rule->sector_id && ! empty($record->company_id)) {
            $users->whereIn(
                'id',
                DB::table('user_manages_sectors as us')
                    ->join('sectors as s', 's.id', '=', 'us.sectorId')
                    ->where('s.companyId', $record->company_id)
                    ->where('s.id', $rule->sector_id)
                    ->whereNull('s.deleted_at')
                    ->select('us.userId'),
            );
        }

        return $users->get()
            ->filter(fn ($u) => self::canView($u, $def['route_key'] ?? '', $record))
            ->values();
    }

    public static function lookupLists($u, array $companyIds): array
    {
        $sectorScope = self::isSuperAdmin($u) ? $companyIds : array_map('intval', $companyIds);

        return [
            'roles' => DB::table('roles')->get(['id', 'roleName as name']),
            'users' => User::where('status', 1)->get(['id', 'name']),
            'sectors' => DB::table('sectors')
                ->whereIn('companyId', $sectorScope)
                ->whereNull('deleted_at')
                ->get(['id', 'name', 'companyId']),
        ];
    }
}
