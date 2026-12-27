<?php

namespace App\Pcns;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

final class Events
{
    public const SETTLEMENT_ROUTE = 'transport.trip_settlement.view';

    public const TRIP_ROUTE = 'transport.trip.view';

    public const VEHICLE_ROUTE = 'transport.vehicle.view';

    public const MAINTENANCE_ROUTE = 'transport.maintenance.view';

    public const FUEL_ROUTE = 'transport.fuel.view';

    public static function routes(): array
    {
        return [
            self::SETTLEMENT_ROUTE => ['url_pattern' => '/expense-settles-index/{id}', 'label' => 'Trip settlement'],
            self::TRIP_ROUTE => ['url_pattern' => '/trip-view/{id}', 'label' => 'Trip'],
            self::VEHICLE_ROUTE => ['url_pattern' => '/vehicles-info/{id}', 'label' => 'Vehicle'],
            self::MAINTENANCE_ROUTE => ['url_pattern' => '/request-info/{id}', 'label' => 'Maintenance request'],
            self::FUEL_ROUTE => ['url_pattern' => '/update-fuel/{id}', 'label' => 'Fuel issue'],
        ];
    }

    public static function all(): array
    {
        $settlement = ['{id}', '{trip_id}'];
        $trip = ['{id}', '{trip_id}', '{voucher_number}'];
        $vehicle = ['{id}', '{vehicle_no}'];
        $base = fn (string $permission, array $opts = []) => $opts + [
            'schema_version' => 1,
            'default_priority' => 'high',
            'mandatory' => false,
            'permission' => $permission,
            'condition_fields' => [],
            'recipient_kinds' => ['role', 'user', 'requester', 'approver'],
            'reminder_allowed' => false,
            'escalate_event' => null,
            'approver_permission' => null,
            'record_status' => null,
        ];

        return [
            'transport.trip.settlement_pending' => $base('trip.settlement_pending.notify', [
                'label' => 'Trip settlement pending',
                'record_type' => 'trip_settlement',
                'route_key' => self::SETTLEMENT_ROUTE,
                'placeholders' => $settlement,
                'condition_fields' => [
                    'min_expense' => ['label' => 'Minimum expense', 'record_field' => 'expense_total', 'type' => 'number'],
                ],
                'reminder_allowed' => true,
                'escalate_event' => 'transport.trip.settlement_overdue',
                'approver_permission' => 'exSettle.status',
                'record_status' => 'pending',
            ]),
            'transport.trip.settlement_completed' => $base('trip.settlement_completed.notify', [
                'label' => 'Trip settlement completed',
                'record_type' => 'trip_settlement',
                'route_key' => self::SETTLEMENT_ROUTE,
                'default_priority' => 'normal',
                'placeholders' => $settlement,
                'approver_permission' => 'exSettle.status',
                'record_status' => 'settled',
            ]),
            'transport.trip.settlement_overdue' => $base('trip.settlement_overdue.notify', [
                'label' => 'Trip settlement overdue',
                'record_type' => 'trip_settlement',
                'route_key' => self::SETTLEMENT_ROUTE,
                'default_priority' => 'critical',
                'placeholders' => $settlement,
                'approver_permission' => 'exSettle.status',
                'record_status' => 'pending',
            ]),
            'transport.trip.cancelled' => $base('trip.cancelled.notify', [
                'label' => 'Trip cancelled',
                'record_type' => 'trip',
                'route_key' => self::TRIP_ROUTE,
                'placeholders' => $trip,
                'approver_permission' => 'trip.cancelled.notify',
                'record_status' => 'cancelled',
            ]),
            'transport.trip.approval_requested' => $base('trip.approval_requested.notify', [
                'label' => 'Trip approval requested',
                'record_type' => 'trip',
                'route_key' => self::TRIP_ROUTE,
                'placeholders' => $trip,
                'approver_permission' => 'trip.approved.notify',
                'reminder_allowed' => true,
                'record_status' => 'booked',
            ]),
            'transport.trip.approved' => $base('trip.approved.notify', [
                'label' => 'Trip approved',
                'record_type' => 'trip',
                'route_key' => self::TRIP_ROUTE,
                'default_priority' => 'normal',
                'placeholders' => $trip,
                'approver_permission' => 'trip.approval_requested.notify',
                'record_status' => 'inTransit',
            ]),
            'transport.vehicle.fitness_expiring' => $base('vehicle.fitness_expiring.notify', [
                'label' => 'Vehicle fitness expiring',
                'record_type' => 'vehicle',
                'route_key' => self::VEHICLE_ROUTE,
                'placeholders' => $vehicle,
                'approver_permission' => 'vehicle.fitness_expiring.notify',
            ]),
            'transport.vehicle.insurance_expiring' => $base('vehicle.insurance_expiring.notify', [
                'label' => 'Vehicle insurance expiring',
                'record_type' => 'vehicle',
                'route_key' => self::VEHICLE_ROUTE,
                'placeholders' => $vehicle,
                'approver_permission' => 'vehicle.insurance_expiring.notify',
            ]),
            'transport.maintenance.due' => $base('maintenance.due.notify', [
                'label' => 'Maintenance due',
                'record_type' => 'maintenance_request',
                'route_key' => self::MAINTENANCE_ROUTE,
                'placeholders' => $vehicle,
                'approver_permission' => 'maintenance.due.notify',
                'reminder_allowed' => true,
                'record_status' => 'pending',
            ]),
            'transport.fuel.anomaly_detected' => $base('fuel.anomaly_detected.notify', [
                'label' => 'Fuel anomaly detected',
                'record_type' => 'fuel_issue',
                'route_key' => self::FUEL_ROUTE,
                'placeholders' => $settlement,
                'approver_permission' => 'fuel.anomaly_detected.notify',
                'record_status' => 'valid',
            ]),
        ];
    }

    public static function get(string $key): ?array
    {
        return self::all()[$key] ?? null;
    }

    public static function routeKeys(): array
    {
        return array_keys(self::routes());
    }

    public static function meta(): array
    {
        $out = [];
        foreach (self::all() as $key => $def) {
            $out[] = [
                'event_key' => $key,
                'label' => $def['label'],
                'default_priority' => $def['default_priority'],
                'placeholders' => $def['placeholders'],
                'condition_fields' => $def['condition_fields'],
                'recipient_kinds' => $def['recipient_kinds'],
                'reminder_allowed' => $def['reminder_allowed'],
                'record_type' => $def['record_type'],
                'route_key' => $def['route_key'],
            ];
        }

        return $out;
    }

    public static function routeRecord(string $routeKey, $id): ?object
    {
        return match ($routeKey) {
            self::SETTLEMENT_ROUTE => self::settlement($id),
            self::TRIP_ROUTE => self::trip($id),
            self::VEHICLE_ROUTE => self::vehicle($id),
            self::MAINTENANCE_ROUTE => self::maintenance($id),
            self::FUEL_ROUTE => self::fuel($id),
            default => null,
        };
    }

    public static function eventRecord(string $eventKey, $id): ?object
    {
        $def = self::get($eventKey);

        return $def ? self::routeRecord($def['route_key'], $id) : null;
    }

    public static function settlement($id): ?object
    {
        return DB::table('trip_suspense_settlements as x')
            ->join('t_trips as t', 't.id', '=', 'x.trip_id')
            ->whereNull('t.deleted_at')
            ->where('x.id', $id)
            ->first([
                'x.id',
                'x.trip_id',
                'x.status',
                'x.created_at',
                'x.cr_by',
                'x.expense_total',
                't.companyId as company_id',
                't.voucherNumber as voucher_number',
                't.tripTitle as trip_title',
            ]);
    }

    public static function trip($id): ?object
    {
        return DB::table('t_trips')
            ->whereNull('deleted_at')
            ->where('id', $id)
            ->first([
                'id',
                'companyId as company_id',
                'status',
                'createdBy as cr_by',
                'voucherNumber as voucher_number',
                'tripTitle as trip_title',
                'created_at',
            ]);
    }

    public static function vehicle($id): ?object
    {
        return DB::table('t_vehicles')
            ->whereNull('deleted_at')
            ->where('id', $id)
            ->first(['id', 'companyId as company_id', 'tVehicleNo as vehicle_no', 'created_at']);
    }

    public static function maintenance($id): ?object
    {
        return DB::table('t_vehicle_maintenance_requests as m')
            ->join('t_vehicles as v', 'v.id', '=', 'm.vehicle_id')
            ->whereNull('m.deleted_at')
            ->where('m.id', $id)
            ->first([
                'm.id',
                'm.vehicle_id',
                'm.status',
                'm.request_date',
                'm.created_at',
                'm.cr_by',
                'v.companyId as company_id',
                'v.tVehicleNo as vehicle_no',
            ]);
    }

    public static function fuel($id): ?object
    {
        return DB::table('t_fuel_issues')
            ->where('id', $id)
            ->first(['id', 'company_id', 'vehicle_id', 'trip_id', 'status', 'quantity', 'issue_date', 'created_at', 'cr_by']);
    }

    public static function companyRef(object $record): string
    {
        if (! empty($record->company_id)) {
            return (string) $record->company_id;
        }
        if (! empty($record->trip_id)) {
            $cid = DB::table('t_trips')->where('id', $record->trip_id)->value('companyId');
            if ($cid) {
                return (string) $cid;
            }
        }
        if (! empty($record->vehicle_id)) {
            $cid = DB::table('t_vehicles')->where('id', $record->vehicle_id)->value('companyId');
            if ($cid) {
                return (string) $cid;
            }
        }

        return 'default';
    }

    public static function matches(string $eventKey, object $record, array $conditions): bool
    {
        $def = self::get($eventKey);
        if (! $def) {
            return false;
        }
        foreach (($def['condition_fields'] ?? []) as $key => $meta) {
            $threshold = $conditions[$key] ?? null;
            if ($threshold === null || $threshold === '') {
                continue;
            }
            $field = $meta['record_field'] ?? null;
            if ($field && (float) ($record->$field ?? 0) < (float) $threshold) {
                return false;
            }
        }

        return true;
    }

    public static function statusMatches(string $eventKey, object $record): bool
    {
        $def = self::get($eventKey);
        $expected = $def['record_status'] ?? null;
        if ($expected === null) {
            return true;
        }

        return strtolower((string) ($record->status ?? '')) === $expected;
    }

    public static function placeholderValues(object $record): array
    {
        $isTrip = property_exists($record, 'voucher_number');

        return [
            '{id}' => (string) ($record->id ?? ''),
            '{trip_id}' => (string) ($record->trip_id ?? ($isTrip ? $record->id : '')),
            '{voucher_number}' => (string) ($record->voucher_number ?? ''),
            '{vehicle_no}' => (string) ($record->vehicle_no ?? ''),
        ];
    }

    public static function reminderCandidates(string $eventKey): iterable
    {
        switch ($eventKey) {
            case 'transport.trip.settlement_pending':
                return DB::table('trip_suspense_settlements')
                    ->where('status', 'pending')
                    ->select('id')
                    ->orderBy('id')
                    ->cursor();
            case 'transport.trip.approval_requested':
                return DB::table('t_trips')
                    ->whereNull('deleted_at')
                    ->where('status', 'booked')
                    ->select('id')
                    ->orderBy('id')
                    ->cursor();
            case 'transport.maintenance.due':
                return DB::table('t_vehicle_maintenance_requests')
                    ->whereNull('deleted_at')
                    ->where('status', 'pending')
                    ->select('id')
                    ->orderBy('id')
                    ->cursor();
            default:
                return [];
        }
    }

    public static function scan(): void
    {
        $emit = function (string $eventKey, $record, array $context = []) {
            if (! $record) {
                return;
            }
            DB::transaction(function () use ($eventKey, $record, $context) {
                Outbox::emit($eventKey, $record, $context);
            });
        };

        if (DB::getSchemaBuilder()->hasTable('t_vehicle_documents')) {
            $docs = DB::table('t_vehicle_documents')
                ->whereNull('deleted_at')
                ->whereNotNull('expiryDate')
                ->whereNotNull('vehicleId')
                ->where('status', '!=', 'expired')
                ->get(['id', 'vehicleId', 'type', 'expiryDate', 'reminderDaysBefore']);
            foreach ($docs as $doc) {
                $event = match ($doc->type) {
                    'fitness' => 'transport.vehicle.fitness_expiring',
                    'insurance' => 'transport.vehicle.insurance_expiring',
                    default => null,
                };
                if (! $event) {
                    continue;
                }
                $expiry = Carbon::parse($doc->expiryDate);
                $days = (int) ($doc->reminderDaysBefore ?? 30);
                if ($expiry->isFuture() && now()->diffInDays($expiry, false) > $days) {
                    continue;
                }
                $emit($event, self::vehicle($doc->vehicleId), ['dedupe_suffix' => 'expiry:'.$expiry->toDateString()]);
            }
        }

        if (DB::getSchemaBuilder()->hasTable('t_vehicle_maintenance_requests')) {
            foreach (DB::table('t_vehicle_maintenance_requests')
                ->whereNull('deleted_at')
                ->where('status', 'pending')
                ->select('id')
                ->orderBy('id')
                ->cursor() as $row) {
                $emit('transport.maintenance.due', self::maintenance($row->id));
            }
        }

        if (DB::getSchemaBuilder()->hasTable('t_fuel_issues')) {
            $issues = DB::table('t_fuel_issues')
                ->whereNotNull('vehicle_id')
                ->whereNotNull('quantity')
                ->where('status', 'valid')
                ->orderByDesc('id')
                ->limit(200)
                ->get(['id', 'vehicle_id', 'quantity', 'created_at']);
            foreach ($issues as $issue) {
                $avg = DB::table('t_fuel_issues')
                    ->where('vehicle_id', $issue->vehicle_id)
                    ->where('status', 'valid')
                    ->whereNotNull('quantity')
                    ->where('id', '!=', $issue->id)
                    ->where('created_at', '<', $issue->created_at ?? now())
                    ->avg('quantity');
                if ($avg && $avg > 0 && (float) $issue->quantity > $avg * 1.5) {
                    $emit('transport.fuel.anomaly_detected', self::fuel($issue->id));
                }
            }
        }
    }

    public static function defaultRules(): array
    {
        return [
            'transport.trip.settlement_pending' => [
                'enabled' => true,
                'priority' => 'high',
                'recipients' => [['kind' => 'approver', 'ref' => null]],
                'messages' => [
                    'bn' => ['ট্রিপ সেটেলমেন্ট পর্যালোচনা', 'ট্রিপ #{trip_id} এর সেটেলমেন্ট #{id} অপেক্ষায় আছে।'],
                    'en' => ['Settlement pending', 'Review settlement #{id} for trip #{trip_id}.'],
                ],
            ],
            'transport.trip.settlement_completed' => [
                'enabled' => false,
                'priority' => 'normal',
                'recipients' => [['kind' => 'requester', 'ref' => null]],
                'messages' => [
                    'bn' => ['সেটেলমেন্ট সম্পন্ন', 'ট্রিপ #{trip_id} এর সেটেলমেন্ট #{id} সম্পন্ন হয়েছে।'],
                    'en' => ['Settlement completed', 'Settlement #{id} for trip #{trip_id} has been completed.'],
                ],
            ],
            'transport.trip.settlement_overdue' => [
                'enabled' => false,
                'priority' => 'critical',
                'recipients' => [['kind' => 'approver', 'ref' => null]],
                'messages' => [
                    'bn' => ['সেটেলমেন্ট বিলম্বিত', 'ট্রিপ #{trip_id} এর সেটেলমেন্ট #{id} এখনো অপেক্ষমাণ।'],
                    'en' => ['Settlement overdue', 'Settlement #{id} for trip #{trip_id} is still pending.'],
                ],
            ],
            'transport.trip.cancelled' => [
                'enabled' => false,
                'priority' => 'high',
                'recipients' => [['kind' => 'approver', 'ref' => null]],
                'messages' => [
                    'bn' => ['ট্রিপ বাতিল হয়েছে', 'ট্রিপ #{voucher_number} বাতিল করা হয়েছে।'],
                    'en' => ['Trip cancelled', 'Trip #{voucher_number} was cancelled.'],
                ],
            ],
            'transport.trip.approval_requested' => [
                'enabled' => false,
                'priority' => 'high',
                'recipients' => [['kind' => 'approver', 'ref' => null]],
                'messages' => [
                    'bn' => ['ট্রিপ অনুমোদনের অনুরোধ', 'ট্রিপ #{voucher_number} অনুমোদনের জন্য অপেক্ষমাণ।'],
                    'en' => ['Trip approval requested', 'Trip #{voucher_number} is awaiting approval.'],
                ],
            ],
            'transport.trip.approved' => [
                'enabled' => false,
                'priority' => 'normal',
                'recipients' => [['kind' => 'requester', 'ref' => null]],
                'messages' => [
                    'bn' => ['ট্রিপ অনুমোদিত', 'ট্রিপ #{voucher_number} অনুমোদিত হয়েছে।'],
                    'en' => ['Trip approved', 'Trip #{voucher_number} has been approved.'],
                ],
            ],
            'transport.vehicle.fitness_expiring' => [
                'enabled' => false,
                'priority' => 'high',
                'recipients' => [['kind' => 'approver', 'ref' => null]],
                'messages' => [
                    'bn' => ['ফিটনেস মেয়াদ শেষ হচ্ছে', 'যানবাহন {vehicle_no} এর ফিটনেস শীঘ্রই শেষ হবে।'],
                    'en' => ['Vehicle fitness expiring', 'Fitness of vehicle {vehicle_no} is expiring soon.'],
                ],
            ],
            'transport.vehicle.insurance_expiring' => [
                'enabled' => false,
                'priority' => 'high',
                'recipients' => [['kind' => 'approver', 'ref' => null]],
                'messages' => [
                    'bn' => ['ইনস্যুরেন্স মেয়াদ শেষ হচ্ছে', 'যানবাহন {vehicle_no} এর ইনস্যুরেন্স শীঘ্রই শেষ হবে।'],
                    'en' => ['Vehicle insurance expiring', 'Insurance of vehicle {vehicle_no} is expiring soon.'],
                ],
            ],
            'transport.maintenance.due' => [
                'enabled' => false,
                'priority' => 'high',
                'recipients' => [['kind' => 'approver', 'ref' => null]],
                'messages' => [
                    'bn' => ['রক্ষণাবেক্ষণ প্রয়োজন', 'যানবাহন {vehicle_no} এর রক্ষণাবেক্ষণ অনুরোধ #{id} অপেক্ষমাণ।'],
                    'en' => ['Maintenance due', 'Maintenance request #{id} for vehicle {vehicle_no} is pending.'],
                ],
            ],
            'transport.fuel.anomaly_detected' => [
                'enabled' => false,
                'priority' => 'high',
                'recipients' => [['kind' => 'approver', 'ref' => null]],
                'messages' => [
                    'bn' => ['জ্বালানি অসঙ্গতি', 'জ্বালানি ইস্যু #{id} অস্বাভাবিক বেশি।'],
                    'en' => ['Fuel anomaly detected', 'Fuel issue #{id} is higher than the vehicle average.'],
                ],
            ],
        ];
    }
}
