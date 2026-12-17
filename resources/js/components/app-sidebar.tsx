// import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    CreditCard,
    DoorOpen,
    FileBarChart2,
    FileText,
    LayoutGrid,
    Sparkles,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const isOwner = auth.user?.role === 'owner';

    const mainNavItems: NavItem[] = isOwner
        ? [
              { title: 'Dashboard', url: '/dashboard', icon: LayoutGrid },
              { title: 'Rooms', url: '/rooms', icon: DoorOpen },
              { title: 'Tenancies', url: '/tenancies', icon: Users },
              { title: 'Facilities', url: '/facilities', icon: Sparkles },
              { title: 'Invoices', url: '/invoices', icon: FileText },
              { title: 'Payments', url: '/payments', icon: CreditCard },
              { title: 'Income Report', url: '/incomes', icon: FileBarChart2 },
          ]
        : [
              { title: 'My Room', url: '/dashboard', icon: DoorOpen },
              { title: 'My Invoices', url: '/invoices', icon: FileText },
              { title: 'My Payments', url: '/payments', icon: CreditCard },
          ];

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
