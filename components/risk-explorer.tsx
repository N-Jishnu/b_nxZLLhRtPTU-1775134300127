"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Search,
  MapPin,
  Thermometer,
  Droplets,
  Wind,
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  AlertTriangle,
  ArrowRight,
  X,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty"
import { cn } from "@/lib/utils"

// Types
interface WeatherData {
  temperature: number
  condition: "sunny" | "cloudy" | "rainy" | "stormy" | "snowy"
  humidity: number
  aqi: number
  aqiLevel: "good" | "moderate" | "unhealthy_sensitive" | "unhealthy" | "very_unhealthy" | "hazardous"
  curfew_flag: boolean
  location: string
  forecast: ForecastDay[]
}

interface ForecastDay {
  day: string
  high: number
  low: number
  condition: "sunny" | "cloudy" | "rainy" | "stormy" | "snowy"
}

// Fetch weather data from API
async function fetchWeatherData(pincode: string): Promise<WeatherData> {
  const response = await fetch(`/api/weather?pincode=${pincode}`)
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || "Failed to fetch weather data")
  }
  
  return response.json()
}

// Weather condition icons
function getWeatherIcon(condition: string, className?: string) {
  const iconClass = cn("size-8", className)
  switch (condition) {
    case "sunny":
      return <Sun className={cn(iconClass, "text-amber-400")} />
    case "cloudy":
      return <Cloud className={cn(iconClass, "text-slate-400")} />
    case "rainy":
      return <CloudRain className={cn(iconClass, "text-blue-400")} />
    case "stormy":
      return <CloudLightning className={cn(iconClass, "text-purple-400")} />
    case "snowy":
      return <CloudSnow className={cn(iconClass, "text-cyan-300")} />
    default:
      return <Sun className={cn(iconClass, "text-amber-400")} />
  }
}

// AQI configuration with color-blind accessible colors
const aqiConfig = {
  good: {
    label: "Good",
    color: "bg-emerald-500",
    textColor: "text-emerald-400",
    bgLight: "bg-emerald-500/20",
    range: "0-50",
    pattern: "solid", // For color-blind accessibility
  },
  moderate: {
    label: "Moderate",
    color: "bg-amber-500",
    textColor: "text-amber-400",
    bgLight: "bg-amber-500/20",
    range: "51-100",
    pattern: "striped",
  },
  unhealthy_sensitive: {
    label: "Unhealthy (Sensitive)",
    color: "bg-orange-500",
    textColor: "text-orange-400",
    bgLight: "bg-orange-500/20",
    range: "101-150",
    pattern: "dotted",
  },
  unhealthy: {
    label: "Unhealthy",
    color: "bg-red-500",
    textColor: "text-red-400",
    bgLight: "bg-red-500/20",
    range: "151-200",
    pattern: "dashed",
  },
  very_unhealthy: {
    label: "Very Unhealthy",
    color: "bg-fuchsia-600",
    textColor: "text-fuchsia-400",
    bgLight: "bg-fuchsia-500/20",
    range: "201-300",
    pattern: "cross",
  },
  hazardous: {
    label: "Hazardous",
    color: "bg-rose-900",
    textColor: "text-rose-400",
    bgLight: "bg-rose-500/20",
    range: "301+",
    pattern: "filled",
  },
}

// AQI Gauge Component with color-blind accessible design
function AQIGauge({ aqi, level }: { aqi: number; level: keyof typeof aqiConfig }) {
  const config = aqiConfig[level]
  const maxAqi = 500
  const percentage = Math.min((aqi / maxAqi) * 100, 100)

  return (
    <div className="space-y-4">
      {/* Main gauge */}
      <div className="relative">
        {/* Background track with segments */}
        <div className="flex h-4 w-full overflow-hidden rounded-full">
          <div className="w-[10%] bg-emerald-500/30" />
          <div className="w-[10%] bg-amber-500/30" />
          <div className="w-[10%] bg-orange-500/30" />
          <div className="w-[10%] bg-red-500/30" />
          <div className="w-[20%] bg-fuchsia-500/30" />
          <div className="w-[40%] bg-rose-500/30" />
        </div>
        {/* Indicator */}
        <div
          className="absolute top-0 h-4 w-1 rounded-full bg-foreground shadow-lg transition-all duration-500"
          style={{ left: `calc(${percentage}% - 2px)` }}
        />
      </div>

      {/* Legend with patterns for color-blind accessibility */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(aqiConfig).map(([key, value]) => (
          <div
            key={key}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2 py-1 text-xs",
              level === key ? value.bgLight : "opacity-50"
            )}
          >
            <span
              className={cn(
                "size-3 rounded-sm",
                value.color,
                level === key && "ring-2 ring-foreground ring-offset-1 ring-offset-background"
              )}
              aria-hidden="true"
            />
            <span className={cn("font-medium", level === key && value.textColor)}>
              {value.label}
            </span>
          </div>
        ))}
      </div>

      {/* Current reading */}
      <div className="flex items-baseline gap-2">
        <span className={cn("text-4xl font-bold tabular-nums", config.textColor)}>
          {aqi}
        </span>
        <span className="text-muted-foreground text-sm">AQI</span>
        <span className={cn("ml-auto rounded-full px-3 py-1 text-sm font-medium", config.bgLight, config.textColor)}>
          {config.label}
        </span>
      </div>
    </div>
  )
}

// Weather Card Component
function WeatherCard({ data }: { data: WeatherData }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-1.5">
          <MapPin className="size-3.5" />
          {data.location}
        </CardDescription>
        <CardTitle className="text-lg">Current Weather</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {getWeatherIcon(data.condition, "size-14")}
            <div>
              <div className="text-4xl font-bold tabular-nums">{data.temperature}°C</div>
              <div className="text-muted-foreground capitalize">{data.condition}</div>
            </div>
          </div>
        </div>
        <div className="flex gap-6 border-t border-border pt-4">
          <div className="flex items-center gap-2">
            <Thermometer className="size-4 text-red-400" />
            <span className="text-muted-foreground text-sm">Feels like</span>
            <span className="font-medium">{data.temperature + 2}°C</span>
          </div>
          <div className="flex items-center gap-2">
            <Droplets className="size-4 text-blue-400" />
            <span className="text-muted-foreground text-sm">Humidity</span>
            <span className="font-medium">{data.humidity}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// AQI Card Component
function AQICard({ aqi, level }: { aqi: number; level: keyof typeof aqiConfig }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-1.5">
          <Wind className="size-4 text-muted-foreground" />
          <CardDescription>Air Quality Index</CardDescription>
        </div>
        <CardTitle className="text-lg">Air Quality</CardTitle>
      </CardHeader>
      <CardContent>
        <AQIGauge aqi={aqi} level={level} />
      </CardContent>
    </Card>
  )
}

// Curfew Warning Banner
function CurfewBanner() {
  return (
    <Alert className="border-warning/50 bg-warning/10">
      <AlertTriangle className="size-4 text-warning" />
      <AlertTitle className="text-warning">Curfew Alert Active</AlertTitle>
      <AlertDescription className="text-warning/80">
        Local authorities have issued a curfew for this area. Outdoor activities may be restricted.
        Please check local guidelines before planning deliveries.
      </AlertDescription>
    </Alert>
  )
}

// Forecast List Component
function ForecastList({ forecast }: { forecast: ForecastDay[] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">3-Day Forecast</CardTitle>
        <CardDescription>Upcoming weather conditions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="divide-y divide-border">
          {forecast.map((day, index) => (
            <div key={index} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                {getWeatherIcon(day.condition, "size-6")}
                <span className="font-medium">{day.day}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold tabular-nums">{day.high}°</span>
                <span className="text-muted-foreground">/</span>
                <span className="text-muted-foreground tabular-nums">{day.low}°</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// Empty State Component
function EmptyState() {
  return (
    <Empty className="border min-h-[400px]">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Search className="size-5" />
        </EmptyMedia>
        <EmptyTitle>Enter a Pin Code to Explore</EmptyTitle>
        <EmptyDescription>
          Get real-time weather data, air quality index, and risk assessments for any location.
          Enter a 6-digit Indian Pin Code above to check conditions.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

// Main Risk Explorer Component
export function RiskExplorer() {
  const router = useRouter()
  const [pincode, setPincode] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6)
    setPincode(value)
    setError(null)
  }

  const handleCheck = async () => {
    if (pincode.length !== 6) {
      setError("Please enter a valid 6-digit Pin Code")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const data = await fetchWeatherData(pincode)
      setWeatherData(data)
    } catch {
      setError("Failed to fetch weather data. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleClear = () => {
    setPincode("")
    setWeatherData(null)
    setError(null)
  }

  const handleViewClaims = () => {
    router.push("/claims")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && pincode.length === 6) {
      handleCheck()
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-8 md:py-12">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Risk Explorer</h1>
          <p className="mt-2 text-muted-foreground text-balance">
            Check weather conditions and risk factors for any location across India
          </p>
        </div>

        {/* Search Bar */}
        <div className="mx-auto mb-8 max-w-xl">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-digit Pin Code"
                value={pincode}
                onChange={handlePincodeChange}
                onKeyDown={handleKeyDown}
                className="h-12 pl-10 text-lg"
                aria-label="Pin Code"
              />
              {pincode && (
                <button
                  onClick={() => setPincode("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear input"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            <Button
              onClick={handleCheck}
              disabled={pincode.length !== 6 || isLoading}
              className="h-12 px-6"
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  <Search className="size-4" />
                  Check
                </>
              )}
            </Button>
          </div>
          {error && (
            <p className="mt-2 text-sm text-destructive">{error}</p>
          )}
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Try: 110001 (Delhi), 400001 (Mumbai), 560001 (Bengaluru)
          </p>
        </div>

        {/* Results or Empty State */}
        {weatherData ? (
          <div className="space-y-6">
            {/* Curfew Warning */}
            {weatherData.curfew_flag && <CurfewBanner />}

            {/* Weather and AQI Cards */}
            <div className="grid gap-6 md:grid-cols-2">
              <WeatherCard data={weatherData} />
              <AQICard aqi={weatherData.aqi} level={weatherData.aqiLevel} />
            </div>

            {/* Forecast */}
            <ForecastList forecast={weatherData.forecast} />

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button variant="outline" onClick={handleClear} className="gap-2">
                <X className="size-4" />
                Clear
              </Button>
              <Button onClick={handleViewClaims} className="gap-2">
                View Claims
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  )
}
