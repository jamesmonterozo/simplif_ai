'use client';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import Logo from '@/components/logo';
import SettingsPanel from '@/components/settings-panel';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2 p-2">
              <Logo />
              <h2 className="text-lg font-bold font-headline group-data-[collapsible=icon]:hidden">
                SimplifAI
              </h2>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SettingsPanel />
          </SidebarContent>
        </Sidebar>
        <SidebarInset className="flex flex-col">
           <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
            <SidebarTrigger className="md:hidden" />
            <div className="flex items-center gap-2 md:hidden">
              <Logo />
              <h2 className="text-lg font-bold font-headline">
                SimplifAI
              </h2>
            </div>
          </header>
          {children}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
