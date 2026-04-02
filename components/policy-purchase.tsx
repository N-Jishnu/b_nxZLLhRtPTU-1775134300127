"use client"

import { useState, useEffect } from "react"
import {
  Shield,
  ShieldCheck,
  Calculator,
  ChevronRight,
  Loader2,
  IndianRupee,
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle2,
  Info,
  TrendingUp,
  Zap,
  Star,
  FileText,
  Calendar,
  ArrowRight,
  Sparkles,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { FieldGroup, Field, FieldLabel, FieldDescription } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia, EmptyContent } from "@/components/ui/empty"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

// Types
interface ActivePolicy {
  id: string
  tier: "Basic" | "Standard" | "Premium"
  weeklyPremium: number
  coverageCap: number
  validFrom: string
  validUntil: string
  status: "active" | "expiring" | "expired"
  features: string[]
  autoRenewal: boolean
}

interface PolicyHistory {
  id: string
  tier: "Basic" | "Standard" | "Premium"
  premium: number
  coverageCap: number
  startDate: string
  endDate: string
  status: "completed" | "cancelled" | "claimed"
  claimsCount: number
  payoutTotal: number
}

interface PremiumQuote {
  baseRate: number
  riskScoreImpact: number
  locationFactor: number
  shiftFactor: number
  tierMultiplier: number
  weeklyPremium: number
  coverageCap: number
}

interface TierDetails {
  name: "Basic" | "Standard" | "Premium"
  weeklyPremium: number
  coverageCap: number
  features: string[]
  popular?: boolean
}

// Mock API functions
async function fetchActivePolicy(): Promise<ActivePolicy | null> {
  await new Promise((resolve) => setTimeout(resolve, 1000))
  // Return null to show purchase flow, or return policy to show status
  return null
  // Uncomment below to test with active policy:
  // return {
  //   id: "POL-2024-001234",
  //   tier: "Standard",
  //   weeklyPremium: 149,
  //   coverageCap: 50000,
  //   validFrom: "2024-04-01",
  //   validUntil: "2024-04-07",
  //   status: "active",
  //   features: ["Accident Coverage", "Weather Protection", "Health Support", "24/7 Claims"],
  //   autoRenewal: true,
  // }
}

async function fetchPolicyHistory(): Promise<PolicyHistory[]> {
  await new Promise((resolve) => setTimeout(resolve, 1200))
  return [
    {
      id: "POL-2024-001233",
      tier: "Standard",
      premium: 149,
      coverageCap: 50000,
      startDate: "2024-03-25",
      endDate: "2024-03-31",
      status: "completed",
      claimsCount: 1,
      payoutTotal: 5000,
    },
    {
      id: "POL-2024-001232",
      tier: "Basic",
      premium: 99,
      coverageCap: 25000,
      startDate: "2024-03-18",
      endDate: "2024-03-24",
      status: "completed",
      claimsCount: 0,
      payoutTotal: 0,
    },
    {
      id: "POL-2024-001231",
      tier: "Standard",
      premium: 149,
      coverageCap: 50000,
      startDate: "2024-03-11",
      endDate: "2024-03-17",
      status: "claimed",
      claimsCount: 2,
      payoutTotal: 12500,
    },
    {
      id: "POL-2024-001230",
      tier: "Premium",
      premium: 249,
      coverageCap: 100000,
      startDate: "2024-03-04",
      endDate: "2024-03-10",
      status: "completed",
      claimsCount: 0,
      payoutTotal: 0,
    },
  ]
}

async function calculateQuote(
  pinCode: string,
  shiftStart: string,
  shiftEnd: string,
  tier: "Basic" | "Standard" | "Premium"
): Promise<PremiumQuote> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  
  const tierMultipliers = {
    Basic: 1,
    Standard: 1.5,
    Premium: 2.5,
  }
  
  const coverageCaps = {
    Basic: 25000,
    Standard: 50000,
    Premium: 100000,
  }
  
  const baseRate = 65
  const riskScoreImpact = 12
  const locationFactor = pinCode.startsWith("4") ? 8 : pinCode.startsWith("5") ? 5 : 10
  const shiftFactor = parseInt(shiftEnd.split(":")[0]) > 18 ? 15 : 8
  const multiplier = tierMultipliers[tier]
  
  const subtotal = baseRate + riskScoreImpact + locationFactor + shiftFactor
  const weeklyPremium = Math.round(subtotal * multiplier)
  
  return {
    baseRate,
    riskScoreImpact,
    locationFactor,
    shiftFactor,
    tierMultiplier: multiplier,
    weeklyPremium,
    coverageCap: coverageCaps[tier],
  }
}

async function createPolicy(
  tier: "Basic" | "Standard" | "Premium",
  pinCode: string,
  shiftStart: string,
  shiftEnd: string
): Promise<{ success: boolean; policyId: string }> {
  await new Promise((resolve) => setTimeout(resolve, 1500))
  return {
    success: true,
    policyId: `POL-2024-${String(Math.floor(Math.random() * 9000) + 1000).padStart(6, "0")}`,
  }
}

// Helper Components
function TierBadge({ tier }: { tier: "Basic" | "Standard" | "Premium" }) {
  const styles = {
    Basic: "bg-slate-500/20 text-slate-300 border-slate-500/30",
    Standard: "bg-accent/20 text-accent border-accent/30",
    Premium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  }
  
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium", styles[tier])}>
      {tier === "Premium" && <Star className="h-3 w-3" />}
      {tier}
    </span>
  )
}

function StatusBadge({ status }: { status: PolicyHistory["status"] | ActivePolicy["status"] }) {
  const styles = {
    active: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    expiring: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    expired: "bg-red-500/20 text-red-400 border-red-500/30",
    completed: "bg-slate-500/20 text-slate-300 border-slate-500/30",
    cancelled: "bg-red-500/20 text-red-400 border-red-500/30",
    claimed: "bg-accent/20 text-accent border-accent/30",
  }
  
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize", styles[status])}>
      {status}
    </span>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-40 rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <Skeleton className="h-48 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  )
}

// Main Component
export function PolicyPurchase() {
  const [activePolicy, setActivePolicy] = useState<ActivePolicy | null | undefined>(undefined)
  const [policyHistory, setPolicyHistory] = useState<PolicyHistory[] | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCalculating, setIsCalculating] = useState(false)
  const [isPurchasing, setIsPurchasing] = useState(false)
  const [purchaseComplete, setPurchaseComplete] = useState(false)
  const [purchasedPolicyId, setPurchasedPolicyId] = useState<string>("")
  
  // Calculator state
  const [pinCode, setPinCode] = useState("400001")
  const [shiftStart, setShiftStart] = useState("09:00")
  const [shiftEnd, setShiftEnd] = useState("18:00")
  const [selectedTier, setSelectedTier] = useState<"Basic" | "Standard" | "Premium">("Standard")
  const [quote, setQuote] = useState<PremiumQuote | null>(null)
  
  // Validation
  const [pinCodeError, setPinCodeError] = useState("")

  const tiers: TierDetails[] = [
    {
      name: "Basic",
      weeklyPremium: quote?.weeklyPremium ? Math.round(quote.weeklyPremium / quote.tierMultiplier) : 99,
      coverageCap: 25000,
      features: ["Accident Coverage", "Basic Health Support"],
    },
    {
      name: "Standard",
      weeklyPremium: quote?.weeklyPremium ? Math.round((quote.weeklyPremium / quote.tierMultiplier) * 1.5) : 149,
      coverageCap: 50000,
      features: ["Accident Coverage", "Weather Protection", "Health Support", "24/7 Claims"],
      popular: true,
    },
    {
      name: "Premium",
      weeklyPremium: quote?.weeklyPremium ? Math.round((quote.weeklyPremium / quote.tierMultiplier) * 2.5) : 249,
      coverageCap: 100000,
      features: ["All Standard Features", "Vehicle Damage", "Income Protection", "Priority Support", "Family Coverage"],
    },
  ]

  useEffect(() => {
    async function loadData() {
      try {
        const [policy, history] = await Promise.all([
          fetchActivePolicy(),
          fetchPolicyHistory(),
        ])
        setActivePolicy(policy)
        setPolicyHistory(history)
      } catch (error) {
        console.error("Failed to load policy data:", error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  const validatePinCode = (value: string) => {
    if (!/^\d{6}$/.test(value)) {
      setPinCodeError("Please enter a valid 6-digit pin code")
      return false
    }
    setPinCodeError("")
    return true
  }

  const handleCalculateQuote = async () => {
    if (!validatePinCode(pinCode)) return
    
    setIsCalculating(true)
    try {
      const result = await calculateQuote(pinCode, shiftStart, shiftEnd, selectedTier)
      setQuote(result)
      toast.success("Quote calculated successfully")
    } catch {
      toast.error("Failed to calculate quote")
    } finally {
      setIsCalculating(false)
    }
  }

  const handleTierChange = async (tier: "Basic" | "Standard" | "Premium") => {
    setSelectedTier(tier)
    if (quote) {
      setIsCalculating(true)
      try {
        const result = await calculateQuote(pinCode, shiftStart, shiftEnd, tier)
        setQuote(result)
      } catch {
        toast.error("Failed to update quote")
      } finally {
        setIsCalculating(false)
      }
    }
  }

  const handleBuyPolicy = async () => {
    setIsPurchasing(true)
    try {
      const result = await createPolicy(selectedTier, pinCode, shiftStart, shiftEnd)
      if (result.success) {
        setPurchasedPolicyId(result.policyId)
        setPurchaseComplete(true)
        toast.success("Policy purchased successfully!")
      }
    } catch {
      toast.error("Failed to purchase policy")
    } finally {
      setIsPurchasing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">
          <LoadingSkeleton />
        </div>
      </div>
    )
  }

  // Purchase Confirmation Screen
  if (purchaseComplete) {
    const selectedTierDetails = tiers.find((t) => t.name === selectedTier)!
    return (
      <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-2xl">
          <Card className="overflow-hidden">
            <div className="bg-accent/10 p-8 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/20">
                <CheckCircle2 className="h-8 w-8 text-accent" />
              </div>
              <h1 className="text-2xl font-semibold">Policy Purchased Successfully!</h1>
              <p className="mt-2 text-muted-foreground">Your coverage is now active</p>
            </div>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div className="rounded-lg bg-secondary/50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Policy ID</span>
                    <span className="font-mono text-sm font-medium">{purchasedPolicyId}</span>
                  </div>
                </div>
                
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Plan</p>
                    <div className="flex items-center gap-2">
                      <TierBadge tier={selectedTier} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Weekly Premium</p>
                    <p className="flex items-center text-lg font-semibold">
                      <IndianRupee className="h-4 w-4" />
                      {quote?.weeklyPremium || selectedTierDetails.weeklyPremium}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Coverage Cap</p>
                    <p className="flex items-center text-lg font-semibold">
                      <IndianRupee className="h-4 w-4" />
                      {(quote?.coverageCap || selectedTierDetails.coverageCap).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Valid Until</p>
                    <p className="text-lg font-semibold">
                      {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="text-sm font-medium">Coverage Includes:</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedTierDetails.features.map((feature) => (
                      <Badge key={feature} variant="secondary" className="text-xs">
                        <CheckCircle2 className="mr-1 h-3 w-3 text-accent" />
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 border-t bg-secondary/30 p-6 sm:flex-row">
              <Button 
                className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                onClick={() => window.location.href = "/dashboard"}
              >
                Go to Dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" className="w-full" onClick={() => window.print()}>
                <FileText className="mr-2 h-4 w-4" />
                Download Receipt
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl p-4 md:p-6 lg:p-8">
        <div className="space-y-6">
          {/* Header */}
          <header className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/20">
              <Shield className="h-6 w-6 text-accent" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Policy Management</h1>
              <p className="text-sm text-muted-foreground">
                {activePolicy ? "Manage your insurance coverage" : "Get protected with flexible weekly plans"}
              </p>
            </div>
          </header>

          {/* Active Policy Status Card */}
          {activePolicy !== undefined && activePolicy !== null ? (
            <Card className="overflow-hidden border-accent/30">
              <div className="absolute right-0 top-0 h-32 w-32 opacity-5">
                <ShieldCheck className="h-full w-full" />
              </div>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20">
                      <ShieldCheck className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Active Policy</CardTitle>
                      <CardDescription className="font-mono text-xs">{activePolicy.id}</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <TierBadge tier={activePolicy.tier} />
                    <StatusBadge status={activePolicy.status} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 sm:grid-cols-3">
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Weekly Premium</p>
                    <p className="flex items-center text-xl font-semibold">
                      <IndianRupee className="h-4 w-4" />
                      {activePolicy.weeklyPremium}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Coverage Cap</p>
                    <p className="flex items-center text-xl font-semibold">
                      <IndianRupee className="h-4 w-4" />
                      {activePolicy.coverageCap.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Valid Until</p>
                    <p className="text-xl font-semibold">
                      {new Date(activePolicy.validUntil).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {activePolicy.features.map((feature) => (
                    <Badge key={feature} variant="secondary" className="text-xs">
                      <CheckCircle2 className="mr-1 h-3 w-3 text-accent" />
                      {feature}
                    </Badge>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t bg-secondary/30">
                <span className="text-sm text-muted-foreground">
                  {activePolicy.autoRenewal ? "Auto-renewal enabled" : "Auto-renewal disabled"}
                </span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    Manage Policy
                  </Button>
                  <Button variant="outline" size="sm">
                    Upgrade Plan
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ) : (
            <>
              {/* Purchase Flow */}
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Calculator Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Calculator className="h-5 w-5 text-muted-foreground" />
                      Premium Calculator
                    </CardTitle>
                    <CardDescription>
                      Enter your details to get a personalized quote
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FieldGroup>
                      <Field>
                        <FieldLabel>Pin Code</FieldLabel>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            type="text"
                            value={pinCode}
                            onChange={(e) => {
                              setPinCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                              if (pinCodeError) validatePinCode(e.target.value)
                            }}
                            placeholder="400001"
                            className="pl-10"
                            maxLength={6}
                          />
                        </div>
                        {pinCodeError && (
                          <p className="mt-1 text-xs text-destructive">{pinCodeError}</p>
                        )}
                        <FieldDescription>Your primary work area pin code</FieldDescription>
                      </Field>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field>
                          <FieldLabel>Shift Start</FieldLabel>
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              type="time"
                              value={shiftStart}
                              onChange={(e) => setShiftStart(e.target.value)}
                              className="pl-10"
                            />
                          </div>
                        </Field>
                        <Field>
                          <FieldLabel>Shift End</FieldLabel>
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              type="time"
                              value={shiftEnd}
                              onChange={(e) => setShiftEnd(e.target.value)}
                              className="pl-10"
                            />
                          </div>
                        </Field>
                      </div>

                      <Field>
                        <FieldLabel>Select Plan</FieldLabel>
                        <Select value={selectedTier} onValueChange={(v) => handleTierChange(v as typeof selectedTier)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Basic">Basic - Essential Coverage</SelectItem>
                            <SelectItem value="Standard">Standard - Recommended</SelectItem>
                            <SelectItem value="Premium">Premium - Maximum Protection</SelectItem>
                          </SelectContent>
                        </Select>
                      </Field>
                    </FieldGroup>
                  </CardContent>
                  <CardFooter className="border-t bg-secondary/30">
                    <Button
                      className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                      onClick={handleCalculateQuote}
                      disabled={isCalculating}
                    >
                      {isCalculating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Calculating...
                        </>
                      ) : (
                        <>
                          <Calculator className="mr-2 h-4 w-4" />
                          Calculate Quote
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>

                {/* Premium Explainability Panel */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <TrendingUp className="h-5 w-5 text-muted-foreground" />
                      Premium Breakdown
                    </CardTitle>
                    <CardDescription>
                      Understanding how your premium is calculated
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {quote ? (
                      <div className="space-y-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">Base Rate</span>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Standard weekly base premium for gig workers</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                            <span className="flex items-center font-medium">
                              <IndianRupee className="h-3.5 w-3.5" />
                              {quote.baseRate}
                            </span>
                          </div>

                          <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">Risk Score Impact</span>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Based on your historical claim patterns and platform rating</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                            <span className="flex items-center font-medium text-amber-400">
                              +<IndianRupee className="h-3.5 w-3.5" />
                              {quote.riskScoreImpact}
                            </span>
                          </div>

                          <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">Location Factor</span>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Adjustment based on your work area&apos;s risk profile</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                            <span className="flex items-center font-medium text-amber-400">
                              +<IndianRupee className="h-3.5 w-3.5" />
                              {quote.locationFactor}
                            </span>
                          </div>

                          <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">Shift Timing Factor</span>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Night shifts have higher risk adjustment</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                            <span className="flex items-center font-medium text-amber-400">
                              +<IndianRupee className="h-3.5 w-3.5" />
                              {quote.shiftFactor}
                            </span>
                          </div>

                          <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">Tier Multiplier</span>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Coverage level multiplier for {selectedTier} plan</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                            <span className="font-medium">x{quote.tierMultiplier}</span>
                          </div>
                        </div>

                        <Separator />

                        <div className="rounded-lg border border-accent/30 bg-accent/10 p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-muted-foreground">Weekly Premium</p>
                              <p className="flex items-center text-2xl font-bold text-accent">
                                <IndianRupee className="h-5 w-5" />
                                {quote.weeklyPremium}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">Coverage Cap</p>
                              <p className="flex items-center text-lg font-semibold">
                                <IndianRupee className="h-4 w-4" />
                                {quote.coverageCap.toLocaleString("en-IN")}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <Empty className="py-8">
                        <EmptyHeader>
                          <EmptyMedia variant="icon">
                            <Calculator className="h-5 w-5" />
                          </EmptyMedia>
                          <EmptyTitle>No Quote Yet</EmptyTitle>
                          <EmptyDescription>
                            Fill in your details and click &quot;Calculate Quote&quot; to see your personalized premium breakdown
                          </EmptyDescription>
                        </EmptyHeader>
                      </Empty>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Tier Selection Cards */}
              <div>
                <h2 className="mb-4 text-lg font-semibold">Choose Your Coverage</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {tiers.map((tier) => (
                    <Card
                      key={tier.name}
                      className={cn(
                        "relative cursor-pointer transition-all hover:border-accent/50",
                        selectedTier === tier.name && "border-accent ring-1 ring-accent"
                      )}
                      onClick={() => handleTierChange(tier.name)}
                    >
                      {tier.popular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                          <Badge className="bg-accent text-accent-foreground">
                            <Sparkles className="mr-1 h-3 w-3" />
                            Most Popular
                          </Badge>
                        </div>
                      )}
                      <CardHeader className="pb-3 pt-6">
                        <CardTitle className="flex items-center justify-between text-base">
                          <span>{tier.name}</span>
                          {tier.name === "Premium" && <Star className="h-4 w-4 text-amber-400" />}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <p className="flex items-center text-2xl font-bold">
                            <IndianRupee className="h-5 w-5" />
                            {tier.weeklyPremium}
                            <span className="ml-1 text-sm font-normal text-muted-foreground">/week</span>
                          </p>
                          <p className="mt-1 flex items-center text-sm text-muted-foreground">
                            Up to <IndianRupee className="ml-1 h-3 w-3" />
                            {tier.coverageCap.toLocaleString("en-IN")} coverage
                          </p>
                        </div>
                        <Separator />
                        <ul className="space-y-2">
                          {tier.features.map((feature) => (
                            <li key={feature} className="flex items-center gap-2 text-sm">
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                      <CardFooter className="border-t bg-secondary/30">
                        <Button
                          className={cn(
                            "w-full",
                            selectedTier === tier.name
                              ? "bg-accent text-accent-foreground hover:bg-accent/90"
                              : "bg-secondary hover:bg-secondary/80"
                          )}
                          variant={selectedTier === tier.name ? "default" : "secondary"}
                        >
                          {selectedTier === tier.name ? (
                            <>
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Selected
                            </>
                          ) : (
                            "Select Plan"
                          )}
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Buy Policy Button */}
              {quote && (
                <Card className="border-accent/30 bg-accent/5">
                  <CardContent className="flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
                    <div className="text-center sm:text-left">
                      <p className="text-lg font-semibold">Ready to get protected?</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedTier} plan at <IndianRupee className="inline h-3 w-3" />
                        {quote.weeklyPremium}/week with{" "}
                        <IndianRupee className="inline h-3 w-3" />
                        {quote.coverageCap.toLocaleString("en-IN")} coverage
                      </p>
                    </div>
                    <Button
                      size="lg"
                      className="bg-accent text-accent-foreground hover:bg-accent/90"
                      onClick={handleBuyPolicy}
                      disabled={isPurchasing}
                    >
                      {isPurchasing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Shield className="mr-2 h-4 w-4" />
                          Buy Policy
                          <ChevronRight className="ml-1 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Policy History Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                Policy History
              </CardTitle>
              <CardDescription>
                Your previous insurance policies and their outcomes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {policyHistory === null ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : policyHistory.length === 0 ? (
                <Empty className="py-8">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <FileText className="h-5 w-5" />
                    </EmptyMedia>
                    <EmptyTitle>No Policy History</EmptyTitle>
                    <EmptyDescription>
                      Your previous policies will appear here after your first purchase
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Policy ID</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Period</TableHead>
                        <TableHead className="text-right">Premium</TableHead>
                        <TableHead className="text-right">Claims</TableHead>
                        <TableHead className="text-right">Payout</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {policyHistory.map((policy) => (
                        <TableRow key={policy.id}>
                          <TableCell className="font-mono text-xs">{policy.id}</TableCell>
                          <TableCell>
                            <TierBadge tier={policy.tier} />
                          </TableCell>
                          <TableCell className="text-sm">
                            {new Date(policy.startDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })}{" "}
                            -{" "}
                            {new Date(policy.endDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })}
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="flex items-center justify-end">
                              <IndianRupee className="h-3 w-3" />
                              {policy.premium}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">{policy.claimsCount}</TableCell>
                          <TableCell className="text-right">
                            {policy.payoutTotal > 0 ? (
                              <span className="flex items-center justify-end text-accent">
                                <IndianRupee className="h-3 w-3" />
                                {policy.payoutTotal.toLocaleString("en-IN")}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={policy.status} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
