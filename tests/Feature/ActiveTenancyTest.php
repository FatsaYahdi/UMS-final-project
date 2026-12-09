<?php

use App\Models\Room;
use App\Models\User;

it('filters active tenancies with a database boolean literal', function (): void {
    $roomQuery = (new Room)->activeTenancy()->getQuery();
    $userQuery = (new User)->activeTenancy()->getQuery();

    expect($roomQuery->toSql())->toContain('is_active is true');
    expect($userQuery->toSql())->toContain('is_active is true');
});
