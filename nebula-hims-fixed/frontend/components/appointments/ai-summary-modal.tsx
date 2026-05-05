"use client"

import { useState, useEffect } from "react"
import { X, Sparkles, User, Pill, Activity, AlertTriangle, RefreshCw } from "lucide-react"
import api from "@/lib/api"

interface Appointment {
  AppointmentID: number
  PatientID: number
  PatientName: string
}

interface AISummaryModalProps {
  isOpen: boolean
  onClose: () => void
  appointment: Appointment | null
}

const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || ""

export function AISummaryModal({ isOpen, onClose, appointment }: AISummaryModalProps) {
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (isOpen && appointment) {
      generateSummary()
    }
    if (!isOpen) {
      setSummary("")
      setError("")
    }
  }, [isOpen, appointment])

  const generateSummary = async () => {
    if (!appointment) return
    setLoading(true)
    setError("")
    setSummary("")

    try {
      // ── Fetch all patient data in parallel ──
      const patientId = appointment.PatientID

      const [patientData, consultationsData, prescriptionsData, vitalsData] =
        await Promise.allSettled([
          api.patients.getById(patientId),
          api.queries.getPatientConsultations(patientId),
          api.prescriptions.getByPatient(patientId),
          api.vitals.getAll().then((all) =>
            (all as any[])
              .filter((v: any) => v.PatientID === patientId)
              .sort((a: any, b: any) =>
                new Date(b.RecordedAt || b.Date || 0).getTime() -
                new Date(a.RecordedAt || a.Date || 0).getTime()
              )
              .slice(0, 5)
          ),
        ])

      const patient = patientData.status === "fulfilled" ? (patientData.value as any) : {}
      const consultations = consultationsData.status === "fulfilled" ? (consultationsData.value as any[]) : []
      const prescriptions = prescriptionsData.status === "fulfilled" ? (prescriptionsData.value as any[]) : []
      const vitals = vitalsData.status === "fulfilled" ? (vitalsData.value as any[]) : []

      // ── Calculate age ──
      const age = patient.DOB
        ? Math.floor((Date.now() - new Date(patient.DOB).getTime()) / (1000 * 60 * 60 * 24 * 365.25))
        : "Unknown"

      // ── Build prompt ──
      const prompt = `
You are a clinical assistant AI for Nebula Hospital. Analyze the following patient data and provide a concise, structured medical summary for the attending doctor.

## PATIENT INFORMATION
- Name: ${patient.PatientName || appointment.PatientName}
- Age: ${age} years
- Gender: ${patient.Gender || "Not specified"}
- Contact: ${patient.ContactNo || "N/A"}
- Admission Status: ${patient.AdmissionStatus || "None"}

## CONSULTATION HISTORY (${consultations.length} consultations)
${consultations.length === 0 ? "No consultations on record." : consultations.map((c: any, i: number) => `
${i + 1}. Date: ${c.Date ? new Date(c.Date).toLocaleDateString() : "Unknown"}
   Doctor: ${c.DoctorName || "Unknown"}
   Disease: ${c.Disease || "N/A"}
   Medicines: ${c.MedicineName || "None"}
   Dose: ${c.Dose || "N/A"}
   Remarks: ${c.Remarks || "None"}
   Notes: ${c.Note || "None"}
`).join("")}

## PRESCRIPTION HISTORY (${prescriptions.length} prescriptions)
${prescriptions.length === 0 ? "No prescriptions on record." : prescriptions.map((p: any) =>
  `- ${p.MedicineName || "Unknown"} | Dose: ${p.Dose || "N/A"} | ${p.Remarks || ""}`
).join("\n")}

## LATEST VITALS (up to 5 records)
${vitals.length === 0 ? "No vitals recorded." : vitals.map((v: any) => `
- Date: ${v.RecordedAt || v.Date || "Unknown"}
  BP: ${v.BloodPressure || "N/A"} | Temp: ${v.Temperature || "N/A"}°F | HR: ${v.HeartRate || "N/A"} bpm | Sugar: ${v.BloodSugar || "N/A"} mg/dL | Weight: ${v.Weight || "N/A"} kg
`).join("")}

## YOUR TASK
Please provide a structured summary with these sections:
1. **Patient Overview** – Brief intro with age, gender, current status
2. **Medical History** – Summary of past diagnoses and conditions
3. **Current Medications** – List of medicines currently or recently prescribed
4. **Potential Allergies / Concerns** – Based on prescription patterns or notes, flag any potential concerns (if no data, say none identified)
5. **Vital Signs Trend** – Brief summary of vital signs and any concerning trends
6. **Clinical Recommendations** – Any patterns or things the doctor should be aware of for today's appointment

Keep the tone clinical, concise, and helpful. Use bullet points within sections.
      `.trim()

      // ── Call Gemini API ──
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.3,
              maxOutputTokens: 1024,
            },
          }),
        }
      )

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        throw new Error(errData?.error?.message || "Gemini API request failed.")
      }

      const data = await response.json()
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No summary generated."
      setSummary(text)
    } catch (err: any) {
      setError(err?.message || "Failed to generate AI summary.")
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen || !appointment) return null

  // ── Render markdown-like text into sections ──
  const renderSummary = (text: string) => {
    const lines = text.split("\n")
    return lines.map((line, i) => {
      if (line.startsWith("## ") || line.startsWith("# ")) {
        return null // skip raw headers from prompt echo
      }
      if (line.startsWith("**") && line.endsWith("**")) {
        const content = line.replace(/\*\*/g, "")
        return (
          <h4 key={i} className="text-[#00ffdd] font-bold text-sm mt-5 mb-2 flex items-center gap-2">
            <span className="w-1.5 h-4 rounded-full bg-[#00ffdd] inline-block" />
            {content}
          </h4>
        )
      }
      if (/^\d+\.\s\*\*/.test(line)) {
        const content = line.replace(/^\d+\.\s/, "").replace(/\*\*/g, "")
        return (
          <h4 key={i} className="text-[#00ffdd] font-bold text-sm mt-5 mb-2 flex items-center gap-2">
            <span className="w-1.5 h-4 rounded-full bg-[#00ffdd] inline-block" />
            {content}
          </h4>
        )
      }
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return (
          <div key={i} className="flex items-start gap-2 text-[#c8cce0] text-sm py-0.5">
            <span className="text-[#9b6dff] mt-1 flex-shrink-0">•</span>
            <span>{line.replace(/^[-*]\s/, "").replace(/\*\*/g, "")}</span>
          </div>
        )
      }
      if (line.trim() === "") return <div key={i} className="h-1" />
      return (
        <p key={i} className="text-[#c8cce0] text-sm leading-relaxed">
          {line.replace(/\*\*/g, "")}
        </p>
      )
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-[720px] max-h-[90vh] flex flex-col rounded-[20px] bg-[#0f1e4a] border border-white/10 shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-white/10 flex-shrink-0">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#9b6dff]" />
              AI Patient Summary
              <span className="text-xs font-normal text-[#9b6dff] bg-[#9b6dff]/10 px-2 py-0.5 rounded-full">Powered by Gemini</span>
            </h2>
            <p className="text-sm text-[#c8cce0] mt-1">
              Patient: <span className="text-white font-semibold">{appointment.PatientName}</span>
              &nbsp;·&nbsp;ID #{appointment.PatientID}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={generateSummary}
              disabled={loading}
              className="p-2 rounded-lg text-[#c8cce0] hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
              title="Regenerate"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-[#9b6dff]/20 border-t-[#9b6dff] animate-spin" />
                <Sparkles className="w-6 h-6 text-[#9b6dff] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <p className="text-white font-semibold">Analyzing patient history...</p>
              <p className="text-[#c8cce0] text-sm text-center max-w-xs">
                Gemini is reviewing consultations, prescriptions, vitals, and medical history.
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <AlertTriangle className="w-12 h-12 text-red-400" />
              <p className="text-red-400 font-semibold">Failed to generate summary</p>
              <p className="text-[#c8cce0] text-sm text-center max-w-sm">{error}</p>
              {!GEMINI_API_KEY && (
                <p className="text-orange-400 text-xs text-center max-w-sm mt-2">
                  ⚠️ Make sure NEXT_PUBLIC_GEMINI_API_KEY is set in your .env.local file.
                </p>
              )}
              <button
                onClick={generateSummary}
                className="px-4 py-2 rounded-lg text-white text-sm font-medium mt-2"
                style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
              >
                Try Again
              </button>
            </div>
          ) : summary ? (
            <div className="space-y-1">
              {/* Quick stat pills */}
              <div className="flex flex-wrap gap-2 mb-6">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#00ffdd]/10 text-[#00ffdd] border border-[#00ffdd]/20">
                  <User className="w-3 h-3" /> {appointment.PatientName}
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#9b6dff]/10 text-[#9b6dff] border border-[#9b6dff]/20">
                  <Sparkles className="w-3 h-3" /> AI Generated
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#5ab4ff]/10 text-[#5ab4ff] border border-[#5ab4ff]/20">
                  <Activity className="w-3 h-3" /> Live Data
                </div>
              </div>

              {/* Summary content */}
              <div
                className="rounded-[16px] p-6"
                style={{ backgroundColor: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
              >
                {renderSummary(summary)}
              </div>

              <p className="text-xs text-[#c8cce0]/50 text-center pt-4">
                This summary is AI-generated and should be used as a clinical aid only. Always apply professional medical judgment.
              </p>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex justify-end px-8 py-4 border-t border-white/10 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg text-white border border-white/20 hover:bg-white/5 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}