import { NextRequest, NextResponse } from "next/server"

// Mock weather data for demonstration
const mockWeatherData: Record<string, {
  temperature: number
  condition: string
  humidity: number
  aqi: number
  aqiLevel: string
  curfew_flag: boolean
  location: string
  forecast: Array<{
    day: string
    high: number
    low: number
    condition: string
  }>
}> = {
  "110001": {
    temperature: 38,
    condition: "sunny",
    humidity: 45,
    aqi: 156,
    aqiLevel: "unhealthy",
    curfew_flag: true,
    location: "New Delhi, Delhi",
    forecast: [
      { day: "Tomorrow", high: 39, low: 28, condition: "sunny" },
      { day: "Day 2", high: 37, low: 27, condition: "cloudy" },
      { day: "Day 3", high: 35, low: 26, condition: "rainy" },
    ],
  },
  "400001": {
    temperature: 32,
    condition: "cloudy",
    humidity: 78,
    aqi: 89,
    aqiLevel: "moderate",
    curfew_flag: false,
    location: "Mumbai, Maharashtra",
    forecast: [
      { day: "Tomorrow", high: 33, low: 26, condition: "rainy" },
      { day: "Day 2", high: 31, low: 25, condition: "rainy" },
      { day: "Day 3", high: 32, low: 26, condition: "cloudy" },
    ],
  },
  "560001": {
    temperature: 28,
    condition: "rainy",
    humidity: 82,
    aqi: 42,
    aqiLevel: "good",
    curfew_flag: false,
    location: "Bengaluru, Karnataka",
    forecast: [
      { day: "Tomorrow", high: 29, low: 20, condition: "cloudy" },
      { day: "Day 2", high: 30, low: 21, condition: "sunny" },
      { day: "Day 3", high: 28, low: 19, condition: "rainy" },
    ],
  },
  "600001": {
    temperature: 34,
    condition: "sunny",
    humidity: 70,
    aqi: 112,
    aqiLevel: "unhealthy_sensitive",
    curfew_flag: false,
    location: "Chennai, Tamil Nadu",
    forecast: [
      { day: "Tomorrow", high: 35, low: 27, condition: "sunny" },
      { day: "Day 2", high: 34, low: 26, condition: "cloudy" },
      { day: "Day 3", high: 33, low: 26, condition: "rainy" },
    ],
  },
  "700001": {
    temperature: 33,
    condition: "cloudy",
    humidity: 85,
    aqi: 178,
    aqiLevel: "unhealthy",
    curfew_flag: false,
    location: "Kolkata, West Bengal",
    forecast: [
      { day: "Tomorrow", high: 34, low: 26, condition: "rainy" },
      { day: "Day 2", high: 32, low: 25, condition: "stormy" },
      { day: "Day 3", high: 31, low: 25, condition: "cloudy" },
    ],
  },
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const pincode = searchParams.get("pincode")

  // Validate pincode
  if (!pincode) {
    return NextResponse.json(
      { error: "Pin code is required" },
      { status: 400 }
    )
  }

  if (!/^\d{6}$/.test(pincode)) {
    return NextResponse.json(
      { error: "Invalid pin code. Must be a 6-digit number." },
      { status: 400 }
    )
  }

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500))

  // Return mock data or default
  const data = mockWeatherData[pincode] || {
    temperature: 30,
    condition: "cloudy",
    humidity: 65,
    aqi: 75,
    aqiLevel: "moderate",
    curfew_flag: false,
    location: `Pin Code ${pincode}`,
    forecast: [
      { day: "Tomorrow", high: 31, low: 22, condition: "cloudy" },
      { day: "Day 2", high: 32, low: 23, condition: "sunny" },
      { day: "Day 3", high: 30, low: 21, condition: "rainy" },
    ],
  }

  return NextResponse.json(data)
}
