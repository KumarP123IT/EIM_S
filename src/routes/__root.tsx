import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { Bell, Search, Activity } from "lucide-react";
import appCss from "../styles.css?url";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";

function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="text-center">
        <div className="text-7xl font-bold text-gradient">404</div>
        <p className="mt-2 text-sm text-muted-foreground">Signal lost in transit.</p>
        <Link to="/" className="mt-6 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          Return to Command Center
        </Link>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Sentient.HR — Employee Intention Monitoring" },
      { name: "description", content: "AI-powered enterprise platform that detects burnout, resignation intent, and team risk in real time." },
      { property: "og:title", content: "Sentient.HR — Employee Intention Monitoring" },
      { name: "twitter:title", content: "Sentient.HR — Employee Intention Monitoring" },
      { property: "og:description", content: "AI-powered enterprise platform that detects burnout, resignation intent, and team risk in real time." },
      { name: "twitter:description", content: "AI-powered enterprise platform that detects burnout, resignation intent, and team risk in real time." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/7ae088b9-0849-4154-bbfb-5449d917d960/id-preview-c33f6072--214c6c93-5ff1-4f68-8667-75b2fe8a002c.lovable.app-1778499374447.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/7ae088b9-0849-4154-bbfb-5449d917d960/id-preview-c33f6072--214c6c93-5ff1-4f68-8667-75b2fe8a002c.lovable.app-1778499374447.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function TopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/60 bg-background/40 px-3 backdrop-blur-xl">
      <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
      <div className="hidden items-center gap-2 rounded-md border border-border/60 bg-card/40 px-3 py-1.5 text-xs text-muted-foreground md:flex md:w-80">
        <Search className="h-3.5 w-3.5" />
        <span>Search employees, signals, departments…</span>
        <kbd className="ml-auto rounded border border-border/60 px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <div className="hidden items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-[color:var(--success)] md:flex">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--success)] opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--success)]" />
          </span>
          Live · 742 streams
        </div>
        <button className="relative rounded-md p-2 text-muted-foreground hover:bg-card/60 hover:text-foreground">
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[color:var(--danger)]" />
        </button>
        <button className="rounded-md p-2 text-muted-foreground hover:bg-card/60 hover:text-foreground">
          <Activity className="h-4 w-4" />
        </button>
        <div className="ml-1 flex items-center gap-2 rounded-full border border-border/60 bg-card/40 py-1 pl-1 pr-3">
          <div className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-[11px] font-semibold text-primary-foreground">
            AK
          </div>
          <div className="hidden text-xs leading-tight md:block">
            <div className="font-medium">Aiko Kuroda</div>
            <div className="text-[10px] text-muted-foreground">Admin · HQ</div>
          </div>
        </div>
      </div>
    </header>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <SidebarProvider>
        <div className="flex min-h-screen w-full">
          <AppSidebar />
          <div className="flex min-h-screen flex-1 flex-col">
            <TopBar />
            <main className="flex-1 px-4 py-6 md:px-6 lg:px-8">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </QueryClientProvider>
  );
}
