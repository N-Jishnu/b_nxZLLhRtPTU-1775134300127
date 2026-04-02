"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  Shield,
  User,
  MapPin,
  FileCheck,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Check,
  X,
  Clock,
  CalendarDays,
  IndianRupee,
  Building2,
  BadgeCheck,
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
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

type Step = 1 | 2 | 3

interface Zone {
  id: string
  pinCode: string
  area: string
}

interface PremiumQuote {
  basePremium: number
  gst: number
  total: number
  coverageAmount: number
  validUntil: string
}

interface FormData {
  name: string
  platform: string
  platformId: string
  pinCodes: string[]
  shiftStart: string
  shiftEnd: string
  workDays: string[]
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

// Helper to get current time in HH:MM format
function getCurrentTime(): string {
  const now = new Date()
  return `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
}

// Helper to get time + 4 hours
function getShiftEndDefault(): string {
  const now = new Date()
  now.setHours(now.getHours() + 4)
  return `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
}

// Mock API: Fetch zones
async function fetchZones(): Promise<{ success: boolean; data: Zone[] }> {
  // Simulate GET /api/partners/zones
  await new Promise((resolve) => setTimeout(resolve, 1200))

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

// Mock API: Get premium quote
async function fetchPremiumQuote(formData: FormData): Promise<{ success: boolean; data: PremiumQuote }> {
  // Simulate GET /api/premium/quote
  await new Promise((resolve) => setTimeout(resolve, 1000))

  const basePremium = 299 + formData.pinCodes.length * 50 + formData.workDays.length * 20
  const gst = Math.round(basePremium * 0.18)
  
  return {
    success: true,
    data: {
      basePremium,
      gst,
      total: basePremium + gst,
      coverageAmount: 200000,
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN"),
    },
  }
}

// Mock API: Register partner
async function registerPartner(formData: FormData): Promise<{ success: boolean; message: string }> {
  // Simulate POST /api/partners/register
  await new Promise((resolve) => setTimeout(resolve, 1500))

  return {
    success: true,
    message: "Registration successful",
  }
}

// Stepper component
function Stepper({ currentStep }: { currentStep: Step }) {
  const steps = [
    { step: 1, label: "Basic Info", icon: User },
    { step: 2, label: "Work Area", icon: MapPin },
    { step: 3, label: "Review", icon: FileCheck },
  ]

  return (
    <div className="flex items-center justify-between mb-8">
      {steps.map((s, index) => {
        const Icon = s.icon
        const isCompleted = currentStep > s.step
        const isCurrent = currentStep === s.step

        return (
          <div key={s.step} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <div
                className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300",
                  isCompleted && "bg-accent border-accent",
                  isCurrent && "border-accent bg-accent/10",
                  !isCompleted && !isCurrent && "border-border bg-secondary"
                )}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5 text-accent-foreground" />
                ) : (
                  <Icon
                    className={cn(
                      "w-5 h-5",
                      isCurrent ? "text-accent" : "text-muted-foreground"
                    )}
                  />
                )}
              </div>
              <span
                className={cn(
                  "mt-2 text-xs font-medium",
                  isCurrent ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {s.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "h-0.5 flex-1 mx-2 transition-colors duration-300",
                  currentStep > s.step ? "bg-accent" : "bg-border"
                )}
              />
            )}
          </div>
        )
      })}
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
      <div className="flex items-center justify-center p-6 border border-destructive/50 rounded-lg bg-destructive/10">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    )
  }

  if (zones.length === 0) {
    return (
      <div className="flex items-center justify-center p-6 border border-border rounded-lg bg-secondary/50">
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
              "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all",
              isSelected
                ? "border-accent bg-accent/10 text-foreground"
                : "border-border bg-secondary hover:bg-secondary/80 text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="font-mono font-medium">{zone.pinCode}</span>
            <span className="text-xs opacity-70">{zone.area}</span>
            {isSelected && <Check className="w-3 h-3 text-accent" />}
          </button>
        )
      })}
    </div>
  )
}

export function RegistrationForm() {
  const router = useRouter()
  const [step, setStep] = useState<Step>(1)
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  // Form data
  const [formData, setFormData] = useState<FormData>({
    name: "",
    platform: "",
    platformId: "",
    pinCodes: [],
    shiftStart: getCurrentTime(),
    shiftEnd: getShiftEndDefault(),
    workDays: ["mon", "tue", "wed", "thu", "fri"],
  })

  // Validation errors
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({})

  // Zones data
  const [zones, setZones] = useState<Zone[]>([])
  const [zonesLoading, setZonesLoading] = useState(false)
  const [zonesError, setZonesError] = useState("")

  // Premium quote
  const [quote, setQuote] = useState<PremiumQuote | null>(null)
  const [quoteLoading, setQuoteLoading] = useState(false)

  // Fetch zones on step 2
  useEffect(() => {
    if (step === 2 && zones.length === 0) {
      setZonesLoading(true)
      setZonesError("")
      fetchZones()
        .then((res) => {
          if (res.success) {
            setZones(res.data)
          } else {
            setZonesError("Failed to load zones")
          }
        })
        .catch(() => setZonesError("Failed to load zones"))
        .finally(() => setZonesLoading(false))
    }
  }, [step, zones.length])

  // Fetch quote on step 3
  useEffect(() => {
    if (step === 3) {
      setQuoteLoading(true)
      fetchPremiumQuote(formData)
        .then((res) => {
          if (res.success) {
            setQuote(res.data)
          }
        })
        .catch(() => toast.error("Failed to fetch quote"))
        .finally(() => setQuoteLoading(false))
    }
  }, [step, formData])

  const validateStep1 = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {}

    if (!formData.name.trim()) {
      newErrors.name = "Name is required"
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters"
    }

    if (!formData.platform) {
      newErrors.platform = "Please select a platform"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateStep2 = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {}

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

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2)
    } else if (step === 2 && validateStep2()) {
      setStep(3)
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => (s - 1) as Step)
    }
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const response = await registerPartner(formData)
      if (response.success) {
        setIsSubmitted(true)
        toast.success("Profile created successfully!")
      }
    } catch {
      toast.error("Registration failed. Please try again.")
    } finally {
      setIsLoading(false)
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

  // Success state
  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <div className="w-full max-w-md">
          <Card className="border-border bg-card text-center">
            <CardContent className="pt-10 pb-8">
              <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-accent mb-6">
                <BadgeCheck className="w-8 h-8 text-accent-foreground" />
              </div>
              <h2 className="text-2xl font-semibold text-foreground mb-2">
                Registration Complete!
              </h2>
              <p className="text-muted-foreground mb-6">
                Your GigShield partner profile has been created successfully.
              </p>
              <Button 
                onClick={() => router.push("/dashboard")}
                className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
              >
                Go to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-xl">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent">
            <Shield className="w-5 h-5 text-accent-foreground" />
          </div>
          <span className="text-xl font-semibold tracking-tight text-foreground">
            GigShield
          </span>
        </div>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-card-foreground">
              Complete Your Profile
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Set up your partner account in a few steps
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-4">
            <Stepper currentStep={step} />

            {/* Step 1: Basic Info */}
            {step === 1 && (
              <FieldGroup className="space-y-4">
                <Field>
                  <FieldLabel className="text-foreground">Full Name</FieldLabel>
                  <Input
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                      setErrors((prev) => ({ ...prev, name: undefined }))
                    }}
                    className="bg-input border-border text-foreground placeholder:text-muted-foreground"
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
                    <SelectTrigger className="w-full bg-input border-border text-foreground">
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

                <Field>
                  <FieldLabel className="text-foreground">
                    Platform ID{" "}
                    <span className="text-muted-foreground font-normal">(Optional)</span>
                  </FieldLabel>
                  <Input
                    placeholder="e.g., SW12345"
                    value={formData.platformId}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, platformId: e.target.value }))
                    }
                    className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                  />
                </Field>
              </FieldGroup>
            )}

            {/* Step 2: Work Area */}
            {step === 2 && (
              <FieldGroup className="space-y-6">
                <Field>
                  <FieldLabel className="text-foreground mb-3 block">Work Zones</FieldLabel>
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

                <div className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel className="text-foreground flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Shift Start
                    </FieldLabel>
                    <Input
                      type="time"
                      value={formData.shiftStart}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, shiftStart: e.target.value }))
                        setErrors((prev) => ({ ...prev, shiftStart: undefined }))
                      }}
                      className="bg-input border-border text-foreground"
                    />
                    {errors.shiftStart && <FieldError>{errors.shiftStart}</FieldError>}
                  </Field>

                  <Field>
                    <FieldLabel className="text-foreground flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Shift End
                    </FieldLabel>
                    <Input
                      type="time"
                      value={formData.shiftEnd}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, shiftEnd: e.target.value }))
                        setErrors((prev) => ({ ...prev, shiftEnd: undefined }))
                      }}
                      className="bg-input border-border text-foreground"
                    />
                    {errors.shiftEnd && <FieldError>{errors.shiftEnd}</FieldError>}
                  </Field>
                </div>

                <Field>
                  <FieldLabel className="text-foreground flex items-center gap-2 mb-3">
                    <CalendarDays className="w-4 h-4" />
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
                            "flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all",
                            isSelected
                              ? "border-accent bg-accent/10 text-foreground"
                              : "border-border bg-secondary hover:bg-secondary/80 text-muted-foreground"
                          )}
                        >
                          {day.label}
                          {isSelected && <Check className="w-3 h-3 text-accent" />}
                        </button>
                      )
                    })}
                  </div>
                  {errors.workDays && <FieldError className="mt-2">{errors.workDays}</FieldError>}
                </Field>
              </FieldGroup>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="space-y-6">
                {/* Summary Card */}
                <div className="rounded-lg border border-border bg-secondary/30 p-4 space-y-4">
                  <h3 className="font-medium text-foreground flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-accent" />
                    Profile Summary
                  </h3>

                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-3">
                      <User className="w-4 h-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-muted-foreground">Name</p>
                        <p className="text-foreground font-medium">{formData.name}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Building2 className="w-4 h-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-muted-foreground">Platform</p>
                        <p className="text-foreground font-medium capitalize">
                          {formData.platform}
                          {formData.platformId && (
                            <span className="text-muted-foreground ml-2">
                              ({formData.platformId})
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-muted-foreground">Work Zones</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {formData.pinCodes.map((pin) => (
                            <Badge
                              key={pin}
                              variant="secondary"
                              className="text-xs font-mono"
                            >
                              {pin}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-muted-foreground">Shift Timing</p>
                        <p className="text-foreground font-medium">
                          {formData.shiftStart} - {formData.shiftEnd}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CalendarDays className="w-4 h-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-muted-foreground">Work Days</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {formData.workDays.map((day) => (
                            <Badge key={day} variant="secondary" className="text-xs capitalize">
                              {day}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Premium Quote */}
                <div className="rounded-lg border border-accent/50 bg-accent/5 p-4">
                  <h3 className="font-medium text-foreground flex items-center gap-2 mb-4">
                    <IndianRupee className="w-4 h-4 text-accent" />
                    Premium Quote Preview
                  </h3>

                  {quoteLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-5 w-1/2" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  ) : quote ? (
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Base Premium</span>
                        <span className="text-foreground">
                          {new Intl.NumberFormat("en-IN", {
                            style: "currency",
                            currency: "INR",
                            maximumFractionDigits: 0,
                          }).format(quote.basePremium)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">GST (18%)</span>
                        <span className="text-foreground">
                          {new Intl.NumberFormat("en-IN", {
                            style: "currency",
                            currency: "INR",
                            maximumFractionDigits: 0,
                          }).format(quote.gst)}
                        </span>
                      </div>
                      <div className="border-t border-border pt-3 flex justify-between">
                        <span className="font-medium text-foreground">Total Premium</span>
                        <span className="font-semibold text-accent text-lg">
                          {new Intl.NumberFormat("en-IN", {
                            style: "currency",
                            currency: "INR",
                            maximumFractionDigits: 0,
                          }).format(quote.total)}
                        </span>
                      </div>
                      <div className="pt-2 text-xs text-muted-foreground">
                        Coverage: {new Intl.NumberFormat("en-IN", {
                          style: "currency",
                          currency: "INR",
                          maximumFractionDigits: 0,
                        }).format(quote.coverageAmount)}{" "}
                        | Valid until: {quote.validUntil}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Unable to fetch quote. Please try again.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-3 mt-8">
              {step > 1 && (
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={isLoading}
                  className="flex-1 border-border text-foreground hover:bg-secondary"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Back
                </Button>
              )}

              {step < 3 ? (
                <Button
                  onClick={handleNext}
                  disabled={isLoading || (step === 2 && zonesLoading)}
                  className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  Continue
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isLoading || quoteLoading}
                  className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Profile"
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
