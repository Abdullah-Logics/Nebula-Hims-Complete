"use client"

export function ECGDecoration() {
  return (
    <div className="w-full h-16 overflow-hidden" style={{ opacity: 0.15 }}>
      <svg
        viewBox="0 0 1200 60"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <path
          d="M0,30 L50,30 L70,30 L80,10 L90,50 L100,10 L110,50 L120,30 L150,30 
             L200,30 L220,30 L230,10 L240,50 L250,10 L260,50 L270,30 L300,30
             L350,30 L370,30 L380,10 L390,50 L400,10 L410,50 L420,30 L450,30
             L500,30 L520,30 L530,10 L540,50 L550,10 L560,50 L570,30 L600,30
             L650,30 L670,30 L680,10 L690,50 L700,10 L710,50 L720,30 L750,30
             L800,30 L820,30 L830,10 L840,50 L850,10 L860,50 L870,30 L900,30
             L950,30 L970,30 L980,10 L990,50 L1000,10 L1010,50 L1020,30 L1050,30
             L1100,30 L1120,30 L1130,10 L1140,50 L1150,10 L1160,50 L1170,30 L1200,30"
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
