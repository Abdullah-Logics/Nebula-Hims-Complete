"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import api from "@/lib/api";

import { FloatingParticles } from "@/components/floating-particles";
import { NebulaNavbar } from "@/components/nebula-navbar";
import { NebulaBreadcrumb } from "@/components/nebula-breadcrumb";
import { PatientProfileCard, Patient } from "@/components/patient-profile-card";
import { PatientTabs } from "@/components/patient-tabs";
import { ECGDecoration } from "@/components/ecg-decoration";

function PatientDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id"); // Grabs the ID from the URL (?id=123)
  
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    
    // Fetch the patient data
    // Since we know api.patients.getAll() exists, we use it and find the specific patient.
    // (If you add a getById method to your api.ts later, you can swap this out for better performance!)
    api.patients.getAll()
      .then((data: any) => {
        const foundPatient = data.find((p: any) => p.PatientID.toString() === id);
        setPatient(foundPatient || null);
      })
      .catch((err) => console.error("Failed to fetch patient details:", err))
      .finally(() => setLoading(false));
  }, [id]);

  // Show a loading spinner while fetching the database
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#0f1e4a" }}>
         <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00ffdd] border-t-transparent"></div>
      </div>
    );
  }

  // Show an error if the user types a random ID in the URL that doesn't exist
  if (!patient) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-white relative z-10" style={{ backgroundColor: "#0f1e4a" }}>
        <NebulaNavbar />
        <div className="flex-1 flex flex-col items-center justify-center mt-[-100px]">
          <h1 className="text-3xl font-bold mb-4">Patient Not Found</h1>
          <p className="text-[#c8cce0]">We couldn't locate a patient with ID: {id}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen w-full relative overflow-x-hidden"
      style={{ backgroundColor: "#0f1e4a" }}
    >
      {/* Floating Particles Background */}
      <FloatingParticles />

      {/* Main Content */}
      <div className="relative z-10 pb-20">
        {/* Navbar */}
        <NebulaNavbar />

        {/* Breadcrumb */}
        <div className="px-8 mt-6">
          <NebulaBreadcrumb />
        </div>

        <div className="mt-6">
          {/* We pass the fetched patient data into your dynamic components! */}
          <PatientProfileCard patient={patient} />
          <PatientTabs patient={patient} />
        </div>

        {/* ECG Decoration */}
        <ECGDecoration />
      </div>
    </div>
  );
}

// Next.js requires useSearchParams to be wrapped in a Suspense boundary
export default function PatientDetailPage() {
  return (
    <Suspense fallback={<div className="bg-[#0f1e4a] min-h-screen" />}>
      <PatientDetailContent />
    </Suspense>
  );
}