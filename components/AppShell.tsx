"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, FolderKanban, ListChecks, LayoutTemplate, CreditCard, Menu, LogOut, User, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useProfile } from "@/components/providers/ProfileProvider";

const NAV_ITEMS = [
  { key: "dashboard", href: "/dashboard", icon: LayoutDashboard },
  { key: "projects", href: "/projects", icon: FolderKanban },
  { key: "tasks", href: "/tasks", icon: ListChecks },
  { key: "revenue", href: "/revenue", icon: Wallet },
  { key: "templates", href: "/templates", icon: LayoutTemplate },
  { key: "pricing", href: "/pricing", icon: CreditCard },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t, dir } = useLocale();
  const pathname = usePathname();
  const { profile, signOut } = useProfile();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const statusLabel =
    profile?.subscription_status === "active"
      ? t.status.active
      : profile?.subscription_status === "canceled"
        ? t.status.canceled
        : t.status.free;

  const navLinks = (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{t.nav[item.key]}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              T
            </span>
            <span className="text-lg font-semibold tracking-tight">
              {t.app.name}
            </span>
          </Link>

          <div className="ms-4 hidden items-center gap-1 md:flex">{navLinks}</div>

          <div className="ms-auto flex items-center gap-2">
            <LanguageSelector />

            {profile ? (
              <>
                <Badge
                  variant={
                    profile.subscription_status === "active" ? "default" : "secondary"
                  }
                  className="hidden sm:inline-flex"
                >
                  {statusLabel}
                </Badge>
                <Button asChild variant="ghost" size="icon" aria-label={t.nav.account}>
                  <Link href="/account">
                    <User className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => void signOut()}
                  aria-label={t.nav.signOut}
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : null}

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" aria-label={t.nav.openMenu}>
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side={dir === "rtl" ? "left" : "right"} className="w-72">
                <SheetHeader>
                  <SheetTitle>{t.app.name}</SheetTitle>
                </SheetHeader>
                <div className="mt-6 flex flex-col gap-4">
                  {navLinks}
                  {profile ? (
                    <Button
                      variant="outline"
                      className="justify-start"
                      onClick={() => {
                        setMobileOpen(false);
                        void signOut();
                      }}
                    >
                      <LogOut className="h-4 w-4" />
                      {t.nav.signOut}
                    </Button>
                  ) : null}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
