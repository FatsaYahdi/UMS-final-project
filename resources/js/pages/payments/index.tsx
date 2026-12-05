import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";



const breadcrumbs:BreadcrumbItem[] = [
    {
        title: 'Payments',
        href: '/payments',
    }
];

export default function PaymentsIndex() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                Payments
            </div>
        </AppLayout>
    );
}
