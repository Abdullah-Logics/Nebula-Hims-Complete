"use client"

export function ECGWave() {
  return (
    <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-10 overflow-hidden">
      <svg
        viewBox="0 0 1440 100"
        className="w-full"
        style={{ opacity: 0.15 }}
        preserveAspectRatio="none"
      >
        <path
          d="M0,50 L100,50 L120,50 L130,20 L140,80 L150,10 L160,90 L170,50 L200,50 L300,50 L320,50 L330,20 L340,80 L350,10 L360,90 L370,50 L400,50 L500,50 L520,50 L530,20 L540,80 L550,10 L560,90 L570,50 L600,50 L700,50 L720,50 L730,20 L740,80 L750,10 L760,90 L770,50 L800,50 L900,50 L920,50 L930,20 L940,80 L950,10 L960,90 L970,50 L1000,50 L1100,50 L1120,50 L1130,20 L1140,80 L1150,10 L1160,90 L1170,50 L1200,50 L1300,50 L1320,50 L1330,20 L1340,80 L1350,10 L1360,90 L1370,50 L1440,50"
          fill="none"
          stroke="#00ffdd"
          strokeWidth="2"
        />
      </svg>
    </div>
  )
}
