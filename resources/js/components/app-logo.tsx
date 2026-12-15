import { Building2 } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Building2 className="size-4" />
            </div>
            <div className="ml-1.5 grid flex-1 text-left text-sm">
                <span className="truncate leading-tight font-bold tracking-tight text-slate-900">
                    KostKu
                </span>
                <span className="truncate text-[11px] text-slate-500">
                    Manajemen Kost
                </span>
            </div>
        </>
    );
}