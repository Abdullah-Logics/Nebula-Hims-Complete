"use client"

import { CalendarDays } from "lucide-react"

interface WelcomeBannerProps {
  user?: any
}

export function WelcomeBanner({ user }: WelcomeBannerProps) {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  // ✅ Fixed: check EmployeeName first (employee dashboard), then PatientName, then fallback
  const fullName = (user?.EmployeeName || user?.PatientName || "Staff") as string
  const firstName = fullName.split(" ")[0]

  return (
    <div
      className="relative overflow-hidden rounded-[20px] p-8"
      style={{
        background: "linear-gradient(135deg, rgba(155, 109, 255, 0.1), rgba(0, 255, 221, 0.1))",
        border: "1px solid rgba(255, 255, 255, 0.1)",
      }}
    >
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">
            Welcome back, {firstName}! 👋
          </h2>
          <p className="text-[#c8cce0] text-lg">
            Here is what's happening at Nebula Hospital today.
          </p>
        </div>
        <div
          className="flex items-center gap-3 px-5 py-3 rounded-xl backdrop-blur-md self-start md:self-auto"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "rgba(0, 255, 221, 0.15)" }}
          >
            <CalendarDays className="w-5 h-5 text-[#00ffdd]" />
          </div>
          <div>
            <p className="text-sm text-[#c8cce0]">Today's Date</p>
            <p className="text-white font-bold">{today}</p>
          </div>
        </div>
      </div>
    </div>
  )
}