import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { ShieldCheck } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="grid min-h-screen w-full md:grid-cols-[auto_1fr] lg:grid-cols-[auto_1fr]">
        <AppSidebar />
        <div className="flex flex-col">
          <Header />
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background">
            {children}
          </main>
          <footer className="bg-background border-t">
            <div className="container py-3 px-4 md:px-6 flex justify-center items-center text-sm">
              <p className="text-xs text-muted-foreground text-center">Copyright © 2025. Todos los derechos reservados. Diseñado por C & J Soluciones en Ingeniería.</p>
            </div>
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
}
