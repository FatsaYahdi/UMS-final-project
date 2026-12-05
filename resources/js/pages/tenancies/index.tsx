import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";



const breadcrumbs:BreadcrumbItem[] = [
    {
        title: 'Tenancies',
        href: '/tenancies',
    }
];

export default function TenanciesIndex() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                Tenancies
            </div>
        </AppLayout>
    );
}
