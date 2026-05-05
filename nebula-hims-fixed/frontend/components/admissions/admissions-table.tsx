"use client"

import { useEffect, useState } from "react"
import { Eye, DoorOpen, Search, RotateCcw, Bed } from "lucide-react"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import type { Admission, PendingPatient } from "./data"
import { DischargeModal } from "./discharge-modal"
import { DetailsModal } from "./details-modal"
import { AdmitModal } from "./admit-modal"
import api from "@/lib/api"

interface ApiAdmission {
  AdmissionID: number
  PatientName?: string
  PatientID?: number
  DoctorName?: string
  NurseName?: string
  BedNumber?: number
  AdmissionDate?: string
  DischargeDate?: string
  Status?: string
  DepartmentName?: string
}

interface ApiPending {
  PatientID: number
  PatientName?: string
  DoctorName?: string
  DepartmentName?: string
  AppointmentDate?: string
}

function mapAdmission(a: ApiAdmission): Admission {
  const name = a.PatientName ?? "—"
  return {
    id: `ADM-${String(a.AdmissionID).padStart(3, "0")}`,
    patientName: name,
    patientInitials: name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase(),
    assignedDoctor: a.DoctorName ?? "—",
    assignedNurse: a.NurseName ?? "—",
    bedNo: a.BedNumber ? `Bed #${a.BedNumber}` : "—",
    admissionDate: a.AdmissionDate ? new Date(a.AdmissionDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "—",
    dischargeDate: a.DischargeDate ? new Date(a.DischargeDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : undefined,
    status: (a.Status as Admission["status"]) ?? "Admitted",
    department: a.DepartmentName ?? "—",
  }
}

function mapPending(p: ApiPending): PendingPatient {
  const name = p.PatientName ?? "—"
  return {
    id: `PAT-${p.PatientID}`,
    patientName: name,
    patientInitials: name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase(),
    flaggedBy: p.DoctorName ?? "—",
    department: p.DepartmentName ?? "—",
    flagDate: p.AppointmentDate ? new Date(p.AppointmentDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "—",
    status: "Pending",
  }
}

type TabType = "all" | "pending"

export function AdmissionsTable() {
  const [activeTab, setActiveTab] = useState<TabType>("all")
  const [admissions, setAdmissions] = useState<Admission[]>([])
  const [pendingPatients, setPendingPatients] = useState<PendingPatient[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [dateFilter, setDateFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)

  const [dischargeModal, setDischargeModal] = useState<{ open: boolean; admission: Admission | null }>({ open: false, admission: null })
  const [detailsModal, setDetailsModal] = useState<{ open: boolean; admission: Admission | null }>({ open: false, admission: null })
  const [admitModal, setAdmitModal] = useState<{ open: boolean; patientId?: string }>({ open: false })

  const fetchData = async () => {
    setLoading(true)
    try {
      const [allRes, pendingRes] = await Promise.allSettled([
        api.admissions.getAll(),
        api.admissions.getPending(),
      ])
      if (allRes.status === "fulfilled") setAdmissions((allRes.value as ApiAdmission[]).map(mapAdmission))
      if (pendingRes.status === "fulfilled") setPendingPatients((pendingRes.value as ApiPending[]).map(mapPending))
    } catch { /* ignore */ }
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const filteredAdmissions = admissions.filter(
    (a) =>
      a.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.assignedDoctor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.bedNo.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredPending = pendingPatients.filter(
    (p) =>
      p.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.flaggedBy.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <TooltipProvider>
      <div className="space-y-4">
        {/* Tabs */}
        <div className="border-b border-white/[0.08] bg-white/[0.03]">
          <div className="flex">
            {(["all", "pending"] as TabType[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative flex items-center gap-2 px-7 py-3.5 text-sm font-medium transition-colors ${
                  activeTab === tab ? "bg-white/[0.06] text-white" : "text-[#c8cce0] hover:text-white"
                }`}
              >
                {tab === "all" ? "All Admissions" : "Pending Admission"}
                {tab === "pending" && (
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-bold"
                    style={{ background: "rgba(255, 171, 64, 0.2)", color: "#ffab40" }}
                  >
                    {filteredPending.length}
                  </span>
                )}
                {activeTab === tab && (
                  <div
                    className="absolute bottom-0 left-0 h-0.5 w-full"
                    style={{ background: "linear-gradient(90deg, #9b6dff, #00ffdd)" }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#00ffdd]/60" />
            <input
              type="text"
              placeholder="Search by patient name, doctor, bed..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.06] pl-11 pr-4 text-sm text-white placeholder:text-white/40 focus:border-[#00ffdd]/30 focus:outline-none"
            />
          </div>
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="h-11 w-44 rounded-xl border-white/10 bg-white/[0.06] text-white">
              <SelectValue placeholder="Filter by Date" />
            </SelectTrigger>
            <SelectContent className="border-white/15 bg-[#162040]">
              {["all", "today", "week", "month"].map((v) => (
                <SelectItem key={v} value={v} className="text-white hover:bg-white/10 focus:bg-white/10 focus:text-white capitalize">{v === "all" ? "All" : v.charAt(0).toUpperCase() + v.slice(1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button
            onClick={() => { setSearchQuery(""); setDateFilter("all") }}
            className="flex h-11 items-center gap-2 rounded-xl border border-[#00ffdd]/30 bg-transparent px-4 text-sm text-[#00ffdd] transition-colors hover:bg-[#00ffdd]/10"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05]">
          {loading ? (
            <div className="py-12 text-center text-[#c8cce0]">Loading…</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-b-0 bg-white/10 hover:bg-white/10">
                  {activeTab === "all" ? (
                    ["Admission ID", "Patient Name", "Assigned Doctor", "Assigned Nurse", "Bed No", "Admission Date", "Status", "Actions"].map((h) => (
                      <TableHead key={h} className="text-xs font-semibold uppercase tracking-wider text-[#00ffdd]">{h}</TableHead>
                    ))
                  ) : (
                    ["Patient ID", "Patient Name", "Flagged By", "Department", "Flag Date", "Status", "Actions"].map((h) => (
                      <TableHead key={h} className="text-xs font-semibold uppercase tracking-wider text-[#00ffdd]">{h}</TableHead>
                    ))
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeTab === "all"
                  ? filteredAdmissions.map((admission) => (
                      <TableRow key={admission.id} className="border-b border-white/5 transition-colors hover:bg-white/[0.08]">
                        <TableCell className="font-medium text-white">{admission.id}</TableCell>
                        <TableCell className="text-white">{admission.patientName}</TableCell>
                        <TableCell className="text-[#c8cce0]">{admission.assignedDoctor}</TableCell>
                        <TableCell className="text-[#c8cce0]">{admission.assignedNurse}</TableCell>
                        <TableCell className="text-white">{admission.bedNo}</TableCell>
                        <TableCell className="text-[#c8cce0]">{admission.admissionDate}</TableCell>
                        <TableCell>
                          <span className={`inline-block rounded-full border px-3 py-1 text-xs font-medium ${admission.status === "Admitted" ? "border-[#00e676]/30 bg-[#00e676]/15 text-[#00e676]" : "border-[#b388ff]/30 bg-[#b388ff]/15 text-[#b388ff]"}`}>
                            {admission.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button onClick={() => setDetailsModal({ open: true, admission })} className="rounded-lg p-2 text-[#5ab4ff] transition-colors hover:bg-[#5ab4ff]/20">
                                  <Eye className="h-4 w-4" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>View Details</TooltipContent>
                            </Tooltip>
                            {admission.status === "Admitted" && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button onClick={() => setDischargeModal({ open: true, admission })} className="rounded-lg p-2 text-red-400 transition-colors hover:bg-red-400/20">
                                    <DoorOpen className="h-4 w-4" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>Discharge</TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  : filteredPending.map((patient) => (
                      <TableRow key={patient.id} className="border-b border-white/5 transition-colors hover:bg-white/[0.08]">
                        <TableCell className="font-medium text-white">{patient.id}</TableCell>
                        <TableCell className="text-white">{patient.patientName}</TableCell>
                        <TableCell className="text-[#c8cce0]">{patient.flaggedBy}</TableCell>
                        <TableCell className="text-[#c8cce0]">{patient.department}</TableCell>
                        <TableCell className="text-[#c8cce0]">{patient.flagDate}</TableCell>
                        <TableCell>
                          <span className="inline-block rounded-full border border-[#ffab40]/30 bg-[#ffab40]/15 px-3 py-1 text-xs font-medium text-[#ffab40]">Pending</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button onClick={() => setAdmitModal({ open: true, patientId: patient.id })} className="rounded-lg p-2 text-[#00e676] transition-colors hover:bg-[#00e676]/20">
                                  <Bed className="h-4 w-4" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>Admit Now</TooltipContent>
                            </Tooltip>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-[#c8cce0]">
            Showing {activeTab === "all" ? filteredAdmissions.length : filteredPending.length} records
          </div>
        </div>

        <DischargeModal
          open={dischargeModal.open}
          onClose={() => { setDischargeModal({ open: false, admission: null }); fetchData() }}
          admission={dischargeModal.admission}
        />
        <DetailsModal
          open={detailsModal.open}
          onClose={() => setDetailsModal({ open: false, admission: null })}
          admission={detailsModal.admission}
        />
        <AdmitModal
          open={admitModal.open}
          onClose={() => { setAdmitModal({ open: false }); fetchData() }}
          preselectedPatient={admitModal.patientId}
        />
      </div>
    </TooltipProvider>
  )
}
