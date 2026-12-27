"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Shield,
  LayoutDashboard,
  FileText,
  MapPin,
  User,
  Loader2,
  WifiOff,
  RefreshCw,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/components/ui/use-mobile"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

// Types
interface NavItem {
  href: string
  label: string
  icon: React.ElementType
}

interface SyncState {
  isSyncing: boolean
  pendingCount: number
}

// Navigation items
const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/claims", label: "Claims", icon: FileText },
  { href: "/risk", label: "Risk Explorer", icon: MapPin },
  { href: "/profile", label: "Profile", icon: User },
]

// Network status context
interface NetworkContextValue {
  isOnline: boolean
  syncState: SyncState
  addPendingAction: () => void
  completePendingAction: () => void
}

const NetworkContext = React.createContext<NetworkContextValue>({
  isOnline: true,
  syncState: { isSyncing: false, pendingCount: 0 },
  addPendingAction: () => {},
  completePendingAction: () => {},
})

export function useNetwork() {
  return React.useContext(NetworkContext)
}

// Network provider component
function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [isOnline, setIsOnline] = React.useState(true)
  const [syncState, setSyncState] = React.useState<SyncState>({
    isSyncing: false,
    pendingCount: 0,
  })

  React.useEffect(() => {
    // Set initial state
    setIsOnline(navigator.onLine)

    // Event handlers
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    // Add listeners
    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  const addPendingAction = React.useCallback(() => {
    setSyncState((prev) => ({
      isSyncing: true,
      pendingCount: prev.pendingCount + 1,
    }))
  }, [])

  const completePendingAction = React.useCallback(() => {
    setSyncState((prev) => {
      const newCount = Math.max(0, prev.pendingCount - 1)
      return {
        isSyncing: newCount > 0,
        pendingCount: newCount,
      }
    })
  }, [])

  return (
    <NetworkContext.Provider
      value={{ isOnline, syncState, addPendingAction, completePendingAction }}
    >
      {children}
    </NetworkContext.Provider>
  )
}

// Offline banner component
function OfflineBanner() {
  const { isOnline } = useNetwork()

  if (isOnline) return null

  return (
    <div className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-sm font-medium text-amber-950">
      <WifiOff className="h-4 w-4" />
      <span>You&apos;re offline. Some features may be unavailable.</span>
    </div>
  )
}

// Sync indicator component
function SyncIndicator() {
  const { syncState } = useNetwork()

  if (!syncState.isSyncing) return null

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span className="hidden text-xs sm:inline">Syncing...</span>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>Syncing {syncState.pendingCount} pending change{syncState.pendingCount !== 1 ? "s" : ""}...</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

// Top navigation bar
function TopNavBar() {
  const pathname = usePathname()
  const isMobile = useIsMobile()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
            <Shield className="h-5 w-5 text-accent-foreground" />
          </div>
          <span className="text-lg font-semibold text-foreground">GigShield</span>
        </Link>

        {/* Desktop Navigation */}
        {!isMobile && (
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    size="sm"
                    className={cn(
                      "gap-2",
                      isActive && "bg-secondary text-secondary-foreground"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </nav>
        )}

        {/* Sync indicator */}
        <div className="flex items-center gap-3">
          <SyncIndicator />
        </div>
      </div>
    </header>
  )
}

// Mobile bottom navigation bar
function MobileBottomNav() {
  const pathname = usePathname()
  const isMobile = useIsMobile()

  if (!isMobile) return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-safe">
      <div className="flex h-16 items-center justify-around px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-1 py-2 transition-colors",
                isActive
                  ? "text-accent"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive && "text-accent")} />
              <span className={cn("text-xs font-medium", isActive && "text-accent")}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

// Main App Layout component
export function AppLayout({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile()

  return (
    <NetworkProvider>
      <div className="min-h-screen bg-background">
        <OfflineBanner />
        <TopNavBar />
        <main className={cn("mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8", isMobile && "pb-24")}>
          {children}
        </main>
        <MobileBottomNav />
      </div>
    </NetworkProvider>
  )
}

// Loading state component for the layout
export function AppLayoutLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    </div>
  )
}
