"use client"

import * as React from "react"
import Link from "next/link"
import { Bell, AlertTriangle, BookOpen, CheckCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export interface NotificationItem {
  id: string
  type: "LOW_STOCK" | "UTANG"
  title: string
  description: string
  href: string
  date?: string
  severity: "high" | "medium"
}

interface NotificationBellProps {
  notifications: NotificationItem[]
}

export function NotificationBell({ notifications: initialNotifications }: NotificationBellProps) {
  const [notifications, setNotifications] = React.useState(initialNotifications)
  const [cleared, setCleared] = React.useState(false)

  const activeCount = cleared ? 0 : notifications.length

  const handleClearAll = (e: React.MouseEvent) => {
    e.preventDefault()
    setCleared(true)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="outline-none"
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full h-9 w-9 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Open notifications"
          />
        }
      >
        <Bell className="h-5 w-5" />
        {activeCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white shadow-sm animate-pulse">
            {activeCount > 9 ? "9+" : activeCount}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 sm:w-96 p-0 shadow-lg">
        <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" />
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-semibold text-sm text-foreground">
                Notifications
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            {activeCount > 0 && (
              <Badge variant="secondary" className="text-xs px-1.5 py-0 font-bold">
                {activeCount}
              </Badge>
            )}
          </div>
          {activeCount > 0 && (
            <button
              onClick={handleClearAll}
              className="text-xs text-primary hover:underline font-medium flex items-center gap-1 cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all as read
            </button>
          )}
        </div>

        <DropdownMenuGroup className="max-h-[380px] overflow-y-auto divide-y divide-border/50">
          {cleared || notifications.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground space-y-1">
              <div className="flex justify-center">
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                  <Bell className="h-5 w-5 text-muted-foreground/50" />
                </div>
              </div>
              <p className="font-medium text-foreground">No new notifications</p>
              <p className="text-xs text-muted-foreground">All stock items and utang accounts are in good order!</p>
            </div>
          ) : (
            notifications.map((item) => (
              <DropdownMenuItem key={item.id} className="p-0 focus:bg-muted/50 cursor-pointer">
                <Link
                  href={item.href}
                  className="flex items-start gap-3 p-3.5 w-full hover:bg-muted/30 transition-colors"
                >
                  <div
                    className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                      item.type === "LOW_STOCK"
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "bg-destructive/10 text-destructive"
                    }`}
                  >
                    {item.type === "LOW_STOCK" ? (
                      <AlertTriangle className="h-4 w-4" />
                    ) : (
                      <BookOpen className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-foreground truncate">{item.title}</p>
                      <Badge
                        variant={item.severity === "high" ? "destructive" : "secondary"}
                        className="text-[10px] px-1.5 py-0 font-normal shrink-0"
                      >
                        {item.type === "LOW_STOCK" ? "Low Stock" : "Utang"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                    {item.date && (
                      <p className="text-[10px] text-muted-foreground/70 pt-0.5">{item.date}</p>
                    )}
                  </div>
                </Link>
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="m-0" />
        <div className="p-2 bg-muted/20 text-center">
          <Link
            href="/dashboard"
            className="text-xs font-medium text-primary hover:underline cursor-pointer block py-1"
          >
            View Dashboard Overview →
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
