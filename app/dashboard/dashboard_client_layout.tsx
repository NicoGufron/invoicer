import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "../components/app_sidebar"

export default function DashboardClientLayout({
    initialUser,
    children,
}: {
    initialUser: any,
    children: React.ReactNode
}) {
    return (
        <SidebarProvider>
            <AppSidebar></AppSidebar>
            <SidebarInset className="min-w-0">
                <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background px-4 md:static md:h-16 md:gap-4">
                    <SidebarTrigger className="size-10 -ml-2 md:size-7 md:ml-0" />
                    <span className="text-lg font-bold text-[var(--primary)] md:hidden">Kuita</span>
                </header>
                <main className="min-w-0 flex-1 bg-[#F6F6F8]">{children}</main>
            </SidebarInset>
        </SidebarProvider>
    )
}