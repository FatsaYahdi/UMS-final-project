import { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import OwnerDashboard from './dashboard/owner';
import TenantDashboard from './dashboard/tenant';

type TenantDashboardProps = ComponentProps<typeof TenantDashboard>;

export default function Dashboard() {
    const pageProps = usePage<SharedData & Record<string, unknown>>().props;
    const role = pageProps.auth?.user?.role;

    if (role === 'owner') {
        return <OwnerDashboard {...pageProps} />;
    }

    if (role === 'tenant') {
        return <TenantDashboard {...(pageProps as unknown as TenantDashboardProps)} />;
    }

    return <OwnerDashboard {...pageProps} />;
}