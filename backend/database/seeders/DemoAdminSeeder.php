<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DemoAdminSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();
        $roleId = DB::table('roles')->where('roleName', 'Super Admin')->value('id');
        if (! $roleId) {
            $roleId = DB::table('roles')->insertGetId([
                'roleName' => 'Super Admin',
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        $password = Hash::make('Demo@12345');
        $user = DB::table('users')->where('email', 'demo.admin@transport.local')->first();
        if (! $user) {
            $userId = DB::table('users')->insertGetId([
                'name' => 'Demo Super Admin',
                'username' => 'superadmin',
                'email' => 'demo.admin@transport.local',
                'isSuperAdmin' => '1',
                'isAdmin' => '1',
                'email_verified_at' => $now,
                'password' => $password,
                'status' => 1,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        } else {
            $userId = $user->id;
            DB::table('users')->where('id', $userId)->update([
                'isSuperAdmin' => '1',
                'isAdmin' => '1',
                'status' => 1,
                'password' => $password,
                'updated_at' => $now,
            ]);
        }

        $link = DB::table('user_has_roles')
            ->where('userId', $userId)
            ->where('roleId', $roleId)
            ->first();
        if (! $link) {
            DB::table('user_has_roles')->insert([
                'userId' => $userId,
                'roleId' => $roleId,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }
}
