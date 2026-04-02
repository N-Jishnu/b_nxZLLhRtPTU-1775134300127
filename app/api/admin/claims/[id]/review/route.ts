import { NextResponse } from "next/server"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    const body = await request.json()
    const { action } = body

    if (!action || !["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid action. Must be 'approve' or 'reject'" },
        { status: 400 }
      )
    }

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // In production, update the database here
    const newStatus = action === "approve" ? "approved" : "rejected"

    return NextResponse.json({
      success: true,
      claimId: id,
      previousStatus: "pending",
      newStatus,
      reviewedAt: new Date().toISOString(),
      message: `Claim ${id} has been ${newStatus}`,
    })
  } catch {
    return NextResponse.json(
      { error: "Failed to process review" },
      { status: 500 }
    )
  }
}
