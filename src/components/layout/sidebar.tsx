
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building,
  ClipboardList,
  FileText,
  HeartPulse,
  BarChart3,
  Home,
  Users,
  Archive,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import Image from 'next/image';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { Company } from '@/lib/definitions';
import { doc } from 'firebase/firestore';


const mainNavItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard General' },
  { href: '/dashboard/empresas', icon: Building, label: 'Empresas' },
  { href: '/dashboard/admin-items', icon: ClipboardList, label: 'Admin Ítems' },
];

const companyNavItems = [
    { href: '/dashboard/empresas/[id]', icon: Home, label: 'Inicio Empresa' },
    { href: '/dashboard/empresas/[id]/edit', icon: Building, label: 'Datos de la Empresa' },
    { href: '/dashboard/empresas/[id]/items', icon: ClipboardList, label: 'Ítems SG-SST' },
    { href: '/dashboard/empresas/[id]/documents', icon: FileText, label: 'Documentos' },
    { href: '/dashboard/empresas/[id]/assets', icon: Archive, label: 'Activos' },
    { href: '/dashboard/empresas/[id]/inspections', icon: HeartPulse, label: 'Inspecciones' },
    { href: '/dashboard/empresas/[id]/statistics', icon: BarChart3, label: 'Registro Novedades' },
    { href: '/dashboard/empresas/[id]/employee-analysis', icon: Users, label: 'Análisis Empleados' },
];


export function AppSidebar() {
  const pathname = usePathname();
  const firestore = useFirestore();

  const empresaIdMatch = pathname.match(/\/dashboard\/empresas\/([^/]+)/);
  const empresaId = empresaIdMatch ? empresaIdMatch[1] : null;

  const companyRef = useMemoFirebase(() => {
    if (!firestore || !empresaId) return null;
    return doc(firestore, 'empresas', empresaId);
  }, [firestore, empresaId]);

  const { data: companyData } = useDoc<Company>(companyRef);

  const logoUrl = companyData?.logoURL;
  const logoAlt = companyData?.nombre || 'Company Logo';


  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 items-center justify-center gap-2 border-b px-4 lg:h-[60px] lg:px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold font-headline">
          <Image src="/logo.png?v=3" alt="SmartSST Logo" width={40} height={40} />
          <span className="group-data-[collapsible=icon]:hidden">SmartSST</span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="flex-1">
        <SidebarMenu>
          {mainNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href) && (item.href.length > 10 ? pathname.length > 10 : pathname.length <= 10) }
                tooltip={{ children: item.label }}
                className="justify-start"
              >
                <Link href={item.href} prefetch={false}>
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
        {empresaId && (
            <>
                <SidebarSeparator />
                <SidebarMenu>
                    <li className='px-4 py-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden'>
                        Empresa Seleccionada
                    </li>
                    {companyNavItems.map((item) => {
                        const finalHref = item.href.replace('[id]', empresaId);
                        // Make matching exact for the main company dashboard page
                        const isActive = item.href.endsWith('[id]') 
                            ? pathname === finalHref 
                            : pathname.startsWith(finalHref);
                        
                        return (
                        <SidebarMenuItem key={item.href}>
                            <SidebarMenuButton
                            asChild
                            isActive={isActive}
                            tooltip={{ children: item.label }}
                            className="justify-start"
                            >
                            <Link href={finalHref} prefetch={false}>
                                <item.icon className="h-4 w-4" />
                                <span>{item.label}</span>
                            </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        );
                    })}
                </SidebarMenu>
            </>
        )}
      </SidebarContent>
      <SidebarFooter className="border-t p-4 h-[120px] flex items-center justify-center">
        <div className="group-data-[collapsible=icon]:hidden w-full h-full flex items-center justify-center">
          {logoUrl && (
             <Image
                src={logoUrl}
                alt={logoAlt}
                width={200}
                height={100}
                className="object-contain max-h-[100px] max-w-full"
              />
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
