import { ClaimsTracker } from "@/components/claims-tracker"

export const metadata = {
  title: "Claim Details - GigShield",
  description: "View claim details and lifecycle",
}

export default async function ClaimDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  
  // This page renders the same claims tracker which handles the modal state
  // The id is used for URL routing while the component manages the sheet
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl p-4 md:p-6 lg:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground">Claims</h1>
          <p className="text-sm text-muted-foreground">
            Track your weather-triggered claims and payouts
          </p>
        </div>
        <ClaimsTracker initialClaimId={id} />
      </div>
    </main>
  )
}
