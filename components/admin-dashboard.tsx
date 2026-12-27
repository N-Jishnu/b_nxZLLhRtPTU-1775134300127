"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Users,
  IndianRupee,
  ShieldAlert,
  FileCheck,
  MoreHorizontal,
  Check,
  X,
  AlertTriangle,
  ArrowUpRight,
  Activity,
  Zap,
  RefreshCw,
  Clock,
  ChevronLeft,
  ChevronRight,
  Flame,
  Wind,
  CloudRain,
  Filter,
  Loader2,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"

// Types
interface ClaimData {
  id: string
  partnerId: string
  partnerName: string
  triggerType: "heat" | "aqi" | "rain"
  amount: number
  status: "pending" | "approved" | "rejected" | "paid"
  createdAt: string
  location: string
}

interface FraudFlag {
  id: string
  partnerId: string
  partnerName: string
  severity: "low" | "medium" | "high" | "critical"
  payoutAmount: number
  reason: string
  createdAt: string
  status: "open" | "resolved" | "escalated"
}

interface ApiLog {
  id: string
  endpoint: string
  method: string
  status: number
  latency: number
  timestamp: string
}

interface Stats {
  activePartners: number
  totalPayouts: number
  fraudRate: number
  validClaims: number
  partnersChange: number
  payoutsChange: number
  fraudChange: number
  claimsChange: number
}

// Mock data generators
function generateMockStats(): Stats {
  return {
    activePartners: 2847,
    totalPayouts: 4523000,
    fraudRate: 2.3,
    validClaims: 1856,
    partnersChange: 12.5,
    payoutsChange: 8.2,
    fraudChange: -0.4,
    claimsChange: 15.3,
  }
}

function generateMockClaims(page: number, filter: string): { claims: ClaimData[]; total: number } {
  const statuses: ClaimData["status"][] = ["pending", "approved", "rejected", "paid"]
  const triggers: ClaimData["triggerType"][] = ["heat", "aqi", "rain"]
  const locations = ["Mumbai", "Delhi", "Bengaluru", "Chennai", "Kolkata", "Hyderabad"]
  const names = ["Raj Kumar", "Priya Sharma", "Amit Singh", "Neha Patel", "Vikram Rao", "Sita Devi"]

  const allClaims: ClaimData[] = Array.from({ length: 50 }, (_, i) => ({
    id: `CLM-${String(1000 + i).padStart(4, "0")}`,
    partnerId: `PTR-${String(100 + i).padStart(3, "0")}`,
    partnerName: names[i % names.length],
    triggerType: triggers[i % triggers.length],
    amount: Math.floor(Math.random() * 5000) + 500,
    status: statuses[i % statuses.length],
    createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    location: locations[i % locations.length],
  }))

  const filtered = filter === "all" ? allClaims : allClaims.filter((c) => c.status === filter)
  const start = (page - 1) * 10
  return {
    claims: filtered.slice(start, start + 10),
    total: filtered.length,
  }
}

function generateMockFraudFlags(page: number): { flags: FraudFlag[]; total: number } {
  const severities: FraudFlag["severity"][] = ["low", "medium", "high", "critical"]
  const reasons = [
    "Multiple claims from same location",
    "Unusual payout pattern",
    "Velocity threshold exceeded",
    "Duplicate claim detected",
    "Suspicious activity pattern",
  ]
  const names = ["Vikram Rao", "Sita Devi", "Arjun Menon", "Kavita Nair", "Suresh Reddy"]

  const allFlags: FraudFlag[] = Array.from({ length: 25 }, (_, i) => ({
    id: `FRD-${String(500 + i).padStart(4, "0")}`,
    partnerId: `PTR-${String(200 + i).padStart(3, "0")}`,
    partnerName: names[i % names.length],
    severity: severities[i % severities.length],
    payoutAmount: Math.floor(Math.random() * 10000) + 1000,
    reason: reasons[i % reasons.length],
    createdAt: new Date(Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "open",
  }))

  const start = (page - 1) * 10
  return {
    flags: allFlags.slice(start, start + 10),
    total: allFlags.length,
  }
}

function generateMockLogs(page: number): { logs: ApiLog[]; total: number } {
  const endpoints = ["/api/claims", "/api/weather", "/api/partners", "/api/payouts", "/api/triggers"]
  const methods = ["GET", "POST", "PUT"]
  const statuses = [200, 200, 200, 201, 400, 500]

  const allLogs: ApiLog[] = Array.from({ length: 100 }, (_, i) => ({
    id: `LOG-${String(10000 + i).padStart(5, "0")}`,
    endpoint: endpoints[i % endpoints.length],
    method: methods[i % methods.length],
    status: statuses[i % statuses.length],
    latency: Math.floor(Math.random() * 500) + 50,
    timestamp: new Date(Date.now() - i * 60000).toISOString(),
  }))

  const start = (page - 1) * 10
  return {
    logs: allLogs.slice(start, start + 10),
    total: allLogs.length,
  }
}

// Stat Card Component
function StatCard({
  title,
  value,
  change,
  icon: Icon,
  format = "number",
}: {
  title: string
  value: number
  change: number
  icon: React.ElementType
  format?: "number" | "currency" | "percent"
}) {
  const formattedValue =
    format === "currency"
      ? `₹${(value / 100000).toFixed(1)}L`
      : format === "percent"
        ? `${value.toFixed(1)}%`
        : value.toLocaleString("en-IN")

  return (
    <Card className="gap-4 py-5">
      <CardHeader className="pb-0">
        <div className="flex items-center justify-between">
          <CardDescription className="text-sm font-medium">{title}</CardDescription>
          <div className="rounded-lg bg-muted p-2">
            <Icon className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="text-2xl font-bold tracking-tight">{formattedValue}</div>
        <div className="flex items-center gap-1 mt-1">
          <ArrowUpRight
            className={cn(
              "h-3 w-3",
              change >= 0 ? "text-accent" : "text-destructive rotate-180"
            )}
          />
          <span
            className={cn(
              "text-xs font-medium",
              change >= 0 ? "text-accent" : "text-destructive"
            )}
          >
            {Math.abs(change).toFixed(1)}%
          </span>
          <span className="text-xs text-muted-foreground">vs last month</span>
        </div>
      </CardContent>
    </Card>
  )
}

// Trigger Icon Component
function TriggerIcon({ type }: { type: "heat" | "aqi" | "rain" }) {
  const icons = {
    heat: Flame,
    aqi: Wind,
    rain: CloudRain,
  }
  const colors = {
    heat: "text-orange-500",
    aqi: "text-blue-500",
    rain: "text-cyan-500",
  }
  const Icon = icons[type]
  return <Icon className={cn("h-4 w-4", colors[type])} />
}

// Status Badge Component
function StatusBadge({ status }: { status: ClaimData["status"] }) {
  const variants: Record<ClaimData["status"], { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
    pending: { variant: "secondary", label: "Pending" },
    approved: { variant: "outline", label: "Approved" },
    rejected: { variant: "destructive", label: "Rejected" },
    paid: { variant: "default", label: "Paid" },
  }
  const config = variants[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

// Severity Badge Component
function SeverityBadge({ severity }: { severity: FraudFlag["severity"] }) {
  const styles: Record<FraudFlag["severity"], string> = {
    low: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    medium: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    high: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    critical: "bg-red-500/10 text-red-600 border-red-500/20",
  }
  return (
    <Badge variant="outline" className={cn("capitalize", styles[severity])}>
      {severity}
    </Badge>
  )
}

// Pagination Component
function TablePagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}) {
  return (
    <div className="flex items-center justify-between px-2 py-4">
      <p className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

// Stats Tab Content
function StatsTab({ stats }: { stats: Stats }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Active Partners"
          value={stats.activePartners}
          change={stats.partnersChange}
          icon={Users}
        />
        <StatCard
          title="Total Payouts"
          value={stats.totalPayouts}
          change={stats.payoutsChange}
          icon={IndianRupee}
          format="currency"
        />
        <StatCard
          title="Fraud Rate"
          value={stats.fraudRate}
          change={stats.fraudChange}
          icon={ShieldAlert}
          format="percent"
        />
        <StatCard
          title="Valid Claims"
          value={stats.validClaims}
          change={stats.claimsChange}
          icon={FileCheck}
        />
      </div>
    </div>
  )
}

// Claims Tab Content
function ClaimsTab() {
  const [claims, setClaims] = useState<ClaimData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState("all")
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchClaims = useCallback(async () => {
    setIsLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500))
    const data = generateMockClaims(page, filter)
    setClaims(data.claims)
    setTotal(data.total)
    setIsLoading(false)
  }, [page, filter])

  useEffect(() => {
    fetchClaims()
  }, [fetchClaims])

  const handleReview = async (claimId: string, action: "approve" | "reject") => {
    setActionLoading(claimId)
    // Simulate POST /api/admin/claims/:id/review
    await new Promise((resolve) => setTimeout(resolve, 800))
    setClaims((prev) =>
      prev.map((claim) =>
        claim.id === claimId
          ? { ...claim, status: action === "approve" ? "approved" : "rejected" }
          : claim
      )
    )
    setActionLoading(null)
  }

  const totalPages = Math.ceil(total / 10)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={filter} onValueChange={(v) => { setFilter(v); setPage(1); }}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Claims</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={fetchClaims}>
          <RefreshCw className={cn("h-4 w-4 mr-2", isLoading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Claim ID</TableHead>
              <TableHead>Partner</TableHead>
              <TableHead>Trigger</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="w-[70px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : claims.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                  No claims found
                </TableCell>
              </TableRow>
            ) : (
              claims.map((claim) => (
                <TableRow key={claim.id}>
                  <TableCell className="font-medium">{claim.id}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{claim.partnerName}</p>
                      <p className="text-xs text-muted-foreground">{claim.partnerId}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <TriggerIcon type={claim.triggerType} />
                      <span className="capitalize">{claim.triggerType}</span>
                    </div>
                  </TableCell>
                  <TableCell>₹{claim.amount.toLocaleString("en-IN")}</TableCell>
                  <TableCell>
                    <StatusBadge status={claim.status} />
                  </TableCell>
                  <TableCell>{claim.location}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(claim.createdAt).toLocaleDateString("en-IN")}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={claim.status !== "pending" || actionLoading === claim.id}
                        >
                          {actionLoading === claim.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <MoreHorizontal className="h-4 w-4" />
                          )}
                          <span className="sr-only">Actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Review Claim</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleReview(claim.id, "approve")}>
                          <Check className="h-4 w-4 mr-2 text-accent" />
                          Approve
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleReview(claim.id, "reject")}
                          variant="destructive"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Reject
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </Card>
    </div>
  )
}

// Fraud Flags Tab Content
function FraudFlagsTab() {
  const [flags, setFlags] = useState<FraudFlag[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchFlags = useCallback(async () => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    const data = generateMockFraudFlags(page)
    setFlags(data.flags)
    setTotal(data.total)
    setIsLoading(false)
  }, [page])

  useEffect(() => {
    fetchFlags()
  }, [fetchFlags])

  const handleAction = async (flagId: string, action: "resolve" | "escalate") => {
    setActionLoading(flagId)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setFlags((prev) =>
      prev.map((flag) =>
        flag.id === flagId ? { ...flag, status: action === "resolve" ? "resolved" : "escalated" } : flag
      )
    )
    setActionLoading(null)
  }

  const totalPages = Math.ceil(total / 10)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <span className="text-sm text-muted-foreground">
            {total} open fraud alerts require attention
          </span>
        </div>
        <Button variant="outline" size="sm" onClick={fetchFlags}>
          <RefreshCw className={cn("h-4 w-4 mr-2", isLoading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Flag ID</TableHead>
              <TableHead>Partner</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Payout Amount</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : flags.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  No fraud flags found
                </TableCell>
              </TableRow>
            ) : (
              flags.map((flag) => (
                <TableRow key={flag.id}>
                  <TableCell className="font-medium">{flag.id}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{flag.partnerName}</p>
                      <p className="text-xs text-muted-foreground">{flag.partnerId}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <SeverityBadge severity={flag.severity} />
                  </TableCell>
                  <TableCell>₹{flag.payoutAmount.toLocaleString("en-IN")}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{flag.reason}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(flag.createdAt).toLocaleDateString("en-IN")}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAction(flag.id, "resolve")}
                        disabled={flag.status !== "open" || actionLoading === flag.id}
                      >
                        {actionLoading === flag.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Check className="h-3 w-3 mr-1" />
                        )}
                        Resolve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAction(flag.id, "escalate")}
                        disabled={flag.status !== "open" || actionLoading === flag.id}
                        className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/20"
                      >
                        <ArrowUpRight className="h-3 w-3 mr-1" />
                        Escalate
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </Card>
    </div>
  )
}

// Logs & Triggers Tab Content
function LogsTriggersTab() {
  const [logs, setLogs] = useState<ApiLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [thresholds, setThresholds] = useState({
    heat: 42,
    aqi: 150,
    rain: 50,
  })
  const [confirmDialog, setConfirmDialog] = useState<"fire" | "poll" | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const fetchLogs = useCallback(async () => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 400))
    const data = generateMockLogs(page)
    setLogs(data.logs)
    setTotal(data.total)
    setIsLoading(false)
  }, [page])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  const handleDangerAction = async (action: "fire" | "poll") => {
    setActionLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setActionLoading(false)
    setConfirmDialog(null)
  }

  const totalPages = Math.ceil(total / 10)

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return "text-accent"
    if (status >= 400 && status < 500) return "text-amber-500"
    return "text-destructive"
  }

  const getLatencyColor = (latency: number) => {
    if (latency < 100) return "text-accent"
    if (latency < 300) return "text-amber-500"
    return "text-destructive"
  }

  return (
    <div className="space-y-6">
      {/* API Logs Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-muted-foreground" />
            <h3 className="font-semibold">API Logs</h3>
          </div>
          <Button variant="outline" size="sm" onClick={fetchLogs}>
            <RefreshCw className={cn("h-4 w-4 mr-2", isLoading && "animate-spin")} />
            Refresh
          </Button>
        </div>

        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Log ID</TableHead>
                <TableHead>Endpoint</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Latency</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs">{log.id}</TableCell>
                    <TableCell className="font-mono text-sm">{log.endpoint}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {log.method}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={cn("font-mono font-medium", getStatusColor(log.status))}>
                        {log.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className={cn("font-mono text-sm", getLatencyColor(log.latency))}>
                          {log.latency}ms
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(log.timestamp).toLocaleTimeString("en-IN")}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <TablePagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </Card>
      </div>

      {/* Manual Control Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Manual Control Panel
          </CardTitle>
          <CardDescription>Configure trigger thresholds and manual controls</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Trigger Thresholds */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">Trigger Thresholds</h4>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm flex items-center gap-2">
                    <Flame className="h-4 w-4 text-orange-500" />
                    Heat Threshold
                  </label>
                  <span className="text-sm font-mono text-muted-foreground">{thresholds.heat}°C</span>
                </div>
                <Slider
                  value={[thresholds.heat]}
                  onValueChange={([v]) => setThresholds((p) => ({ ...p, heat: v }))}
                  min={30}
                  max={50}
                  step={1}
                />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm flex items-center gap-2">
                    <Wind className="h-4 w-4 text-blue-500" />
                    AQI Threshold
                  </label>
                  <span className="text-sm font-mono text-muted-foreground">{thresholds.aqi}</span>
                </div>
                <Slider
                  value={[thresholds.aqi]}
                  onValueChange={([v]) => setThresholds((p) => ({ ...p, aqi: v }))}
                  min={100}
                  max={300}
                  step={10}
                />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm flex items-center gap-2">
                    <CloudRain className="h-4 w-4 text-cyan-500" />
                    Rain Threshold
                  </label>
                  <span className="text-sm font-mono text-muted-foreground">{thresholds.rain}mm</span>
                </div>
                <Slider
                  value={[thresholds.rain]}
                  onValueChange={([v]) => setThresholds((p) => ({ ...p, rain: v }))}
                  min={10}
                  max={100}
                  step={5}
                />
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border-t pt-6">
            <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
              <h4 className="text-sm font-medium text-destructive mb-3 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Danger Zone
              </h4>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  className="border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                  onClick={() => setConfirmDialog("fire")}
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Fire Trigger
                </Button>
                <Button
                  variant="outline"
                  className="border-amber-500/50 text-amber-600 hover:bg-amber-500 hover:text-white"
                  onClick={() => setConfirmDialog("poll")}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Poll Now
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      {confirmDialog && (
        <AlertDialog open={true} onOpenChange={() => setConfirmDialog(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {confirmDialog === "fire" ? "Fire Manual Trigger" : "Poll Weather Data Now"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {confirmDialog === "fire"
                  ? "This will immediately fire a trigger event for all active policies. This action cannot be undone."
                  : "This will immediately poll all weather data sources and process any pending triggers."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={actionLoading}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => handleDangerAction(confirmDialog)}
                disabled={actionLoading}
                className={
                  confirmDialog === "fire"
                    ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    : "bg-amber-500 text-white hover:bg-amber-600"
                }
              >
                {actionLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {confirmDialog === "fire" ? "Fire Trigger" : "Poll Now"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  )
}

// Main Admin Dashboard Component
export function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      await new Promise((resolve) => setTimeout(resolve, 500))
      setStats(generateMockStats())
      setIsLoading(false)
    }
    loadStats()
  }, [])

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Manage claims, monitor fraud, and control system triggers
          </p>
        </div>

        {/* Tabs Navigation */}
        <Tabs defaultValue="stats" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="stats" className="gap-2">
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Stats</span>
            </TabsTrigger>
            <TabsTrigger value="claims" className="gap-2">
              <FileCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Claims</span>
            </TabsTrigger>
            <TabsTrigger value="fraud" className="gap-2">
              <ShieldAlert className="h-4 w-4" />
              <span className="hidden sm:inline">Fraud Flags</span>
            </TabsTrigger>
            <TabsTrigger value="logs" className="gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Logs & Triggers</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="stats">
            {stats && <StatsTab stats={stats} />}
          </TabsContent>

          <TabsContent value="claims">
            <ClaimsTab />
          </TabsContent>

          <TabsContent value="fraud">
            <FraudFlagsTab />
          </TabsContent>

          <TabsContent value="logs">
            <LogsTriggersTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
