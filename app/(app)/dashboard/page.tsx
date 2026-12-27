import { Metadata } from "next"
import { Dashboard } from "@/components/dashboard"

export const metadata: Metadata = {
  title: "Dashboard | GigShield",
  description: "Your GigShield partner dashboard - view your policy, claims, and risk status",
}

export default function DashboardPage() {
  return <Dashboard />
}
