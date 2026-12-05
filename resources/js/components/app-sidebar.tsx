import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { BookOpen, Folder, LayoutGrid } from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const isOwner = auth.user?.role === 'owner';

    const mainNavItems: NavItem[] = isOwner
        ? [
              { title: 'Dashboard', url: '/dashboard', icon: LayoutGrid },
              { title: 'Rooms', url: '/rooms', icon: LayoutGrid },
              { title: 'Tenancies', url: '/tenancies', icon: LayoutGrid },
              { title: 'Invoices', url: '/invoices', icon: LayoutGrid },
              { title: 'Payments', url: '/payments', icon: LayoutGrid },
              { title: 'Income Report', url: '/incomes', icon: LayoutGrid },
          ]
        : [
              { title: 'My Room', url: '/dashboard', icon: LayoutGrid },
              { title: 'My Invoices', url: '/invoices', icon: LayoutGrid },
          ];

    // const footerNavItems: NavItem[] = [
    //     {
    //         title: 'Repository',
    //         url: 'https://github.com/laravel/react-starter-kit',
    //         icon: Folder,
    //     },
    //     {
    //         title: 'Documentation',
    //         url: 'https://laravel.com/docs/starter-kits',
    //         icon: BookOpen,
    //     },
    // ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                {/*<NavFooter items={footerNavItems} className="mt-auto" />*/}
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
