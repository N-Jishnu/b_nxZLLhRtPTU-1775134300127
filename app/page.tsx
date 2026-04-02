import { LoginForm } from "@/components/login-form"
import { Toaster } from "@/components/ui/sonner"

export default function Home() {
  return (
    <main>
      <LoginForm />
      <Toaster position="top-center" richColors />
    </main>
  )
}
