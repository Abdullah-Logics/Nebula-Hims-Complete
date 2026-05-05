"use client";

import {
  Bed,
  Stethoscope,
  Calendar,
  User,
  Building,
  Pencil,
  Flag,
} from "lucide-react";

// 1. Define the exact shape of your database row
export interface Patient {
  PatientID: number;
  PatientName: string;
  DOB?: string;
  Gender?: string;
  ContactNo?: string;
  CNIC?: string;
  AdmissionStatus?: string;
  AssignedDoctor?: string;
  AssignedBed?: string;
  Department?: string;
}

// 2. Accept the patient data as a prop
export function PatientProfileCard({ patient }: { patient: Patient | null }) {
  if (!patient) return null; // Fallback if data is still loading

  // Helper to calculate age from DOB
  const calcAge = (dob?: string) => {
    if (!dob) return "N/A";
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25)).toString();
  };

  // Generate initials (e.g., "John Doe" -> "JD")
  const initials = patient.PatientName
    ? patient.PatientName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : "??";

  const status = patient.AdmissionStatus || "None";
  const isAdmitted = status === "Admitted";

  return (
    <div
      className="mx-8 rounded-[20px] p-8"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.10)",
        backdropFilter: "blur(10px)",
      }}
    >
      <div className="flex items-start justify-between">
        {/* Left Section - Avatar & Basic Info */}
        <div className="flex flex-col items-center">
          <div
            className="w-[90px] h-[90px] rounded-full flex items-center justify-center text-white font-bold text-3xl"
            style={{
              background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
            }}
          >
            {initials}
          </div>
          <h1 className="text-white font-bold text-[28px] mt-4">{patient.PatientName}</h1>
          <p className="text-[#00ffdd] text-sm mt-1">Patient ID: P-{patient.PatientID}</p>
          <div
            className="mt-3 px-4 py-1.5 rounded-full text-sm font-medium"
            style={{
              backgroundColor: isAdmitted ? "rgba(0, 230, 118, 0.15)" : "rgba(255, 255, 255, 0.08)",
              color: isAdmitted ? "#00e676" : "#9ca3af",
              border: isAdmitted ? "1px solid rgba(0, 230, 118, 0.4)" : "1px solid rgba(255, 255, 255, 0.2)",
            }}
          >
            {status}
          </div>
        </div>

        {/* Center Section - Info Pills */}
        <div className="flex-1 px-12 flex flex-col">
          <div className="flex items-center gap-4">
            <InfoPill icon={<Bed className="w-4 h-4 text-[#00ffdd]" />} text={patient.AssignedBed || "No Bed"} />
            <InfoPill
              icon={<Stethoscope className="w-4 h-4 text-[#b388ff]" />}
              text={patient.AssignedDoctor || "Unassigned"}
            />
            <InfoPill
              icon={<Calendar className="w-4 h-4 text-[#5ab4ff]" />}
              text={`Age: ${calcAge(patient.DOB)}`}
            />
          </div>

          {/* Divider */}
          <div
            className="w-full h-px my-6"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
          />

          {/* Additional Info */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-[#00ffdd]" />
              <span className="text-white">{patient.Gender || "Not Specified"}</span>
            </div>
            <div className="flex items-center gap-3">
              <Building className="w-4 h-4 text-[#b388ff]" />
              <span className="text-white">{patient.Department || "General"}</span>
            </div>
          </div>
        </div>

        {/* Right Section - Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            className="flex items-center gap-2 px-6 py-3 rounded-[10px] text-white font-semibold transition-all hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
              boxShadow: "0 4px 20px rgba(155, 109, 255, 0.3)",
            }}
          >
            <Pencil className="w-4 h-4" />
            Edit Patient Info
          </button>
          {!isAdmitted && (
            <button
              className="flex items-center gap-2 px-6 py-3 rounded-[10px] font-semibold transition-all hover:bg-orange-500/10"
              style={{
                backgroundColor: "transparent",
                border: "1px solid #fb8c00",
                color: "#fb8c00",
              }}
            >
              <Flag className="w-4 h-4" />
              Flag for Admission
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoPill({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div
      className="flex items-center gap-2 px-4 py-2.5 rounded-lg"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.08)",
        border: "1px solid rgba(255, 255, 255, 0.10)",
      }}
    >
      {icon}
      <span className="text-white text-sm">{text}</span>
    </div>
  );
}