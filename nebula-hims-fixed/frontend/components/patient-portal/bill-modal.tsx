"use client"

import { useEffect, useState } from "react"
import { X, Download } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import api from "@/lib/api"

interface BillModalProps {
  isOpen: boolean
  onClose: () => void
}

interface BillDetail {
  Service?: string
  Description?: string
  Amount?: number
  Charge?: number
}

interface BillSummary {
  TotalBill?: number
  TotalAmount?: number
}

export function BillModal({ isOpen, onClose }: BillModalProps) {
  const { user } = useAuth()
  const [detail, setDetail] = useState<BillDetail[]>([])
  const [summary, setSummary] = useState<BillSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const patientId = user?.PatientID as number | undefined
    if (!isOpen || !patientId) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(false)
    api.queries
      .getPatientBill(patientId)
      .then((data) => {
        const d = data as { detail?: BillDetail[]; summary?: BillSummary[] }
        setDetail(d?.detail || [])
        setSummary(d?.summary?.[0] || null)
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [isOpen, user])

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (isOpen) {
      document.addEventListener("keydown", handleEsc)
      document.body.style.overflow = "hidden"
    }
    return () => {
      document.removeEventListener("keydown", handleEsc)
      document.body.style.overflow = ""
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const total = summary?.TotalBill ?? summary?.TotalAmount ?? detail.reduce((s, i) => s + (i.Amount ?? i.Charge ?? 0), 0)

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[560px] p-8 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        <h2 className="text-2xl font-bold text-[#0f1e4a] mb-2">My Bill</h2>
        <p className="text-gray-500 text-sm mb-6">Detailed breakdown of charges</p>

        {loading ? (
          <p className="text-center text-gray-400 py-8">Loading bill…</p>
        ) : error ? (
          <p className="text-center text-red-400 py-8">Unable to load bill. Please try again later.</p>
        ) : detail.length === 0 ? (
          <p className="text-center text-gray-400 py-8">No billing records found.</p>
        ) : (
          <>
            <div className="space-y-3 mb-6">
              {detail.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 rounded-xl bg-gray-50"
                >
                  <span className="text-sm text-gray-700">{item.Service || item.Description || `Item ${i + 1}`}</span>
                  <span className="text-sm font-semibold text-[#0f1e4a]">
                    Rs. {(item.Amount ?? item.Charge ?? 0).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            {/* Total */}
            <div
              className="flex items-center justify-between p-5 rounded-xl mb-6"
              style={{ background: "linear-gradient(135deg, #0f1e4a, #2d1b69)" }}
            >
              <span className="text-white font-semibold">Total Amount</span>
              <span className="text-white font-bold text-xl">Rs. {total.toLocaleString()}</span>
            </div>
          </>
        )}

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-lg border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
          <button
            className="flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium transition-all hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #9b6dff 0%, #7c4dff 100%)" }}
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>
    </div>
  )
}
