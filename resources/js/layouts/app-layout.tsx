import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { TooltipProvider } from '@/components/ui/tooltip';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Toaster } from '@/components/ui/sonner';

interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

export default ({ children, breadcrumbs, ...props }: AppLayoutProps) => {
    const { flash, errors } = usePage<SharedData>().props;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash?.success, flash?.error]);

    useEffect(() => {
        const firstError = Object.values(errors ?? {})[0];
        if (typeof firstError === 'string' && firstError) {
            toast.error(firstError);
        }
    }, [errors]);

    return (
        <TooltipProvider>
            <AppLayoutTemplate breadcrumbs={breadcrumbs} {...props}>
                <Toaster richColors position="bottom-left" />
                {children}
            </AppLayoutTemplate>
        </TooltipProvider>
    );
};