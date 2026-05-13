"use client"

import { useState, useEffect } from "react"
import { X, UserPlus, AlertTriangle } from "lucide-react"
import api from "@/lib/api"

interface AdmitModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function AdmitModal({ isOpen, onClose, onSuccess }: AdmitModalProps) {
  const [patientId, setPatientId] = useState("")
  const [bedId, setBedId] = useState("")
  
  const [pendingPatients, setPendingPatients] = useState<any[]>([])
  const [availableBeds, setAvailableBeds] = useState<any[]>([])
  
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch pending patients and available beds when modal opens
  useEffect(() => {
    if (isOpen) {
      setIsLoading(true)
      Promise.all([
        api.admissions.getPending().catch(() => []),
        api.beds.getAll().catch(() => [])
      ]).then(([patients, beds]) => {
        setPendingPatients(patients as any[])
        
        // Filter beds strictly for 'available' status
        const emptyBeds = (beds as any[]).filter(b => 
          b.Status?.toLowerCase() === 'available' || 
          b.status?.toLowerCase() === 'available'
        )
        setAvailableBeds(emptyBeds)
      }).finally(() => {
        setIsLoading(false)
      })
    } else {
      // Reset form when modal closes
      setPatientId("")
      setBedId("")
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = async () => {
    if (!patientId || !bedId) return
    setIsSubmitting(true)
    
    try {
      // ✅ Forces numeric IDs to match SQL Server expectations perfectly
      await api.admissions.admit({
        patientId: parseInt(patientId),
        bedId: parseInt(bedId)
      })
      
      onSuccess() // Refreshes the table behind it
      onClose()
    } catch (err: any) {
      alert("Failed to admit patient: " + (err.message || "Check terminal"))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center" 
      style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
    >
      <div 
        className="w-[500px] max-w-[90vw] rounded-[20px] p-9" 
        style={{ 
          backgroundColor: "#0f1e4a", 
          border: "1px solid rgba(255, 255, 255, 0.15)", 
          backdropFilter: "blur(20px)", 
          boxShadow: "0 0 40px rgba(0, 255, 221, 0.15)" 
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#00ffdd]" />
            Admit New Patient
          </h2>
          <button 
            onClick={onClose} 
            className="text-[#c8cce0] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5">
          
          {/* 1. Patient Selection Dropdown */}
          <div>
            <label className="block text-sm text-[#c8cce0] mb-2">Select Patient</label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              disabled={isLoading || isSubmitting}
              className="w-full h-12 px-4 rounded-[10px] text-white text-sm outline-none transition-all disabled:opacity-50"
              style={{ 
                backgroundColor: "rgba(255, 255, 255, 0.08)", 
                border: "1px solid rgba(255, 255, 255, 0.15)" 
              }}
            >
              <option value="" disabled className="text-black">
                {isLoading ? "Loading patients..." : "Select a patient to admit..."}
              </option>
              {pendingPatients.map((p, index) => (
                <option 
                  key={`pat-${p.PatientID}-${index}`} 
                  value={p.PatientID} 
                  className="bg-[#162040] text-white"
                >
                  {p.PatientName} {p.DoctorName ? `(Ref: Dr. ${p.DoctorName})` : ""}
                </option>
              ))}
            </select>
            
            {/* Warning if no pending patients */}
            {!isLoading && pendingPatients.length === 0 && (
              <p className="mt-2 text-xs text-[#ffab40] flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3" /> 
                No patients currently flagged for admission.
              </p>
            )}
          </div>

          {/* 2. Bed Selection Dropdown */}
          <div>
            <label className="block text-sm text-[#c8cce0] mb-2">Assign Bed</label>
            <select
              value={bedId}
              onChange={(e) => setBedId(e.target.value)}
              disabled={isLoading || isSubmitting}
              className="w-full h-12 px-4 rounded-[10px] text-white text-sm outline-none transition-all disabled:opacity-50"
              style={{ 
                backgroundColor: "rgba(255, 255, 255, 0.08)", 
                border: "1px solid rgba(255, 255, 255, 0.15)" 
              }}
            >
              <option value="" disabled className="text-black">
                {isLoading ? "Loading beds..." : "Select an available bed..."}
              </option>
              {availableBeds.map((b, index) => (
                <option 
                  key={`bed-${b.BedID}-${index}`} 
                  value={b.BedID} 
                  className="bg-[#162040] text-white"
                >
                  Bed #{b.BedNumber || b.BedID} — {b.WardName || b.ward || "General"}
                </option>
              ))}
            </select>
            
            {/* Warning if no available beds */}
            {!isLoading && availableBeds.length === 0 && (
              <p className="mt-2 text-xs text-[#ffab40] flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3" /> 
                No available beds. Please free up a bed first.
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 py-3 rounded-[10px] border border-white/20 text-white font-medium hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!patientId || !bedId || isSubmitting}
              className="flex-1 py-3 rounded-[10px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-50"
              style={{ 
                background: "linear-gradient(135deg, #9b6dff, #00ffdd)", 
                boxShadow: "0 0 20px rgba(155, 109, 255, 0.3)" 
              }}
            >
              {isSubmitting ? "Admitting..." : "Admit Patient"}
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}