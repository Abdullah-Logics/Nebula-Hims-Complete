"use client"

export function EcgDecoration() {
  return (
    <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-16 overflow-hidden">
      <svg
        viewBox="0 0 1200 50"
        className="h-full w-full"
        preserveAspectRatio="none"
        style={{ opacity: 0.15 }}
      >
        <path
          d="M0,25 L50,25 L60,25 L70,10 L80,40 L90,5 L100,45 L110,25 L120,25 L200,25 L210,25 L220,10 L230,40 L240,5 L250,45 L260,25 L270,25 L350,25 L360,25 L370,10 L380,40 L390,5 L400,45 L410,25 L420,25 L500,25 L510,25 L520,10 L530,40 L540,5 L550,45 L560,25 L570,25 L650,25 L660,25 L670,10 L680,40 L690,5 L700,45 L710,25 L720,25 L800,25 L810,25 L820,10 L830,40 L840,5 L850,45 L860,25 L870,25 L950,25 L960,25 L970,10 L980,40 L990,5 L1000,45 L1010,25 L1020,25 L1100,25 L1110,25 L1120,10 L1130,40 L1140,5 L1150,45 L1160,25 L1200,25"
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
