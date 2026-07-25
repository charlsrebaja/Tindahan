import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Sidebar, MobileSidebar } from "./sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NotificationBell, type NotificationItem } from "@/components/notification-bell";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { User, Settings, LogOut } from "lucide-react";
import { logoutAction } from "./actions";
import { prisma } from "@/lib/prisma";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const [dbUser, lowStockItems, unpaidUtang] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true, role: true, image: true },
    }),
    prisma.product.findMany({
      where: {
        quantity: { lte: prisma.product.fields.reorderLevel },
      },
      select: { id: true, name: true, quantity: true, reorderLevel: true },
      take: 5,
      orderBy: { quantity: "asc" },
    }),
    prisma.utang.findMany({
      where: {
        status: { in: ["UNPAID", "PARTIAL"] },
      },
      select: { id: true, customerName: true, amount: true, paidAmount: true, status: true },
      take: 5,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const currentUser = {
    name: dbUser?.name || session.user.name || "User",
    email: dbUser?.email || session.user.email || "",
    role: dbUser?.role || session.user.role || "STAFF",
    image: dbUser?.image ?? session.user.image ?? null,
  };


  const notifications: NotificationItem[] = [
    ...lowStockItems.map((item) => ({
      id: `stock-${item.id}`,
      type: "LOW_STOCK" as const,
      title: item.name,
      description: `Only ${item.quantity} unit${item.quantity === 1 ? "" : "s"} left in stock (reorder: ${item.reorderLevel}).`,
      href: "/products",
      severity: item.quantity === 0 ? ("high" as const) : ("medium" as const),
    })),
    ...unpaidUtang.map((u) => {
      const remaining = Number(u.amount) - Number(u.paidAmount);
      return {
        id: `utang-${u.id}`,
        type: "UTANG" as const,
        title: `Utang: ${u.customerName}`,
        description: `Outstanding balance of ₱${remaining.toFixed(2)}.`,
        href: "/utang",
        severity: "medium" as const,
      };
    }),
  ];

  return (
    <div className="flex min-h-screen bg-muted/20">
      <Sidebar
        userName={currentUser.name}
        userRole={currentUser.role}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b bg-background px-4 md:px-6 transition-all">
          <div className="flex items-center gap-2 md:hidden">
            <MobileSidebar userName={currentUser.name} userRole={currentUser.role} />
          </div>
          <div className="flex-1 hidden md:block" />
          
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <NotificationBell notifications={notifications} />

            <DropdownMenu>
              <DropdownMenuTrigger className="outline-none">
                <Avatar className="h-8 w-8 cursor-pointer ring-2 ring-transparent transition-all hover:ring-primary/20">
                  {currentUser.image ? (
                    <AvatarImage src={currentUser.image} alt={currentUser.name} />
                  ) : null}
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                    {currentUser.name?.charAt(0)?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{currentUser.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {currentUser.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Link href="/profile" className="flex w-full items-center cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link href="/settings" className="flex w-full items-center cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <form action={logoutAction}>
                  <DropdownMenuItem>
                    <button type="submit" className="flex w-full items-center text-destructive cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Logout</span>
                    </button>
                  </DropdownMenuItem>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="mx-auto w-full max-w-7xl">
            {children}
          </div>
        </div>
      </Sidebar>
    </div>
  );
}
