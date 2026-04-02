import { RegistrationForm } from "@/components/registration-form"
import { Toaster } from "@/components/ui/sonner"

export const metadata = {
  title: "GigShield - Partner Registration",
  description: "Complete your GigShield partner profile",
}

export default function RegisterPage() {
  return (
    <>
      <RegistrationForm />
      <Toaster position="top-center" richColors />
    </>
  )
}
