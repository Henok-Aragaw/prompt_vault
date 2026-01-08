import { createFileRoute, Outlet } from '@tanstack/react-router'
import { AppSidebar } from '@/components/app-sidebar'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { authMiddleware } from '@/middleware'

export const Route = createFileRoute('/dashboard')({
  component: DashboardLayout,
  server: {
    middleware: [authMiddleware]
  }
})

function DashboardLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-14 items-center gap-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
          <SidebarTrigger className="hover:bg-foreground/5 transition-colors duration-200" />
          <Separator orientation="vertical" className="h-4" />
          <span className="font-medium text-sm text-muted-foreground">Workspace</span>
        </header>

        <main className="flex-1 bg-background">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}