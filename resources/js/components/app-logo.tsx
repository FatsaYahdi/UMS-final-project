import { Building2 } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-[#B91C1C] text-white shadow-2xs">
                <Building2 className="size-4" />
            </div>
            <div className="ml-1.5 grid flex-1 text-left text-sm">
                <span className="truncate leading-tight font-extrabold tracking-tight text-sidebar-foreground">
                    Kost<span className="text-primary">Pilot</span>
                </span>
                <span className="truncate text-[10px] text-stone-500">
                    Management System
                </span>
            </div>
        </>
    );
}