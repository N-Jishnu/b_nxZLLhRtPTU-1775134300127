import { NextRequest, NextResponse } from "next/server"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { reason } = body

    // Validate the appeal reason
    if (!reason || typeof reason !== "string") {
      return NextResponse.json(
        { error: "Appeal reason is required" },
        { status: 400 }
      )
    }

    if (reason.length < 5 || reason.length > 280) {
      return NextResponse.json(
        { error: "Appeal reason must be between 5 and 280 characters" },
        { status: 400 }
      )
    }

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // In a real app, this would:
    // 1. Validate the claim exists and is rejected
    // 2. Store the appeal in the database
    // 3. Notify relevant parties
    // 4. Return the created appeal record

    console.log(`Appeal submitted for claim ${id}:`, reason)

    return NextResponse.json({
      success: true,
      message: "Appeal submitted successfully",
      appealId: `APL-${Date.now()}`,
      claimId: id,
      submittedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error processing appeal:", error)
    return NextResponse.json(
      { error: "Failed to process appeal" },
      { status: 500 }
    )
  }
}
