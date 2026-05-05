"use client"

export function ECGWave() {
  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox="0 0 1200 100"
        className="w-full h-16"
        preserveAspectRatio="none"
        style={{ opacity: 0.15 }}
      >
        <path
          d="M0,50 L100,50 L120,50 L140,45 L160,55 L180,50 L200,50 L220,50 L240,20 L260,80 L280,10 L300,90 L320,50 L340,50 L400,50 L420,50 L440,45 L460,55 L480,50 L500,50 L520,50 L540,20 L560,80 L580,10 L600,90 L620,50 L640,50 L700,50 L720,50 L740,45 L760,55 L780,50 L800,50 L820,50 L840,20 L860,80 L880,10 L900,90 L920,50 L940,50 L1000,50 L1020,50 L1040,45 L1060,55 L1080,50 L1100,50 L1120,50 L1140,20 L1160,80 L1180,10 L1200,90"
          fill="none"
          stroke="#00ffdd"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
