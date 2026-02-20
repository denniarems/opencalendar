import { Link, useRouterState } from "@tanstack/react-router";
import { Authenticated, Unauthenticated } from "convex/react";
import { Calendar, Home, LayoutDashboard, Settings } from "lucide-react";

import { ModeToggle } from "@/components/mode-toggle";
import UserMenu from "@/components/user-menu";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: Home, label: "Home", href: "/" },
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Calendar, label: "Bookings", href: "/bookings" },
  { icon: Settings, label: "Settings", href: "/settings" },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouterState();

  return (
    <div className="flex min-h-svh w-full bg-background transition-colors duration-300">
      <Authenticated>
        {/* Premium Sidebar */}
        <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col border-r border-border/40 bg-card/80 backdrop-blur-xl sm:flex transition-all">
          <div className="flex h-16 items-center px-6">
            <span className="text-xl font-bold tracking-tighter bg-gradient-to-br from-foreground to-muted-foreground bg-clip-text text-transparent">
              OpenCalendar
            </span>
          </div>
          <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
            <div className="mb-4 px-2 text-xs font-semibold tracking-wider text-muted-foreground/60 uppercase">
              Overview
            </div>
            {navItems.map((item) => {
              const isActive = router.location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
                  )}
                >
                  <item.icon className={cn("h-4 w-4 transition-transform group-hover:scale-110", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto p-4 flex flex-col gap-4">
             <div className="flex items-center gap-2 px-2">
               <ModeToggle />
               <span className="text-sm font-medium text-muted-foreground">Theme</span>
             </div>
             <div className="px-2 pb-2">
               <UserMenu />
             </div>
          </div>
        </aside>
        
        {/* Main Content Area */}
        <main className="flex-1 sm:pl-64">
          <div className="mx-auto max-w-7xl p-6 lg:p-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
        </main>
      </Authenticated>
      
      <Unauthenticated>
         {/* Public layout (for Home/Login) */}
         <div className="flex w-full flex-col">
            <header className="flex h-16 items-center justify-between px-6 lg:px-10 max-w-7xl mx-auto w-full">
              <span className="text-xl font-bold tracking-tighter bg-gradient-to-br from-foreground to-muted-foreground bg-clip-text text-transparent">
                OpenCalendar
              </span>
              <div className="flex items-center gap-4">
                 <ModeToggle />
              </div>
            </header>
            <main className="flex-1 max-w-7xl mx-auto w-full p-6 lg:p-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
               {children}
            </main>
         </div>
      </Unauthenticated>
    </div>
  );
}
