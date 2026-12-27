import { ClaimsTracker } from "@/components/claims-tracker"

export const metadata = {
  title: "Claims - GigShield",
  description: "Track your insurance claims and payouts",
}

export default function ClaimsPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl p-4 md:p-6 lg:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground">Claims</h1>
          <p className="text-sm text-muted-foreground">
            Track your weather-triggered claims and payouts
          </p>
        </div>
        <ClaimsTracker />
      </div>
    </main>
  )
}
