"use client"

import { useEffect, useState } from "react"
import { Calendar, Clock, Flag, CheckCircle } from "lucide-react"
import api from "@/lib/api"
import { useAuth } from "@/context/auth-context" 

interface ApiAppointment {
  AppointmentDate?: string
  Status?: string
  IsFlaggedForAdmission?: boolean | number
}

// 1. Add the interface for the props
interface StatCardsProps {
  user?: any; // Replace 'any' with your User type if you have one defined globally
}

// 2. Add the user prop to the component
export function StatCards({ user: propUser }: StatCardsProps) {
  // If no prop is passed, fallback to context
  const { user: contextUser, isLoading: authLoading } = useAuth() 
  
  // Use the prop if it exists, otherwise use context
  const activeUser = propUser || contextUser;

  const [counts, setCounts] = useState({ total: 0, today: 0, flagged: 0, completed: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading && !propUser) return;
    
    if (!activeUser) {
      setLoading(false);
      return;
    }

    const isDoctor = activeUser.Role === 'Doctor';
    const empId = activeUser.EmployeeID || (activeUser as any).id;

    const allAptsPromise = (isDoctor && empId) 
      ? api.appointments.getByDoctor(empId) 
      : api.appointments.getAll();

    setLoading(true);
    
    allAptsPromise
      .then((data) => {
        const all = data as ApiAppointment[];
        
        const todayStr = new Date().toDateString();
        const todayApts = all.filter(a => {
           if(!a.AppointmentDate) return false;
           return new Date(a.AppointmentDate).toDateString() === todayStr;
        });

        setCounts({
          total: all.length,
          today: todayApts.length,
          flagged: all.filter((a) => Boolean(a.IsFlaggedForAdmission)).length,
          completed: all.filter((a) => a.Status?.toLowerCase() === "completed").length,
        })
      })
      .catch((err) => console.error("Failed to fetch stat card data:", err))
      .finally(() => setLoading(false))

  }, [activeUser, authLoading, propUser]) 

  const stats = [
    { label: "Total Appointments",     value: loading || (authLoading && !propUser) ? "…" : counts.total.toString(),     icon: Calendar,    accent: "#00ffdd", bottomText: null },
    { label: "Scheduled Today",        value: loading || (authLoading && !propUser) ? "…" : counts.today.toString(),     icon: Clock,       accent: "#00e676", bottomText: null },
    { label: "Flagged for Admission",  value: loading || (authLoading && !propUser) ? "…" : counts.flagged.toString(),   icon: Flag,        accent: "#ffab40", bottomText: counts.flagged > 0 ? "Needs attention" : null },
    { label: "Completed",              value: loading || (authLoading && !propUser) ? "…" : counts.completed.toString(), icon: CheckCircle, accent: "#b388ff", bottomText: null },
  ]

  return (
    <div className="grid grid-cols-4 gap-6 px-8">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="relative p-5 rounded-[14px] transition-all duration-300 hover:scale-[1.02]"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.06)",
            border: "1px solid rgba(255, 255, 255, 0.10)",
            backdropFilter: "blur(10px)",
            borderLeft: `3px solid ${stat.accent}`,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 0 20px ${stat.accent}33` }}
          onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "none" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white font-bold text-3xl">{stat.value}</p>
              <p className="text-[#c8cce0] text-sm mt-1">{stat.label}</p>
              {stat.bottomText && (
                <p className="text-xs mt-2" style={{ color: stat.accent }}>{stat.bottomText}</p>
              )}
            </div>
            <stat.icon className="w-6 h-6" style={{ color: stat.accent }} />
          </div>
        </div>
      ))}
    </div>
  )
}