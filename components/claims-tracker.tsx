"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  Flame,
  Wind,
  CloudRain,
  Clock,
  CheckCircle2,
  XCircle,
  Timer,
  IndianRupee,
  FileText,
  ArrowRight,
  Loader2,
  CreditCard,
  AlertCircle,
  Send,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyMedia,
} from "@/components/ui/empty"
import { cn } from "@/lib/utils"

// Types
export type TriggerType = "heat" | "aqi" | "rain"
export type ClaimStatus = "pending" | "approved" | "paid" | "rejected"

export interface ClaimData {
  id: string
  triggerType: TriggerType
  payoutAmount: number
  status: ClaimStatus
  triageEtaSeconds: number
  createdAt: string
  detectedAt: string
  checkedAt?: string
  paidAt?: string
  rejectedAt?: string
  rejectionReason?: string
  payoutRefId?: string
  transactionId?: string
  description: string
}

// Mock data
const mockClaims: ClaimData[] = [
  {
    id: "CLM-2026-001",
    triggerType: "heat",
    payoutAmount: 1500,
    status: "paid",
    triageEtaSeconds: 0,
    createdAt: "2026-03-28T10:30:00",
    detectedAt: "2026-03-28T10:25:00",
    checkedAt: "2026-03-28T11:00:00",
    paidAt: "2026-03-28T12:00:00",
    payoutRefId: "PAY-XK9284",
    transactionId: "TXN-892374",
    description: "Temperature exceeded 42°C threshold",
  },
  {
    id: "CLM-2026-002",
    triggerType: "aqi",
    payoutAmount: 2000,
    status: "pending",
    triageEtaSeconds: 3600,
    createdAt: "2026-04-01T14:20:00",
    detectedAt: "2026-04-01T14:15:00",
    description: "AQI exceeded 300 threshold",
  },
  {
    id: "CLM-2026-003",
    triggerType: "rain",
    payoutAmount: 1200,
    status: "approved",
    triageEtaSeconds: 7200,
    createdAt: "2026-04-02T09:15:00",
    detectedAt: "2026-04-02T09:10:00",
    checkedAt: "2026-04-02T10:00:00",
    description: "Rainfall exceeded 50mm threshold",
  },
  {
    id: "CLM-2026-004",
    triggerType: "heat",
    payoutAmount: 1800,
    status: "rejected",
    triageEtaSeconds: 0,
    createdAt: "2026-03-25T16:45:00",
    detectedAt: "2026-03-25T16:40:00",
    checkedAt: "2026-03-25T17:30:00",
    rejectedAt: "2026-03-25T17:45:00",
    rejectionReason: "Temperature reading was within acceptable variance",
    description: "Temperature exceeded 40°C threshold",
  },
]

// API function
async function fetchClaims(): Promise<ClaimData[]> {
  await new Promise((resolve) => setTimeout(resolve, 1000))
  return mockClaims
}

async function fetchClaimById(id: string): Promise<ClaimData | null> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  return mockClaims.find((claim) => claim.id === id) || null
}

// Helper components
function TriggerIcon({ type, className }: { type: TriggerType; className?: string }) {
  const icons = {
    heat: Flame,
    aqi: Wind,
    rain: CloudRain,
  }
  const colors = {
    heat: "text-orange-400",
    aqi: "text-sky-400",
    rain: "text-blue-400",
  }
  const bgColors = {
    heat: "bg-orange-500/20",
    aqi: "bg-sky-500/20",
    rain: "bg-blue-500/20",
  }
  const Icon = icons[type]
  return (
    <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", bgColors[type], className)}>
      <Icon className={cn("h-5 w-5", colors[type])} />
    </div>
  )
}

function StatusChip({ status }: { status: ClaimStatus }) {
  const styles = {
    pending: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    approved: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    paid: "bg-accent/20 text-accent border-accent/30",
    rejected: "bg-red-500/20 text-red-400 border-red-500/30",
  }
  const icons = {
    pending: Clock,
    approved: CheckCircle2,
    paid: CreditCard,
    rejected: XCircle,
  }
  const Icon = icons[status]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium capitalize",
        styles[status]
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {status}
    </span>
  )
}

function CountdownTimer({ seconds }: { seconds: number }) {
  const [timeLeft, setTimeLeft] = useState(seconds)

  useEffect(() => {
    if (timeLeft <= 0) return
    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [timeLeft])

  if (timeLeft <= 0) {
    return (
      <span className="text-xs text-muted-foreground">Processing</span>
    )
  }

  const hours = Math.floor(timeLeft / 3600)
  const minutes = Math.floor((timeLeft % 3600) / 60)
  const secs = timeLeft % 60

  return (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <Timer className="h-3.5 w-3.5" />
      <span className="font-mono">
        {hours > 0 && `${hours}h `}
        {minutes}m {secs}s
      </span>
    </div>
  )
}

// Timeline component for claim detail
function ClaimTimeline({ claim }: { claim: ClaimData }) {
  const stages = [
    {
      label: "Detected",
      timestamp: claim.detectedAt,
      icon: AlertCircle,
      completed: true,
    },
    {
      label: "Created",
      timestamp: claim.createdAt,
      icon: FileText,
      completed: true,
    },
    {
      label: "Checked",
      timestamp: claim.checkedAt,
      icon: CheckCircle2,
      completed: !!claim.checkedAt,
    },
    {
      label: claim.status === "rejected" ? "Rejected" : "Paid",
      timestamp: claim.status === "rejected" ? claim.rejectedAt : claim.paidAt,
      icon: claim.status === "rejected" ? XCircle : CreditCard,
      completed: claim.status === "paid" || claim.status === "rejected",
    },
  ]

  return (
    <div className="relative space-y-0">
      {stages.map((stage, index) => (
        <div key={stage.label} className="relative flex gap-4 pb-6 last:pb-0">
          {/* Connector line */}
          {index < stages.length - 1 && (
            <div
              className={cn(
                "absolute left-[19px] top-10 h-[calc(100%-24px)] w-0.5",
                stage.completed && stages[index + 1].completed
                  ? "bg-accent"
                  : "bg-border"
              )}
            />
          )}
          {/* Icon */}
          <div
            className={cn(
              "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2",
              stage.completed
                ? stage.label === "Rejected"
                  ? "border-red-500 bg-red-500/20 text-red-400"
                  : "border-accent bg-accent/20 text-accent"
                : "border-border bg-secondary text-muted-foreground"
            )}
          >
            <stage.icon className="h-4 w-4" />
          </div>
          {/* Content */}
          <div className="flex-1 pt-1">
            <p
              className={cn(
                "font-medium",
                stage.completed ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {stage.label}
            </p>
            {stage.timestamp ? (
              <p className="text-sm text-muted-foreground">
                {new Date(stage.timestamp).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Pending</p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

// Appeal form component
function AppealForm({ claimId, onClose }: { claimId: string; onClose: () => void }) {
  const [appealText, setAppealText] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const charCount = appealText.length
  const isValid = charCount >= 5 && charCount <= 280

  const handleSubmit = async () => {
    if (!isValid) return
    setIsSubmitting(true)
    setError(null)
    try {
      const response = await fetch(`/api/claims/${claimId}/appeal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: appealText }),
      })
      if (!response.ok) {
        throw new Error("Failed to submit appeal")
      }
      setSubmitted(true)
    } catch {
      setError("Failed to submit appeal. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="rounded-lg border border-accent/30 bg-accent/10 p-4">
        <div className="flex items-center gap-2 text-accent">
          <CheckCircle2 className="h-5 w-5" />
          <span className="font-medium">Appeal submitted successfully</span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          We will review your appeal and get back to you within 48 hours.
        </p>
        <Button variant="ghost" size="sm" className="mt-3" onClick={onClose}>
          Close
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4 rounded-lg border bg-secondary/30 p-4">
      <div>
        <label htmlFor="appeal-text" className="text-sm font-medium">
          Reason for Appeal
        </label>
        <Textarea
          id="appeal-text"
          placeholder="Explain why you believe this claim should be reconsidered..."
          value={appealText}
          onChange={(e) => setAppealText(e.target.value)}
          className="mt-2 min-h-24 resize-none"
          maxLength={280}
        />
        <div className="mt-2 flex items-center justify-between text-xs">
          <span
            className={cn(
              charCount < 5
                ? "text-muted-foreground"
                : charCount > 280
                  ? "text-destructive"
                  : "text-accent"
            )}
          >
            {charCount}/280 characters (min 5)
          </span>
        </div>
      </div>
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
      <Button
        onClick={handleSubmit}
        disabled={!isValid || isSubmitting}
        className="w-full"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Submit Appeal
          </>
        )}
      </Button>
    </div>
  )
}

// Claim card component
function ClaimCard({ claim, onClick }: { claim: ClaimData; onClick: () => void }) {
  const triggerLabels = {
    heat: "Heat",
    aqi: "AQI",
    rain: "Rain",
  }

  return (
    <Card
      className="cursor-pointer transition-all hover:border-accent/50 hover:shadow-md"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <TriggerIcon type={claim.triggerType} />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-foreground">
                  {triggerLabels[claim.triggerType]} Trigger
                </p>
                <p className="text-sm text-muted-foreground truncate">
                  {claim.id}
                </p>
              </div>
              <StatusChip status={claim.status} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1 text-lg font-semibold text-foreground">
                <IndianRupee className="h-4 w-4" />
                {claim.payoutAmount.toLocaleString("en-IN")}
              </div>
              {(claim.status === "pending" || claim.status === "approved") && (
                <CountdownTimer seconds={claim.triageEtaSeconds} />
              )}
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
        </div>
      </CardContent>
    </Card>
  )
}

// Claim detail sheet content
function ClaimDetailContent({
  claim,
  onClose,
}: {
  claim: ClaimData
  onClose: () => void
}) {
  const [showAppealForm, setShowAppealForm] = useState(false)
  const triggerLabels = {
    heat: "Heat",
    aqi: "AQI",
    rain: "Rain",
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <SheetHeader className="border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <TriggerIcon type={claim.triggerType} />
          <div>
            <SheetTitle className="text-left">
              {triggerLabels[claim.triggerType]} Trigger Claim
            </SheetTitle>
            <SheetDescription className="text-left">
              {claim.id}
            </SheetDescription>
          </div>
        </div>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Payout Amount */}
        <div className="rounded-lg border bg-secondary/30 p-4">
          <p className="text-sm text-muted-foreground">Payout Amount</p>
          <div className="flex items-center gap-1 text-2xl font-bold text-foreground mt-1">
            <IndianRupee className="h-5 w-5" />
            {claim.payoutAmount.toLocaleString("en-IN")}
          </div>
          <div className="mt-2">
            <StatusChip status={claim.status} />
          </div>
        </div>

        {/* Description */}
        <div>
          <p className="text-sm font-medium text-foreground mb-2">Trigger Condition</p>
          <p className="text-sm text-muted-foreground">{claim.description}</p>
        </div>

        {/* Claim Lifecycle Timeline */}
        <div>
          <p className="text-sm font-medium text-foreground mb-4">Claim Lifecycle</p>
          <ClaimTimeline claim={claim} />
        </div>

        {/* Rejection reason */}
        {claim.status === "rejected" && claim.rejectionReason && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4">
            <p className="text-sm font-medium text-red-400 mb-1">Rejection Reason</p>
            <p className="text-sm text-muted-foreground">{claim.rejectionReason}</p>
          </div>
        )}

        {/* Track Payout section for paid claims */}
        {claim.status === "paid" && (
          <div className="rounded-lg border border-accent/30 bg-accent/10 p-4">
            <p className="text-sm font-medium text-accent mb-3">Track Payout</p>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Payout Reference</span>
                <span className="text-sm font-mono text-foreground">{claim.payoutRefId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Transaction ID</span>
                <span className="text-sm font-mono text-foreground">{claim.transactionId}</span>
              </div>
            </div>
          </div>
        )}

        {/* Appeal section for rejected claims */}
        {claim.status === "rejected" && (
          <div>
            {!showAppealForm ? (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowAppealForm(true)}
              >
                <AlertCircle className="h-4 w-4" />
                Appeal this Decision
              </Button>
            ) : (
              <AppealForm claimId={claim.id} onClose={() => setShowAppealForm(false)} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// Main Claims Tracker Component
export function ClaimsTracker({ initialClaimId }: { initialClaimId?: string } = {}) {
  const router = useRouter()
  const [claims, setClaims] = useState<ClaimData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(initialClaimId || null)
  const [selectedClaim, setSelectedClaim] = useState<ClaimData | null>(null)
  const [isLoadingDetail, setIsLoadingDetail] = useState(!!initialClaimId)

  useEffect(() => {
    async function loadClaims() {
      try {
        const data = await fetchClaims()
        setClaims(data)
        
        // If we have an initial claim ID, load its details
        if (initialClaimId) {
          const claim = await fetchClaimById(initialClaimId)
          setSelectedClaim(claim)
          setIsLoadingDetail(false)
        }
      } catch (error) {
        console.error("Failed to load claims:", error)
      } finally {
        setIsLoading(false)
      }
    }
    loadClaims()
  }, [initialClaimId])

  const handleClaimClick = useCallback(async (claimId: string) => {
    setSelectedClaimId(claimId)
    setIsLoadingDetail(true)
    router.push(`/claims/${claimId}`, { scroll: false })
    const claim = await fetchClaimById(claimId)
    setSelectedClaim(claim)
    setIsLoadingDetail(false)
  }, [router])

  const handleSheetClose = useCallback(() => {
    setSelectedClaimId(null)
    setSelectedClaim(null)
    router.push("/claims", { scroll: false })
  }, [router])

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-20" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5 text-muted-foreground" />
            Your Claims
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {claims.length === 0 ? (
            <Empty className="py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileText className="h-5 w-5" />
                </EmptyMedia>
                <EmptyTitle>No claims yet</EmptyTitle>
                <EmptyDescription>
                  Triggers will automatically create claims.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            claims.map((claim) => (
              <ClaimCard
                key={claim.id}
                claim={claim}
                onClick={() => handleClaimClick(claim.id)}
              />
            ))
          )}
        </CardContent>
      </Card>

      {/* Claim Detail Sheet */}
      <Sheet open={!!selectedClaimId} onOpenChange={(open) => !open && handleSheetClose()}>
        <SheetContent 
          className="w-full sm:max-w-md p-0 overflow-hidden"
          aria-describedby={undefined}
        >
          {isLoadingDetail ? (
            <div className="flex h-full items-center justify-center">
              <SheetHeader className="sr-only">
                <SheetTitle>Loading claim details</SheetTitle>
              </SheetHeader>
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : selectedClaim ? (
            <ClaimDetailContent claim={selectedClaim} onClose={handleSheetClose} />
          ) : (
            <div className="flex h-full items-center justify-center">
              <SheetHeader className="sr-only">
                <SheetTitle>Claim not found</SheetTitle>
              </SheetHeader>
              <p className="text-muted-foreground">Claim not found</p>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
