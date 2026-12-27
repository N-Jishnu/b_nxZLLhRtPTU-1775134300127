import { NextResponse } from "next/server"

interface ClaimData {
  id: string
  partnerId: string
  partnerName: string
  triggerType: "heat" | "aqi" | "rain"
  amount: number
  status: "pending" | "approved" | "rejected" | "paid"
  createdAt: string
  location: string
}

// Mock data storage (in production, use a database)
const statuses: ClaimData["status"][] = ["pending", "approved", "rejected", "paid"]
const triggers: ClaimData["triggerType"][] = ["heat", "aqi", "rain"]
const locations = ["Mumbai", "Delhi", "Bengaluru", "Chennai", "Kolkata", "Hyderabad"]
const names = ["Raj Kumar", "Priya Sharma", "Amit Singh", "Neha Patel", "Vikram Rao", "Sita Devi"]

function generateClaims(): ClaimData[] {
  return Array.from({ length: 50 }, (_, i) => ({
    id: `CLM-${String(1000 + i).padStart(4, "0")}`,
    partnerId: `PTR-${String(100 + i).padStart(3, "0")}`,
    partnerName: names[i % names.length],
    triggerType: triggers[i % triggers.length],
    amount: Math.floor(Math.random() * 5000) + 500,
    status: statuses[i % statuses.length],
    createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    location: locations[i % locations.length],
  }))
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get("page") || "1", 10)
  const status = searchParams.get("status") || "all"
  const limit = parseInt(searchParams.get("limit") || "10", 10)

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 300))

  const allClaims = generateClaims()
  const filtered = status === "all" ? allClaims : allClaims.filter((c) => c.status === status)
  
  const start = (page - 1) * limit
  const claims = filtered.slice(start, start + limit)

  return NextResponse.json({
    claims,
    total: filtered.length,
    page,
    totalPages: Math.ceil(filtered.length / limit),
  })
}
