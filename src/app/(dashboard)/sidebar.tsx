"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface SidebarProps {
  userName: string;
  userRole: string;
  children: React.ReactNode;
}

export const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </svg>
    ),
    roles: ["ADMIN", "STAFF"],
  },
  {
    label: "Products",
    href: "/products",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
      </svg>
    ),
    roles: ["ADMIN", "STAFF"],
  },
  {
    label: "Categories",
    href: "/categories",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M10 3H6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z" />
        <path d="M18 3h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z" />
        <path d="M10 13H6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2Z" />
        <path d="M18 13h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2Z" />
      </svg>
    ),
    roles: ["ADMIN"],
  },
  {
    label: "Suppliers",
    href: "/suppliers",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    roles: ["ADMIN"],
  },
  {
    label: "Stock",
    href: "/stock",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </svg>
    ),
    roles: ["ADMIN", "STAFF"],
  },
  {
    label: "Sales (POS)",
    href: "/sales",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="M6 8h.01" />
        <path d="M10 8h.01" />
        <path d="M14 8h.01" />
        <path d="M18 8h.01" />
        <path d="M8 12h.01" />
        <path d="M12 12h.01" />
        <path d="M16 12h.01" />
        <path d="M7 16h10" />
      </svg>
    ),
    roles: ["ADMIN", "STAFF"],
  },
  {
    label: "Sales History",
    href: "/sales/history",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6" />
        <path d="M16 13H8" />
        <path d="M16 17H8" />
        <path d="M10 9H8" />
      </svg>
    ),
    roles: ["ADMIN", "STAFF"],
  },
  {
    label: "Utang",
    href: "/utang",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
        <path d="M8 7h6" />
        <path d="M8 11h8" />
      </svg>
    ),
    roles: ["ADMIN", "STAFF"],
  },
  {
    label: "Reports",
    href: "/reports",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
      </svg>
    ),
    roles: ["ADMIN", "STAFF"],
  },
  {
    label: "Users",
    href: "/users",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M18 21a8 8 0 0 0-16 0" />
        <circle cx="10" cy="8" r="5" />
        <path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" />
      </svg>
    ),
    roles: ["ADMIN"],
  },
];

function isNavItemActive(pathname: string, itemHref: string, items: { href: string }[]) {
  if (pathname === itemHref) return true;
  if (itemHref === "/dashboard") return false;

  if (pathname.startsWith(itemHref + "/")) {
    const hasMoreSpecific = items.some(
      (other) =>
        other.href !== itemHref &&
        other.href.length > itemHref.length &&
        (pathname === other.href || pathname.startsWith(other.href + "/"))
    );
    return !hasMoreSpecific;
  }

  return false;
}

export function Sidebar({ userName, userRole, children }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const filteredItems = navItems.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <>
      <aside
        className={`fixed top-0 left-0 z-40 hidden md:flex flex-col min-h-screen bg-transparent transition-all duration-300 ease-in-out ${collapsed ? "w-[80px]" : "w-[260px]"
          }`}
      >
        <div className="flex-1 flex flex-col overflow-hidden bg-transparent">
          {/* Logo */}
          <div className={`flex items-center gap-3 border-b border-transparent h-16 shrink-0 transition-all ${collapsed ? "justify-center px-4" : "px-6"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-tindahan-sm.png"
              alt="Tindahan Logo"
              className="h-9 w-auto object-contain shrink-0"
            />
            {!collapsed && (
              <span className="text-2xl font-bold font-signature text-foreground whitespace-nowrap">
                Tindahan
              </span>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 space-y-1">
            {filteredItems.map((item) => {
              const isActive = isNavItemActive(pathname, item.href, filteredItems);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all cursor-pointer ${isActive
                      ? "bg-[#1f50ff] text-white shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    } ${collapsed ? "justify-center" : ""}`}
                >
                  <div className="shrink-0">{item.icon}</div>
                  {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="p-4 border-t border-transparent shrink-0">
            <Button
              variant="outline"
              onClick={() => setCollapsed(!collapsed)}
              className="w-full flex items-center justify-center gap-2 bg-background shadow-sm border text-muted-foreground hover:text-foreground"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              size={collapsed ? "icon" : "default"}
            >
              <ChevronLeft className={`h-4 w-4 transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`} />
              {!collapsed && <span>Collapse</span>}
            </Button>
          </div>
        </div>
      </aside>
      <main className={`flex-1 flex flex-col transition-all duration-300 min-h-screen bg-background md:rounded-l-2xl md:border-l shadow-sm overflow-hidden md:mt-2 md:mb-2 md:mr-2 ${collapsed ? "md:ml-[80px]" : "md:ml-[260px]"
        }`}>
        {children}
      </main>
    </>
  );
}

export function MobileSidebar({ userName, userRole }: { userName: string, userRole: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const filteredItems = navItems.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="outline" size="icon" className="md:hidden shadow-sm shrink-0" />
        }
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle navigation menu</span>
      </SheetTrigger>
      <SheetContent side="left" className="w-[260px] p-0 flex flex-col bg-background">
        <div className="flex items-center gap-3 border-b h-16 px-6 shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-tindahan-sm.png"
            alt="Tindahan Logo"
            className="h-9 w-auto object-contain shrink-0"
          />
          <span className="text-2xl font-bold font-signature text-foreground">
            Tindahan
          </span>
        </div>
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 space-y-1">
          {filteredItems.map((item) => {
            const isActive = isNavItemActive(pathname, item.href, filteredItems);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all cursor-pointer ${isActive
                    ? "bg-[#1f50ff] text-white shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
              >
                <div className="shrink-0">{item.icon}</div>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
