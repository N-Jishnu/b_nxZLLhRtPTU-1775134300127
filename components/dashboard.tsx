"use client"

import { useState, useEffect } from "react"
import {
  Shield,
  AlertTriangle,
  Sun,
  Cloud,
  CloudRain,
  Wind,
  Thermometer,
  ChevronDown,
  ChevronUp,
  Bell,
  Car,
  Zap,
  Heart,
  Bike,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  ShieldCheck,
  CloudSun,
  Droplets,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia, EmptyContent } from "@/components/ui/empty"
import { cn } from "@/lib/utils"

// Types
interface DashboardData {
  user: {
    name: string
    platform: string
    riskTier: "low" | "medium" | "high"
    phone: string
  }
  stats: {
    premiumsPaid: number
    payoutsReceived: number
    totalClaims: number
    activeDays: number
  }
  claims: Claim[]
  notifications: Notification[]
}

interface Policy {
  id: string
  tier: "Basic" | "Standard" | "Premium"
  weeklyPremium: number
  coverageCap: number
  validUntil: string
  features: string[]
}

interface WeatherForecast {
  current: {
    riskLevel: "low" | "medium" | "high"
    temperature: number
    condition: "sunny" | "cloudy" | "rainy" | "windy"
    aqi: number
  }
  next24h: {
    riskLevel: "low" | "medium" | "high"
    peakRisk: string
    conditions: string[]
  }
  threeDayOutlook: {
    day: string
    condition: "sunny" | "cloudy" | "rainy" | "windy"
    riskLevel: "low" | "medium" | "high"
    aqi: number
    temperature: { min: number; max: number }
  }[]
}

interface Claim {
  id: string
  type: "accident" | "weather" | "health" | "vehicle"
  amount: number
  status: "pending" | "approved" | "rejected"
  date: string
  description: string
}

interface Notification {
  id: string
  title: string
  message: string
  read: boolean
  timestamp: string
}

// Mock API functions
async function fetchDashboardData(): Promise<DashboardData> {
  await new Promise((resolve) => setTimeout(resolve, 1200))
  return {
    user: {
      name: "Rajesh Kumar",
      platform: "Swiggy",
      riskTier: "medium",
      phone: "+91 98765 43210",
    },
    stats: {
      premiumsPaid: 2450,
      payoutsReceived: 8500,
      totalClaims: 3,
      activeDays: 45,
    },
    claims: [
      {
        id: "CLM001",
        type: "accident",
        amount: 5000,
        status: "approved",
        date: "2024-03-28",
        description: "Minor collision during delivery",
      },
      {
        id: "CLM002",
        type: "weather",
        amount: 1500,
        status: "pending",
        date: "2024-03-30",
        description: "Rain damage to delivered items",
      },
      {
        id: "CLM003",
        type: "health",
        amount: 2000,
        status: "rejected",
        date: "2024-03-25",
        description: "Medical checkup claim",
      },
    ],
    notifications: [
      {
        id: "NOT001",
        title: "Policy Renewal",
        message: "Your weekly policy expires in 2 days",
        read: false,
        timestamp: "2024-04-01T10:30:00",
      },
      {
        id: "NOT002",
        title: "Claim Approved",
        message: "Your claim CLM001 has been approved",
        read: false,
        timestamp: "2024-03-31T15:45:00",
      },
      {
        id: "NOT003",
        title: "Weather Alert",
        message: "Heavy rain expected tomorrow. Stay safe!",
        read: true,
        timestamp: "2024-03-30T08:00:00",
      },
    ],
  }
}

async function fetchActivePolicy(): Promise<Policy | null> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  // Return policy or null for empty state
  return {
    id: "POL123456",
    tier: "Standard",
    weeklyPremium: 149,
    coverageCap: 50000,
    validUntil: "2024-04-07",
    features: ["Accident Coverage", "Weather Protection", "Health Support"],
  }
}

async function fetchWeatherForecast(): Promise<WeatherForecast> {
  await new Promise((resolve) => setTimeout(resolve, 1000))
  return {
    current: {
      riskLevel: "medium",
      temperature: 32,
      condition: "cloudy",
      aqi: 145,
    },
    next24h: {
      riskLevel: "high",
      peakRisk: "4:00 PM - 8:00 PM",
      conditions: ["Heavy rain expected", "Poor visibility", "Slippery roads"],
    },
    threeDayOutlook: [
      { day: "Today", condition: "cloudy", riskLevel: "medium", aqi: 145, temperature: { min: 24, max: 32 } },
      { day: "Tomorrow", condition: "rainy", riskLevel: "high", aqi: 120, temperature: { min: 22, max: 28 } },
      { day: "Day After", condition: "sunny", riskLevel: "low", aqi: 85, temperature: { min: 25, max: 34 } },
    ],
  }
}

// Helper components
function RiskBadge({ level, size = "default" }: { level: "low" | "medium" | "high"; size?: "default" | "lg" }) {
  const colors = {
    low: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    medium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    high: "bg-red-500/20 text-red-400 border-red-500/30",
  }

  const labels = {
    low: "Low Risk",
    medium: "Medium Risk",
    high: "High Risk",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        colors[level],
        size === "lg" ? "px-4 py-1.5 text-sm" : "px-2.5 py-0.5 text-xs"
      )}
    >
      <span className={cn("rounded-full", level === "low" ? "bg-emerald-400" : level === "medium" ? "bg-amber-400" : "bg-red-400", size === "lg" ? "h-2 w-2" : "h-1.5 w-1.5")} />
      {labels[level]}
    </span>
  )
}

function WeatherIcon({ condition, className }: { condition: string; className?: string }) {
  const icons = {
    sunny: Sun,
    cloudy: Cloud,
    rainy: CloudRain,
    windy: Wind,
  }
  const Icon = icons[condition as keyof typeof icons] || CloudSun
  return <Icon className={className} />
}

function ClaimTypeIcon({ type }: { type: Claim["type"] }) {
  const icons = {
    accident: Car,
    weather: CloudRain,
    health: Heart,
    vehicle: Bike,
  }
  const Icon = icons[type]
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
      <Icon className="h-4 w-4 text-muted-foreground" />
    </div>
  )
}

function StatusChip({ status }: { status: Claim["status"] }) {
  const styles = {
    pending: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    approved: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    rejected: "bg-red-500/20 text-red-400 border-red-500/30",
  }
  const icons = {
    pending: Clock,
    approved: CheckCircle2,
    rejected: XCircle,
  }
  const Icon = icons[status]

  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium capitalize", styles[status])}>
      <Icon className="h-3 w-3" />
      {status}
    </span>
  )
}

// Loading skeletons
function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-8 w-24 rounded-full" />
      </div>

      {/* Risk cards skeleton */}
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
      </div>

      {/* Policy skeleton */}
      <Skeleton className="h-48 rounded-xl" />

      {/* Stats skeleton */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

// Main Dashboard Component
export function Dashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [policy, setPolicy] = useState<Policy | null | undefined>(undefined)
  const [weather, setWeather] = useState<WeatherForecast | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [forecastExpanded, setForecastExpanded] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    async function loadData() {
      try {
        const [dashboard, policyData, weatherData] = await Promise.all([
          fetchDashboardData(),
          fetchActivePolicy(),
          fetchWeatherForecast(),
        ])
        setDashboardData(dashboard)
        setPolicy(policyData)
        setWeather(weatherData)
      } catch (error) {
        console.error("Failed to load dashboard data:", error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  const unreadCount = dashboardData?.notifications.filter((n) => !n.read).length || 0

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">
          <DashboardSkeleton />
        </div>
      </div>
    )
  }

  if (!dashboardData || !weather) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <AlertTriangle className="h-5 w-5" />
            </EmptyMedia>
            <EmptyTitle>Failed to load dashboard</EmptyTitle>
            <EmptyDescription>Please try refreshing the page</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => window.location.reload()}>Refresh</Button>
          </EmptyContent>
        </Empty>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl p-4 md:p-6 lg:p-8">
        <div className="space-y-6">
          {/* Header */}
          <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/20">
                <Shield className="h-6 w-6 text-accent" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-foreground">
                  Hello, {dashboardData.user.name.split(" ")[0]}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {dashboardData.user.platform} Partner
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <RiskBadge level={dashboardData.user.riskTier} size="lg" />
              <Button
                variant="outline"
                size="icon"
                className="relative"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs font-medium text-accent-foreground">
                    {unreadCount}
                  </span>
                )}
              </Button>
            </div>
          </header>

          {/* Notifications Panel */}
          {showNotifications && (
            <Card className="border-accent/30">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Notifications</CardTitle>
                  <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">
                    Mark all read
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {dashboardData.notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={cn(
                      "flex items-start gap-3 rounded-lg p-3 transition-colors",
                      notification.read ? "bg-transparent" : "bg-secondary/50"
                    )}
                  >
                    <div className={cn("mt-0.5 h-2 w-2 rounded-full", notification.read ? "bg-transparent" : "bg-accent")} />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{notification.title}</p>
                      <p className="text-xs text-muted-foreground">{notification.message}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(notification.timestamp).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Risk Section */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* Current Risk Card */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base font-medium">
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                  Current Risk
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <WeatherIcon condition={weather.current.condition} className="h-8 w-8 text-muted-foreground" />
                      <span className="text-3xl font-semibold">{weather.current.temperature}°C</span>
                    </div>
                    <p className="text-sm text-muted-foreground capitalize">{weather.current.condition}</p>
                  </div>
                  <div className="text-right space-y-2">
                    <RiskBadge level={weather.current.riskLevel} size="lg" />
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Droplets className="h-3 w-3" />
                      <span>AQI: {weather.current.aqi}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Next 24h Forecast Card */}
            <Collapsible open={forecastExpanded} onOpenChange={setForecastExpanded}>
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base font-medium">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      Next 24h Forecast
                    </CardTitle>
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        {forecastExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                    </CollapsibleTrigger>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <RiskBadge level={weather.next24h.riskLevel} size="lg" />
                      <span className="text-xs text-muted-foreground">Peak: {weather.next24h.peakRisk}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {weather.next24h.conditions.map((condition, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {condition}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <CollapsibleContent>
                  <CardFooter className="border-t pt-4">
                    <div className="w-full space-y-3">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">3-Day Outlook</p>
                      <div className="grid gap-3">
                        {weather.threeDayOutlook.map((day, i) => (
                          <div key={i} className="flex items-center justify-between gap-2 rounded-lg bg-secondary/50 p-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <WeatherIcon condition={day.condition} className="h-5 w-5 shrink-0 text-muted-foreground" />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{day.day}</p>
                                <p className="truncate text-xs text-muted-foreground capitalize">{day.condition}</p>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <div className="text-right">
                                <p className="text-xs text-muted-foreground">
                                  {day.temperature.min}°–{day.temperature.max}°
                                </p>
                                <p className="text-xs text-muted-foreground">AQI {day.aqi}</p>
                              </div>
                              <RiskBadge level={day.riskLevel} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardFooter>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          </div>

          {/* Policy Card */}
          {policy === undefined ? (
            <Card>
              <CardContent className="py-8">
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  <span className="text-muted-foreground">Loading policy...</span>
                </div>
              </CardContent>
            </Card>
          ) : policy === null ? (
            <Card className="border-dashed">
              <CardContent className="py-8">
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <ShieldCheck className="h-5 w-5" />
                    </EmptyMedia>
                    <EmptyTitle>No Active Policy</EmptyTitle>
                    <EmptyDescription>
                      Protect yourself with comprehensive gig worker insurance coverage
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                      <Shield className="mr-2 h-4 w-4" />
                      Buy Your First Policy
                    </Button>
                  </EmptyContent>
                </Empty>
              </CardContent>
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="absolute right-0 top-0 h-32 w-32 opacity-5">
                <Shield className="h-full w-full" />
              </div>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20">
                      <ShieldCheck className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Active Policy</CardTitle>
                      <CardDescription>ID: {policy.id}</CardDescription>
                    </div>
                  </div>
                  <Badge className="bg-accent text-accent-foreground">{policy.tier}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Weekly Premium</p>
                    <p className="flex items-center text-xl font-semibold sm:text-2xl">
                      <IndianRupee className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                      {policy.weeklyPremium}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Coverage Cap</p>
                    <p className="flex items-center text-xl font-semibold sm:text-2xl">
                      <IndianRupee className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                      {policy.coverageCap.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="col-span-2 space-y-1 sm:col-span-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Valid Until</p>
                    <p className="text-xl font-semibold sm:text-2xl">
                      {new Date(policy.validUntil).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {policy.features.map((feature, i) => (
                    <Badge key={i} variant="secondary">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="border-t bg-secondary/30">
                <div className="flex w-full flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Auto-renewal enabled</span>
                  <Button variant="outline" size="sm">
                    <FileText className="mr-2 h-4 w-4" />
                    View Details
                  </Button>
                </div>
              </CardFooter>
            </Card>
          )}

          {/* Stats Row */}
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="pt-5">
                <div className="flex flex-col gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/20">
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs text-muted-foreground">Premiums Paid</p>
                    <p className="flex items-center text-lg font-semibold">
                      <IndianRupee className="h-4 w-4 shrink-0" />
                      <span className="truncate">{dashboardData.stats.premiumsPaid.toLocaleString("en-IN")}</span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <div className="flex flex-col gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/20">
                    <TrendingDown className="h-4 w-4 text-accent" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs text-muted-foreground">Payouts Received</p>
                    <p className="flex items-center text-lg font-semibold">
                      <IndianRupee className="h-4 w-4 shrink-0" />
                      <span className="truncate">{dashboardData.stats.payoutsReceived.toLocaleString("en-IN")}</span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <div className="flex flex-col gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/20">
                    <FileText className="h-4 w-4 text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs text-muted-foreground">Total Claims</p>
                    <p className="text-lg font-semibold">{dashboardData.stats.totalClaims}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <div className="flex flex-col gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/20">
                    <Zap className="h-4 w-4 text-amber-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs text-muted-foreground">Active Days</p>
                    <p className="text-lg font-semibold">{dashboardData.stats.activeDays}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Claims */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Recent Claims</CardTitle>
                <Button variant="ghost" size="sm" className="text-accent">
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {dashboardData.claims.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <FileText className="h-5 w-5" />
                    </EmptyMedia>
                    <EmptyTitle>No claims yet</EmptyTitle>
                    <EmptyDescription>Your claims will appear here</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="space-y-3">
                  {dashboardData.claims.map((claim) => (
                    <div
                      key={claim.id}
                      className="flex flex-col gap-3 rounded-lg bg-secondary/50 p-4 transition-colors hover:bg-secondary sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <ClaimTypeIcon type={claim.type} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{claim.description}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {claim.id} &bull; {new Date(claim.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                        <p className="flex items-center font-semibold">
                          <IndianRupee className="h-4 w-4 shrink-0" />
                          {claim.amount.toLocaleString("en-IN")}
                        </p>
                        <StatusChip status={claim.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
