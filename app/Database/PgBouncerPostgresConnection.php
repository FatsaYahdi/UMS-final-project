<?php

namespace App\Database;

use Illuminate\Database\PostgresConnection;

class PgBouncerPostgresConnection extends PostgresConnection
{
    /**
     * Convert booleans to 'true'/'false' strings before parent casts them to int,
     * so PostgreSQL accepts them when PDO::ATTR_EMULATE_PREPARES is enabled.
     *
     * @param  array<mixed>  $bindings
     * @return array<mixed>
     */
    public function prepareBindings(array $bindings): array
    {
        foreach ($bindings as $key => $value) {
            if (is_bool($value)) {
                $bindings[$key] = $value ? 'true' : 'false';
            }
        }

        return parent::prepareBindings($bindings);
    }
}
