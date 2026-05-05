"use client"

import { useEffect, useState } from "react"
import { TrendingUp, ShoppingCart, AlertTriangle } from "lucide-react"

interface RevenueData {
  name: string
  revenue: number
}

interface RevenueAnalyticsProps {
  data: RevenueData[]
  highestRevenueMedicine: string
  mostSoldMedicine: string
  mostSoldCount: number
  criticalStockCount: number
}

export function RevenueAnalytics({
  data,
  highestRevenueMedicine,
  mostSoldMedicine,
  mostSoldCount,
  criticalStockCount,
}: RevenueAnalyticsProps) {
  const [animated, setAnimated] = useState(false)
  const maxRevenue = Math.max(...data.map((d) => d.revenue))

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 100)
    return () => clearTimeout(timer)
  }, [])

  // Sort by revenue descending
  const sortedData = [...data].sort((a, b) => b.revenue - a.revenue)

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-base font-bold text-white">Top 5 Medicines by Revenue</h3>
        <span className="text-sm text-[#c8cce0]">Based on Sales x Unit Price</span>
      </div>

      {/* Bar Chart */}
      <div className="space-y-4">
        {sortedData.map((item, index) => {
          const percentage = (item.revenue / maxRevenue) * 100
          return (
            <div key={item.name} className="flex items-center gap-4">
              <span className="w-28 truncate text-sm text-white">{item.name}</span>
              <div className="flex-1">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: animated ? `${percentage}%` : "0%",
                      background: "linear-gradient(90deg, #9b6dff, #00ffdd)",
                      transitionDelay: `${index * 150}ms`,
                    }}
                  />
                </div>
              </div>
              <span className="w-24 text-right text-sm font-bold text-white">
                Rs. {item.revenue.toLocaleString()}
              </span>
            </div>
          )
        })}
      </div>

      {/* Divider */}
      <div className="my-6 h-px bg-white/[0.06]" />

      {/* KPI Pills */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-2">
          <TrendingUp className="h-4 w-4 text-[#00ffdd]" />
          <span className="text-sm text-[#00ffdd]">
            Highest Revenue: <span className="font-medium text-white">{highestRevenueMedicine}</span>
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-2">
          <ShoppingCart className="h-4 w-4 text-[#b388ff]" />
          <span className="text-sm text-[#b388ff]">
            Most Sold: <span className="font-medium text-white">{mostSoldMedicine} ({mostSoldCount} units)</span>
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-2">
          <AlertTriangle className="h-4 w-4 text-[#ff6b8a]" />
          <span className="text-sm text-[#ff6b8a]">
            Critical Stock: <span className="font-medium text-white">{criticalStockCount} medicines</span>
          </span>
        </div>
      </div>
    </div>
  )
}
