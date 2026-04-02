"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Shield, Phone, ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { toast } from "sonner"

type AuthStep = "phone" | "otp"

interface Partner {
  has_profile: boolean
  phone: string
}

const OTP_EXPIRY_SECONDS = 120
const MAX_OTP_ATTEMPTS = 3

// Mock API functions
async function handleSendOtp(phone: string): Promise<{ success: boolean; message: string }> {
  // Simulate POST to /api/auth/send-otp
  await new Promise((resolve) => setTimeout(resolve, 1500))
  
  // Mock success response
  return {
    success: true,
    message: "OTP sent successfully",
  }
}

async function handleVerifyOtp(
  phone: string,
  otp: string
): Promise<{ success: boolean; message: string; partner?: Partner }> {
  // Simulate POST to /api/auth/verify-otp
  await new Promise((resolve) => setTimeout(resolve, 1500))
  
  // Mock verification:
  // - "111111" = New user (no profile) -> redirects to Register
  // - "123456" = Existing user (has profile) -> redirects to Dashboard
  if (otp === "111111") {
    return {
      success: true,
      message: "Verification successful",
      partner: {
        has_profile: false,
        phone,
      },
    }
  }
  
  if (otp === "123456") {
    return {
      success: true,
      message: "Verification successful",
      partner: {
        has_profile: true,
        phone,
      },
    }
  }
  
  return {
    success: false,
    message: "Invalid OTP",
  }
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, "0")}`
}

export function LoginForm() {
  const router = useRouter()
  const [step, setStep] = useState<AuthStep>("phone")
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [phoneError, setPhoneError] = useState("")
  const [otpError, setOtpError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [countdown, setCountdown] = useState(OTP_EXPIRY_SECONDS)
  const [otpAttempts, setOtpAttempts] = useState(0)
  const [canResend, setCanResend] = useState(false)

  // Phone validation for +91 format (10 digits after +91)
  const validatePhone = (value: string): boolean => {
    const phoneRegex = /^[6-9]\d{9}$/
    return phoneRegex.test(value)
  }

  // Countdown timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout
    if (step === "otp" && countdown > 0 && !canResend) {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            setCanResend(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [step, countdown, canResend])

  const onSendOtp = async () => {
    setPhoneError("")
    
    if (!validatePhone(phone)) {
      setPhoneError("Please enter a valid 10-digit Indian mobile number")
      return
    }

    setIsLoading(true)
    try {
      const response = await handleSendOtp(`+91${phone}`)
      if (response.success) {
        toast.success("OTP sent to your phone")
        setStep("otp")
        setCountdown(OTP_EXPIRY_SECONDS)
        setCanResend(false)
        setOtpAttempts(0)
        setOtp("")
        setOtpError("")
      }
    } catch {
      toast.error("Failed to send OTP. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const onVerifyOtp = useCallback(async () => {
    if (otp.length !== 6) return

    if (otpAttempts >= MAX_OTP_ATTEMPTS) {
      setOtpError("Maximum attempts reached. Please resend OTP.")
      return
    }

    setOtpError("")
    setIsLoading(true)

    try {
      const response = await handleVerifyOtp(`+91${phone}`, otp)
      
      if (response.success && response.partner) {
        if (response.partner.has_profile) {
          toast.success("Redirecting to Dashboard")
          setTimeout(() => {
            router.push("/dashboard")
          }, 1500)
        } else {
          toast.success("Redirecting to Register")
          setTimeout(() => {
            router.push("/register")
          }, 1500)
        }
      } else {
        const newAttempts = otpAttempts + 1
        setOtpAttempts(newAttempts)
        
        if (newAttempts >= MAX_OTP_ATTEMPTS) {
          setOtpError("Invalid OTP. Maximum attempts reached. Please resend OTP.")
        } else {
          setOtpError(`Invalid OTP. ${MAX_OTP_ATTEMPTS - newAttempts} attempts remaining.`)
        }
        setOtp("")
      }
    } catch {
      toast.error("Verification failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }, [otp, otpAttempts, phone])

  const onResendOtp = async () => {
    setIsLoading(true)
    setOtpError("")
    
    try {
      const response = await handleSendOtp(`+91${phone}`)
      if (response.success) {
        toast.success("OTP resent successfully")
        setCountdown(OTP_EXPIRY_SECONDS)
        setCanResend(false)
        setOtpAttempts(0)
        setOtp("")
      }
    } catch {
      toast.error("Failed to resend OTP. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const onBack = () => {
    setStep("phone")
    setOtp("")
    setOtpError("")
    setOtpAttempts(0)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-accent">
            <Shield className="w-6 h-6 text-accent-foreground" />
          </div>
          <span className="text-2xl font-semibold tracking-tight text-foreground">
            GigShield
          </span>
        </div>

        <Card className="border-border bg-card">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl font-semibold text-card-foreground">
              {step === "phone" ? "Welcome back" : "Verify your phone"}
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              {step === "phone"
                ? "Enter your phone number to continue"
                : `We sent a 6-digit code to +91 ${phone}`}
            </CardDescription>
            {step === "otp" && (
              <p className="mt-2 text-xs text-muted-foreground/70">
                Demo: Use <span className="font-mono font-medium text-accent">111111</span> for new user, <span className="font-mono font-medium text-accent">123456</span> for existing user
              </p>
            )}
          </CardHeader>

          <CardContent className="pt-4">
            {step === "phone" ? (
              <FieldGroup>
                <Field>
                  <FieldLabel className="text-foreground">Phone Number</FieldLabel>
                  <div className="flex gap-2">
                    <div className="flex items-center justify-center px-3 rounded-md border border-border bg-secondary text-secondary-foreground text-sm font-medium min-w-[60px]">
                      +91
                    </div>
                    <div className="relative flex-1">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        type="tel"
                        placeholder="9876543210"
                        value={phone}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "").slice(0, 10)
                          setPhone(value)
                          setPhoneError("")
                        }}
                        className="pl-10 bg-input border-border text-foreground placeholder:text-muted-foreground"
                        maxLength={10}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  {phoneError && <FieldError>{phoneError}</FieldError>}
                </Field>

                <Button
                  onClick={onSendOtp}
                  disabled={isLoading || phone.length !== 10}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mt-4"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending OTP...
                    </>
                  ) : (
                    "Send OTP"
                  )}
                </Button>
              </FieldGroup>
            ) : (
              <div className="space-y-6">
                <button
                  onClick={onBack}
                  disabled={isLoading}
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Change number
                </button>

                <Field>
                  <FieldLabel className="text-foreground text-center block mb-4">
                    Enter verification code
                  </FieldLabel>
                  <div className="flex justify-center">
                    <InputOTP
                      maxLength={6}
                      value={otp}
                      onChange={(value) => {
                        setOtp(value)
                        setOtpError("")
                      }}
                      onComplete={onVerifyOtp}
                      disabled={isLoading || otpAttempts >= MAX_OTP_ATTEMPTS}
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} className="w-12 h-12 text-lg bg-input border-border text-foreground" />
                        <InputOTPSlot index={1} className="w-12 h-12 text-lg bg-input border-border text-foreground" />
                        <InputOTPSlot index={2} className="w-12 h-12 text-lg bg-input border-border text-foreground" />
                        <InputOTPSlot index={3} className="w-12 h-12 text-lg bg-input border-border text-foreground" />
                        <InputOTPSlot index={4} className="w-12 h-12 text-lg bg-input border-border text-foreground" />
                        <InputOTPSlot index={5} className="w-12 h-12 text-lg bg-input border-border text-foreground" />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  {otpError && (
                    <FieldError className="text-center mt-3">{otpError}</FieldError>
                  )}
                </Field>

                {/* Countdown Timer */}
                <div className="text-center">
                  {countdown > 0 && !canResend ? (
                    <p className="text-sm text-muted-foreground">
                      Code expires in{" "}
                      <span className="font-mono font-medium text-foreground">
                        {formatTime(countdown)}
                      </span>
                    </p>
                  ) : (
                    <p className="text-sm text-destructive">Code expired</p>
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  <Button
                    onClick={onVerifyOtp}
                    disabled={isLoading || otp.length !== 6 || otpAttempts >= MAX_OTP_ATTEMPTS}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Verify OTP"
                    )}
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={onResendOtp}
                    disabled={isLoading || (!canResend && countdown > 0 && otpAttempts < MAX_OTP_ATTEMPTS)}
                    className="w-full text-muted-foreground hover:text-foreground hover:bg-secondary"
                  >
                    Resend OTP
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          By continuing, you agree to our{" "}
          <a href="#" className="underline hover:text-foreground transition-colors">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="underline hover:text-foreground transition-colors">
            Privacy Policy
          </a>
        </p>
      </div>
    </div>
  )
}
