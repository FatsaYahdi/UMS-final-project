import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";



const breadcrumbs:BreadcrumbItem[] = [
    {
        title: 'Invoices',
        href: '/invoices',
    }
];

export default function InvoicesIndex() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                Invoices
            </div>
        </AppLayout>
    );
}
