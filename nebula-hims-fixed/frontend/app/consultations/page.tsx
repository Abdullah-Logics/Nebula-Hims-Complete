"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/context/auth-context"
import { Stethoscope, Pill, Link2 } from "lucide-react"
import { FloatingParticles } from "@/components/nebula/floating-particles"
import { Navbar } from "@/components/nebula/navbar"
import { StatCards } from "@/components/nebula/stat-cards"
import { ConsultationsTable, type Consultation } from "@/components/nebula/consultations-table"
import { PrescriptionDetail, type Prescription } from "@/components/nebula/prescription-detail"
import {
  NewConsultationModal,
  NewPrescriptionModal,
  ViewConsultationModal,
  EditConsultationModal,
  DeleteConsultationModal,
} from "@/components/nebula/modals"
import api from "@/lib/api"

interface ApiConsultation {
  ConsultationID: number
  PatientName?: string
  DoctorName?: string
  Disease?: string
  ConsultationDate?: string
  PrescriptionID?: number | null
}

interface ApiPrescription {
  PrescriptionID: number
  PatientName?: string
  DoctorName?: string
  IssueDate?: string
  Disease?: string
  MedicineName?: string
  GenericName?: string
  Dosage?: string
  UnitPrice?: number
  QuantityInStock?: number
  DoctorNotes?: string
}

function mapConsultation(c: ApiConsultation): Consultation {
  return {
    id: `C${String(c.ConsultationID).padStart(3, "0")}`,
    patientName: c.PatientName ?? "—",
    doctorName: c.DoctorName ?? "—",
    disease: c.Disease ?? "—",
    date: c.ConsultationDate ? new Date(c.ConsultationDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—",
    prescriptionId: c.PrescriptionID ? String(c.PrescriptionID) : null,
  }
}

function mapPrescription(p: ApiPrescription): Prescription {
  return {
    id: String(p.PrescriptionID),
    patientName: p.PatientName ?? "—",
    doctorName: p.DoctorName ?? "—",
    issueDate: p.IssueDate ? new Date(p.IssueDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "—",
    diagnosis: p.Disease ?? "—",
    medicineName: p.MedicineName ?? "—",
    formula: p.GenericName ?? "—",
    dosage: p.Dosage ?? "—",
    pricePerUnit: p.UnitPrice ? `Rs. ${p.UnitPrice}` : "—",
    currentStock: p.QuantityInStock ?? 0,
    doctorNotes: p.DoctorNotes ?? "",
  }
}

export default function ConsultationsPage() {
  const { user } = useAuth()
  const role = (user?.Role || "Patient") as string

  // RBAC Role Definitions
  const canCreateConsultation = ["Admin", "Doctor", "Receptionist"].includes(role)
  const canCreatePrescription = ["Admin", "Doctor"].includes(role)

  const [consultations, setConsultations] = useState<Consultation[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null)
  const [loadingConsultations, setLoadingConsultations] = useState(true)
  const [loadingPrescription, setLoadingPrescription] = useState(false)

  const [searchQuery, setSearchQuery] = useState("")
  const [dateFilter, setDateFilter] = useState("all")

  const [newConsultationOpen, setNewConsultationOpen] = useState(false)
  const [newPrescriptionOpen, setNewPrescriptionOpen] = useState(false)
  const [viewConsultation, setViewConsultation] = useState<Consultation | null>(null)
  const [editConsultation, setEditConsultation] = useState<Consultation | null>(null)
  const [deleteConsultation, setDeleteConsultation] = useState<Consultation | null>(null)

  const fetchConsultations = () => {
    setLoadingConsultations(true)
    api.consultations
      .getAll()
      .then((data) => {
        const mapped = (data as ApiConsultation[]).map(mapConsultation)
        setConsultations(mapped)
        if (mapped.length > 0) setSelectedId(mapped[0].id)
      })
      .catch(() => {})
      .finally(() => setLoadingConsultations(false))
  }

  useEffect(() => { fetchConsultations() }, [])

  // When selected consultation changes, fetch its prescription
  useEffect(() => {
    const selected = consultations.find((c) => c.id === selectedId)
    if (!selected?.prescriptionId) { setSelectedPrescription(null); return }

    setLoadingPrescription(true)
    const presId = parseInt(selected.prescriptionId)
    // Fetch prescriptions for the patient to find the linked one
    api.prescriptions
      .getAll()
      .then((data) => {
        const all = data as ApiPrescription[]
        const found = all.find((p) => p.PrescriptionID === presId)
        setSelectedPrescription(found ? mapPrescription(found) : null)
      })
      .catch(() => setSelectedPrescription(null))
      .finally(() => setLoadingPrescription(false))
  }, [selectedId, consultations])

  const selectedConsultation = consultations.find((c) => c.id === selectedId)

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: "#0f1e4a" }}>
      <FloatingParticles />
      <Navbar />

      <main className="relative z-10 px-8 py-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-white text-[32px] font-bold mb-2">Consultations & Prescriptions</h1>
            <p className="text-[#c8cce0]">View doctor consultations and their linked prescriptions in real time</p>
          </div>
          <div className="flex items-center gap-3">
            {canCreateConsultation && (
              <button
                onClick={() => setNewConsultationOpen(true)}
                className="px-5 py-2.5 rounded-[10px] text-white font-bold flex items-center gap-2 transition-all hover:scale-105"
                style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)", boxShadow: "0 4px 20px rgba(155, 109, 255, 0.3)" }}
              >
                <Stethoscope className="w-4 h-4" />
                New Consultation
              </button>
            )}
            
            {canCreatePrescription && (
              <button
                onClick={() => setNewPrescriptionOpen(true)}
                className="px-5 py-2.5 rounded-[10px] text-white font-medium flex items-center gap-2 transition-colors hover:bg-white/5"
                style={{ border: "1px solid rgba(255, 255, 255, 0.20)" }}
              >
                <Pill className="w-4 h-4" />
                New Prescription
              </button>
            )}
          </div>
        </div>

        <div className="mb-6"><StatCards /></div>

        {loadingConsultations ? (
          <div className="py-16 text-center text-[#c8cce0]">Loading consultations…</div>
        ) : (
          <div className="space-y-5">
            <ConsultationsTable
              consultations={consultations}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onView={setViewConsultation}
              onEdit={setEditConsultation}
              onDelete={setDeleteConsultation}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              dateFilter={dateFilter}
              onDateFilterChange={setDateFilter}
            />

            {selectedConsultation && (
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
                <div
                  className="relative px-4 py-1.5 rounded-full flex items-center gap-2"
                  style={{ backgroundColor: "rgba(155, 109, 255, 0.15)", border: "1px solid rgba(155, 109, 255, 0.30)" }}
                >
                  <Link2 className="w-4 h-4 text-[#9b6dff]" />
                  <span className="text-[#d4c4ff] text-sm">
                    Prescription linked to: {selectedConsultation.patientName} — {selectedConsultation.doctorName} — {selectedConsultation.date}
                  </span>
                </div>
              </div>
            )}

            <PrescriptionDetail
              prescription={loadingPrescription ? null : selectedPrescription}
              hasLinkedPrescription={!!selectedConsultation?.prescriptionId}
              selectedConsultation={selectedConsultation ? { patientName: selectedConsultation.patientName, doctorName: selectedConsultation.doctorName, date: selectedConsultation.date } : null}
              onAddPrescription={() => setNewPrescriptionOpen(true)}
              onLinkPrescription={() => setNewPrescriptionOpen(true)}
            />
          </div>
        )}
      </main>

      <NewConsultationModal isOpen={newConsultationOpen} onClose={() => setNewConsultationOpen(false)} onCreated={fetchConsultations} />
      <NewPrescriptionModal isOpen={newPrescriptionOpen} onClose={() => setNewPrescriptionOpen(false)} onCreated={fetchConsultations} />
      <ViewConsultationModal isOpen={!!viewConsultation} onClose={() => setViewConsultation(null)} consultation={viewConsultation} />
      <EditConsultationModal isOpen={!!editConsultation} onClose={() => setEditConsultation(null)} consultation={editConsultation} onUpdated={fetchConsultations} />
      <DeleteConsultationModal isOpen={!!deleteConsultation} onClose={() => setDeleteConsultation(null)} consultation={deleteConsultation} onDeleted={fetchConsultations} />
    </div>
  )
}