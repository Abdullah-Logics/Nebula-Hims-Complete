"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Eye, Trash2 } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import api from "@/lib/api"
import { useAuth } from "@/context/auth-context"

type AdmissionStatus = "Admitted" | "Pending" | "Discharged" | "None"

interface Patient {
  PatientID: number
  PatientName: string
  DOB?: string
  Gender?: string
  ContactNo?: string
  CNIC?: string
  AdmissionStatus?: string
}

interface PatientsTableProps {
  searchQuery?: string;
  statusFilter?: string;
  genderFilter?: string;
}

const statusStyles: Record<string, { bg: string; text: string; border: string }> = {
  Admitted:   { bg: "rgba(0, 230, 118, 0.15)",  text: "#00e676", border: "#00e676" },
  Pending:    { bg: "rgba(255, 171, 64, 0.15)",  text: "#ffab40", border: "#ffab40" },
  Discharged: { bg: "rgba(179, 136, 255, 0.15)", text: "#b388ff", border: "#b388ff" },
  None:       { bg: "rgba(255, 255, 255, 0.08)", text: "#9ca3af", border: "#9ca3af" },
}

function calcAge(dob?: string) {
  if (!dob) return "—"
  const diff = Date.now() - new Date(dob).getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25)).toString()
}

export function PatientsTable({ searchQuery = "", statusFilter = "all", genderFilter = "all" }: PatientsTableProps) {
  const router = useRouter()
  
  // 1. Grab BOTH user and authLoading from context
  const { user, isLoading: authLoading } = useAuth()
  
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 2. SAFETY CHECK: Wait for auth to finish!
    if (authLoading) return;
    
    // If no user is logged in at all, stop here
    if (!user) {
      setLoading(false);
      return;
    }

    const isDoctor = user.Role === 'Doctor';
    const empId = user.EmployeeID || (user as any).id;

    // 3. Hit the correct endpoint based on role
    const fetchPromise = (isDoctor && empId) 
      ? api.patients.getForDoctor(empId) 
      : api.patients.getAll();

    setLoading(true);
    fetchPromise
      .then((data) => setPatients(data as Patient[]))
      .catch(() => {})
      .finally(() => setLoading(false))
      
  }, [user, authLoading]) // 4. Added authLoading to dependencies

  const filteredPatients = patients.filter((patient) => {
    const status = (patient.AdmissionStatus || "None").toLowerCase()
    const gender = (patient.Gender || "").toLowerCase()
    
    const matchesSearch = 
      patient.PatientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (patient.CNIC && patient.CNIC.includes(searchQuery)) ||
      (patient.ContactNo && patient.ContactNo.includes(searchQuery));
      
    const matchesStatus = statusFilter === "all" || status === statusFilter;
    const matchesGender = genderFilter === "all" || gender === genderFilter;

    return matchesSearch && matchesStatus && matchesGender;
  });

  // Updated Loading State to match the sleek UI
  if (loading || authLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
         <div className="w-8 h-8 border-4 border-[#00ffdd] border-t-transparent rounded-full animate-spin"></div>
         <p className="mt-4 text-[#c8cce0]">Loading patients...</p>
      </div>
    )
  }
  
  if (filteredPatients.length === 0) return <div className="text-center py-12 text-[#c8cce0]">No patients match your search.</div>

  return (
    <div
      className="overflow-hidden rounded-2xl"
      style={{ backgroundColor: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.10)" }}
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: "rgba(255, 255, 255, 0.10)" }}>
              {["ID", "Patient Name", "Age", "Gender", "Contact No", "CNIC", "Admission Status", "Actions"].map((header, index) => (
                <th key={header} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "#00ffdd", borderRight: index < 7 ? "1px solid rgba(255, 255, 255, 0.05)" : "none" }}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredPatients.map((patient) => {
              const status = (patient.AdmissionStatus ?? "None") as AdmissionStatus
              const style = statusStyles[status] ?? statusStyles.None
              return (
                <tr
                  key={patient.PatientID}
                  className="transition-colors duration-200"
                  style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.08)")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  <td className="px-4 py-3 text-sm text-[#c8cce0]">P-{patient.PatientID}</td>
                  <td className="px-4 py-3 text-sm font-medium text-white">{patient.PatientName}</td>
                  <td className="px-4 py-3 text-sm text-white">{calcAge(patient.DOB)}</td>
                  <td className="px-4 py-3 text-sm text-white">{patient.Gender ?? "—"}</td>
                  <td className="px-4 py-3 text-sm text-[#c8cce0]">{patient.ContactNo ?? "—"}</td>
                  <td className="px-4 py-3 text-sm text-[#c8cce0]">{patient.CNIC ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className="inline-flex rounded-full px-3 py-1 text-xs font-medium"
                      style={{ backgroundColor: style.bg, color: style.text, border: `1px solid ${style.border}` }}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            className="rounded-lg p-2 transition-colors"
                            style={{ backgroundColor: "rgba(90, 180, 255, 0.1)" }}
                            onClick={() => router.push(`/patients/detail?id=${patient.PatientID}`)}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgba(90, 180, 255, 0.2)")}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "rgba(90, 180, 255, 0.1)")}
                          >
                            <Eye className="h-4 w-4 text-[#5ab4ff]" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>View Details</TooltipContent>
                      </Tooltip>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}