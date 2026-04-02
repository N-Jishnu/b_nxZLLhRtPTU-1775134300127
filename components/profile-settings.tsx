"use client"

import { useState, useEffect } from "react"
import {
  Shield,
  User,
  MapPin,
  Clock,
  CalendarDays,
  Loader2,
  Check,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  Building2,
  Save,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface Zone {
  id: string
  pinCode: string
  area: string
}

interface ProfileData {
  name: string
  platform: string
  platformId: string
  pinCodes: string[]
  shiftStart: string
  shiftEnd: string
  workDays: string[]
  riskScore: number
  riskTier: "low" | "medium" | "high"
}

const PLATFORMS = [
  { value: "swiggy", label: "Swiggy" },
  { value: "zomato", label: "Zomato" },
  { value: "rapido", label: "Rapido" },
  { value: "uber", label: "Uber" },
]

const DAYS_OF_WEEK = [
  { value: "mon", label: "Mon" },
  { value: "tue", label: "Tue" },
  { value: "wed", label: "Wed" },
  { value: "thu", label: "Thu" },
  { value: "fri", label: "Fri" },
  { value: "sat", label: "Sat" },
  { value: "sun", label: "Sun" },
]

// Mock API: Fetch profile
async function fetchProfile(): Promise<{ success: boolean; data: ProfileData }> {
  // Simulate GET /api/partners/profile
  await new Promise((resolve) => setTimeout(resolve, 1500))

  return {
    success: true,
    data: {
      name: "Rahul Kumar",
      platform: "swiggy",
      platformId: "SW78432",
      pinCodes: ["560034", "560037", "560038"],
      shiftStart: "09:00",
      shiftEnd: "18:00",
      workDays: ["mon", "tue", "wed", "thu", "fri"],
      riskScore: 72,
      riskTier: "medium",
    },
  }
}

// Mock API: Fetch zones
async function fetchZones(): Promise<{ success: boolean; data: Zone[] }> {
  // Simulate GET /api/partners/zones
  await new Promise((resolve) => setTimeout(resolve, 1000))

  return {
    success: true,
    data: [
      { id: "1", pinCode: "560001", area: "MG Road" },
      { id: "2", pinCode: "560002", area: "Shivajinagar" },
      { id: "3", pinCode: "560034", area: "Koramangala" },
      { id: "4", pinCode: "560037", area: "BTM Layout" },
      { id: "5", pinCode: "560038", area: "Indiranagar" },
      { id: "6", pinCode: "560066", area: "Whitefield" },
      { id: "7", pinCode: "560068", area: "Marathahalli" },
      { id: "8", pinCode: "560095", area: "Electronic City" },
    ],
  }
}

// Mock API: Update profile
async function updateProfile(data: Partial<ProfileData>): Promise<{ success: boolean }> {
  // Simulate PUT /api/partners/profile
  await new Promise((resolve) => setTimeout(resolve, 1200))
  return { success: true }
}

// Risk Tier Badge component
function RiskTierBadge({ tier }: { tier: "low" | "medium" | "high" }) {
  const config = {
    low: {
      label: "Low Risk",
      className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      icon: TrendingDown,
    },
    medium: {
      label: "Medium Risk",
      className: "bg-amber-500/20 text-amber-400 border-amber-500/30",
      icon: Minus,
    },
    high: {
      label: "High Risk",
      className: "bg-red-500/20 text-red-400 border-red-500/30",
      icon: TrendingUp,
    },
  }

  const { label, className, icon: Icon } = config[tier]

  return (
    <Badge variant="outline" className={cn("gap-1.5 px-3 py-1", className)}>
      <Icon className="h-3.5 w-3.5" />
      {label}
    </Badge>
  )
}

// Risk Score Gauge component
function RiskScoreGauge({ score }: { score: number }) {
  const getColor = (score: number) => {
    if (score <= 40) return "text-emerald-400"
    if (score <= 70) return "text-amber-400"
    return "text-red-400"
  }

  const getGradient = (score: number) => {
    if (score <= 40) return "from-emerald-500 to-emerald-400"
    if (score <= 70) return "from-amber-500 to-amber-400"
    return "from-red-500 to-red-400"
  }

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative h-28 w-28">
        {/* Background circle */}
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-secondary"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="url(#scoreGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(score / 100) * 251.2} 251.2`}
            className="transition-all duration-1000 ease-out"
          />
          <defs>
            <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" className={cn("stop-color-current", getColor(score))} stopColor="currentColor" />
              <stop offset="100%" className={cn("stop-color-current", getColor(score))} stopColor="currentColor" />
            </linearGradient>
          </defs>
        </svg>
        {/* Score text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("text-3xl font-bold", getColor(score))}>{score}</span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>
    </div>
  )
}

// Multi-select Pin Codes component
function PinCodeSelector({
  zones,
  selectedPinCodes,
  onChange,
  isLoading,
  error,
}: {
  zones: Zone[]
  selectedPinCodes: string[]
  onChange: (pinCodes: string[]) => void
  isLoading: boolean
  error: string
}) {
  const togglePinCode = (pinCode: string) => {
    if (selectedPinCodes.includes(pinCode)) {
      onChange(selectedPinCodes.filter((p) => p !== pinCode))
    } else {
      onChange([...selectedPinCodes, pinCode])
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-3/4" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-4">
        <AlertTriangle className="h-4 w-4 text-destructive" />
        <p className="text-sm text-destructive">{error}</p>
      </div>
    )
  }

  if (zones.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-border bg-secondary/50 p-6">
        <p className="text-sm text-muted-foreground">No zones available in your area</p>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap gap-2">
      {zones.map((zone) => {
        const isSelected = selectedPinCodes.includes(zone.pinCode)
        return (
          <button
            key={zone.id}
            type="button"
            onClick={() => togglePinCode(zone.pinCode)}
            className={cn(
              "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-all",
              isSelected
                ? "border-accent bg-accent/10 text-foreground"
                : "border-border bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
            )}
          >
            <span className="font-mono font-medium">{zone.pinCode}</span>
            <span className="text-xs opacity-70">{zone.area}</span>
            {isSelected && <Check className="h-3 w-3 text-accent" />}
          </button>
        )
      })}
    </div>
  )
}

// Skeleton loader for the entire page
function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header skeleton */}
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <Skeleton className="h-7 w-32" />
        </div>

        {/* Risk Profile Card skeleton */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-4">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <Skeleton className="h-28 w-28 rounded-full" />
                <div className="space-y-2 text-center sm:text-left">
                  <Skeleton className="mx-auto h-4 w-20 sm:mx-0" />
                  <Skeleton className="mx-auto h-6 w-28 sm:mx-0" />
                </div>
              </div>
              <Skeleton className="h-8 w-32" />
            </div>
          </CardContent>
        </Card>

        {/* Form skeleton */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-4">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-56" />
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
            <Separator />
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-10 w-32" />
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <Skeleton key={i} className="h-10 w-14" />
                ))}
              </div>
            </div>
            <Skeleton className="h-10 w-full sm:w-40" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export function ProfileSettings() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [profile, setProfile] = useState<ProfileData | null>(null)

  // Form state
  const [formData, setFormData] = useState<Omit<ProfileData, "riskScore" | "riskTier">>({
    name: "",
    platform: "",
    platformId: "",
    pinCodes: [],
    shiftStart: "",
    shiftEnd: "",
    workDays: [],
  })

  // Zones data
  const [zones, setZones] = useState<Zone[]>([])
  const [zonesLoading, setZonesLoading] = useState(false)
  const [zonesError, setZonesError] = useState("")

  // Validation errors
  const [errors, setErrors] = useState<Partial<Record<keyof typeof formData, string>>>({})

  // Fetch profile and zones on mount
  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      setZonesLoading(true)

      try {
        const [profileRes, zonesRes] = await Promise.all([fetchProfile(), fetchZones()])

        if (profileRes.success) {
          setProfile(profileRes.data)
          setFormData({
            name: profileRes.data.name,
            platform: profileRes.data.platform,
            platformId: profileRes.data.platformId,
            pinCodes: profileRes.data.pinCodes,
            shiftStart: profileRes.data.shiftStart,
            shiftEnd: profileRes.data.shiftEnd,
            workDays: profileRes.data.workDays,
          })
        }

        if (zonesRes.success) {
          setZones(zonesRes.data)
        } else {
          setZonesError("Failed to load zones")
        }
      } catch {
        toast.error("Failed to load profile data")
      } finally {
        setIsLoading(false)
        setZonesLoading(false)
      }
    }

    loadData()
  }, [])

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof typeof formData, string>> = {}

    if (!formData.name.trim()) {
      newErrors.name = "Name is required"
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters"
    }

    if (!formData.platform) {
      newErrors.platform = "Please select a platform"
    }

    if (formData.pinCodes.length === 0) {
      newErrors.pinCodes = "Please select at least one work zone"
    }

    if (!formData.shiftStart) {
      newErrors.shiftStart = "Shift start time is required"
    }

    if (!formData.shiftEnd) {
      newErrors.shiftEnd = "Shift end time is required"
    }

    if (formData.workDays.length === 0) {
      newErrors.workDays = "Please select at least one work day"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setIsSaving(true)
    try {
      const response = await updateProfile(formData)
      if (response.success) {
        toast.success("Profile Saved")
        // Update local profile state with new data
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                ...formData,
              }
            : null
        )
      }
    } catch {
      toast.error("Failed to save profile")
    } finally {
      setIsSaving(false)
    }
  }

  const toggleWorkDay = (day: string) => {
    setFormData((prev) => ({
      ...prev,
      workDays: prev.workDays.includes(day)
        ? prev.workDays.filter((d) => d !== day)
        : [...prev.workDays, day],
    }))
    setErrors((prev) => ({ ...prev, workDays: undefined }))
  }

  if (isLoading) {
    return <ProfileSkeleton />
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md border-border bg-card text-center">
          <CardContent className="pt-8 pb-6">
            <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-destructive" />
            <h2 className="mb-2 text-lg font-semibold text-foreground">Failed to Load Profile</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              We couldn&apos;t load your profile data. Please try again.
            </p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent">
            <Shield className="h-5 w-5 text-accent-foreground" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Profile Settings</h1>
        </div>

        {/* Risk Profile Card */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-card-foreground">
              <TrendingUp className="h-4 w-4 text-accent" />
              Risk Profile
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Your current risk assessment based on work patterns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
                <RiskScoreGauge score={profile.riskScore} />
                <div className="text-center sm:text-left">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Risk Score
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Based on your selected zones, shift timings, and weather patterns
                  </p>
                </div>
              </div>
              <RiskTierBadge tier={profile.riskTier} />
            </div>
          </CardContent>
        </Card>

        {/* Profile Form */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-card-foreground">
              <User className="h-4 w-4 text-accent" />
              Profile Details
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Update your personal and work information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup className="space-y-6">
              {/* Basic Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel className="text-foreground">Full Name</FieldLabel>
                  <Input
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                      setErrors((prev) => ({ ...prev, name: undefined }))
                    }}
                    className="border-border bg-input text-foreground placeholder:text-muted-foreground"
                  />
                  {errors.name && <FieldError>{errors.name}</FieldError>}
                </Field>

                <Field>
                  <FieldLabel className="text-foreground">Platform</FieldLabel>
                  <Select
                    value={formData.platform}
                    onValueChange={(value) => {
                      setFormData((prev) => ({ ...prev, platform: value }))
                      setErrors((prev) => ({ ...prev, platform: undefined }))
                    }}
                  >
                    <SelectTrigger className="w-full border-border bg-input text-foreground">
                      <SelectValue placeholder="Select your platform" />
                    </SelectTrigger>
                    <SelectContent>
                      {PLATFORMS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.platform && <FieldError>{errors.platform}</FieldError>}
                </Field>
              </div>

              <Field>
                <FieldLabel className="text-foreground">
                  <Building2 className="h-4 w-4" />
                  Platform ID{" "}
                  <span className="font-normal text-muted-foreground">(Optional)</span>
                </FieldLabel>
                <Input
                  placeholder="e.g., SW12345"
                  value={formData.platformId}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, platformId: e.target.value }))
                  }
                  className="border-border bg-input text-foreground placeholder:text-muted-foreground"
                />
              </Field>

              <Separator className="bg-border" />

              {/* Work Zones */}
              <Field>
                <FieldLabel className="mb-3 flex items-center gap-2 text-foreground">
                  <MapPin className="h-4 w-4" />
                  Work Zones
                </FieldLabel>
                <PinCodeSelector
                  zones={zones}
                  selectedPinCodes={formData.pinCodes}
                  onChange={(pinCodes) => {
                    setFormData((prev) => ({ ...prev, pinCodes }))
                    setErrors((prev) => ({ ...prev, pinCodes: undefined }))
                  }}
                  isLoading={zonesLoading}
                  error={zonesError}
                />
                {errors.pinCodes && <FieldError className="mt-2">{errors.pinCodes}</FieldError>}
              </Field>

              <Separator className="bg-border" />

              {/* Shift Times */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel className="flex items-center gap-2 text-foreground">
                    <Clock className="h-4 w-4" />
                    Shift Start
                  </FieldLabel>
                  <Input
                    type="time"
                    value={formData.shiftStart}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, shiftStart: e.target.value }))
                      setErrors((prev) => ({ ...prev, shiftStart: undefined }))
                    }}
                    className="border-border bg-input text-foreground"
                  />
                  {errors.shiftStart && <FieldError>{errors.shiftStart}</FieldError>}
                </Field>

                <Field>
                  <FieldLabel className="flex items-center gap-2 text-foreground">
                    <Clock className="h-4 w-4" />
                    Shift End
                  </FieldLabel>
                  <Input
                    type="time"
                    value={formData.shiftEnd}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, shiftEnd: e.target.value }))
                      setErrors((prev) => ({ ...prev, shiftEnd: undefined }))
                    }}
                    className="border-border bg-input text-foreground"
                  />
                  {errors.shiftEnd && <FieldError>{errors.shiftEnd}</FieldError>}
                </Field>
              </div>

              {/* Work Days */}
              <Field>
                <FieldLabel className="mb-3 flex items-center gap-2 text-foreground">
                  <CalendarDays className="h-4 w-4" />
                  Work Days
                </FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {DAYS_OF_WEEK.map((day) => {
                    const isSelected = formData.workDays.includes(day.value)
                    return (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => toggleWorkDay(day.value)}
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-all",
                          isSelected
                            ? "border-accent bg-accent/10 text-foreground"
                            : "border-border bg-secondary text-muted-foreground hover:bg-secondary/80"
                        )}
                      >
                        {day.label}
                        {isSelected && <Check className="h-3 w-3 text-accent" />}
                      </button>
                    )
                  })}
                </div>
                {errors.workDays && <FieldError className="mt-2">{errors.workDays}</FieldError>}
              </Field>

              {/* Save Button */}
              <div className="pt-2">
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="w-full bg-accent text-accent-foreground hover:bg-accent/90 sm:w-auto"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </FieldGroup>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
