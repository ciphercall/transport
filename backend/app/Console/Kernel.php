<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule): void
    {
        // $schedule->command('inspire')->hourly();

        if (config('hrm.sync_enabled')) {
            $schedule->command('transport:sync-sectors-from-hrm')
                ->dailyAt('01:45')
                ->withoutOverlapping();
        }

        if (config('pcns.enabled')) {
            $schedule->command('pcns:reminders')->everyMinute()->withoutOverlapping(5);
            $schedule->command('pcns:scan')->hourly()->withoutOverlapping(10);
        }
    }

    /**
     * Register the commands for the application.
     */
    protected function commands(): void
    {
        $this->load(__DIR__.'/Commands');

        require base_path('routes/console.php');
    }
}
