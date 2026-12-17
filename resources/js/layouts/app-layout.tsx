import { FlashToaster } from '@/components/flash-toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

export default ({ children, breadcrumbs, ...props }: AppLayoutProps) => {
    const { errors } = usePage<SharedData>().props;

    useEffect(() => {
        const firstError = Object.values(errors ?? {})[0];
        if (typeof firstError === 'string' && firstError) {
            toast.error(firstError);
        }
    }, [errors]);

    return (
        <TooltipProvider>
            <AppLayoutTemplate breadcrumbs={breadcrumbs} {...props}>
                <FlashToaster />
                {children}
            </AppLayoutTemplate>
        </TooltipProvider>
    );
};