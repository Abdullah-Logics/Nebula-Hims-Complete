"use client"

import { BedDouble, User, CheckCircle, Wrench } from "lucide-react"

interface StatCardProps {
  label: string
  value: number
  sublabel?: string
  accentColor: string
  icon: React.ReactNode
}

function StatCard({ label, value, sublabel, accentColor, icon }: StatCardProps) {
  return (
    <div
      className="relative flex-1 min-w-[200px] p-5 rounded-[14px] transition-all hover:scale-[1.02]"
      style={{
        background: "rgba(255, 255, 255, 0.06)",
        border: "1px solid rgba(255, 255, 255, 0.10)",
        backdropFilter: "blur(10px)",
        boxShadow: `0 0 20px ${accentColor}15`,
      }}
    >
      {/* Left accent border */}
      <div
        className="absolute left-0 top-4 bottom-4 w-[3px] rounded-full"
        style={{ backgroundColor: accentColor }}
      />
      
      <div className="flex items-start justify-between pl-3">
        <div>
          <p className="text-white text-3xl font-bold">{value}</p>
          <p className="text-[#c8cce0] text-sm mt-1">{label}</p>
          {sublabel && (
            <p className="text-xs mt-1" style={{ color: accentColor }}>
              {sublabel}
            </p>
          )}
        </div>
        <div style={{ color: accentColor }}>{icon}</div>
      </div>
    </div>
  )
}

interface StatCardsProps {
  totalBeds: number
  occupiedBeds: number
  availableBeds: number
  maintenanceBeds: number
}

export function StatCards({
  totalBeds,
  occupiedBeds,
  availableBeds,
  maintenanceBeds,
}: StatCardsProps) {
  const occupancyRate = Math.round((occupiedBeds / totalBeds) * 100)

  return (
    <div className="flex flex-wrap gap-4 px-8 py-4">
      <StatCard
        label="Total Beds"
        value={totalBeds}
        accentColor="#00ffdd"
        icon={<BedDouble className="w-6 h-6" />}
      />
      <StatCard
        label="Currently Occupied"
        value={occupiedBeds}
        sublabel={`${occupancyRate}% occupancy`}
        accentColor="#ff6b8a"
        icon={<User className="w-6 h-6" />}
      />
      <StatCard
        label="Available Beds"
        value={availableBeds}
        sublabel="Ready for admission"
        accentColor="#00e676"
        icon={<CheckCircle className="w-6 h-6" />}
      />
      <StatCard
        label="Under Maintenance"
        value={maintenanceBeds}
        accentColor="#ffab40"
        icon={<Wrench className="w-6 h-6" />}
      />
    </div>
  )
}
