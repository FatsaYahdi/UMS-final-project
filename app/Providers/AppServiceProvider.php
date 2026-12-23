<?php

namespace App\Providers;

use App\Database\PgBouncerPostgresConnection;
use Illuminate\Database\Connection;
use Illuminate\Database\PostgresConnection;
use Illuminate\Support\ServiceProvider;
use PDO;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        Connection::resolverFor('pgsql', function ($connection, string $database, string $prefix, array $config): PostgresConnection {
            $emulatePrepares = (bool) ($config['options'][PDO::ATTR_EMULATE_PREPARES] ?? false);

            if ($emulatePrepares) {
                return new PgBouncerPostgresConnection($connection, $database, $prefix, $config);
            }

            return new PostgresConnection($connection, $database, $prefix, $config);
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
