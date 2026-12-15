import { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import OwnerDashboard from './dashboard/owner';
import TenantDashboard from './dashboard/tenant';

export default function Dashboard() {
    const pageProps = usePage<SharedData & Record<string, any>>().props;
    const role = pageProps.auth?.user?.role;

    if (role === 'owner') {
        return <OwnerDashboard {...pageProps} />;
    }

    if (role === 'tenant') {
        return <TenantDashboard {...(pageProps as any)} />;
    }

    return <OwnerDashboard {...pageProps} />;
}