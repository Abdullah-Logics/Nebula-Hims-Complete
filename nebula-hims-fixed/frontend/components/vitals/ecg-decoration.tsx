"use client"

export function ECGDecoration() {
  return (
    <div className="absolute bottom-0 left-0 right-0 pointer-events-none overflow-hidden">
      <svg
        viewBox="0 0 1200 60"
        className="w-full h-12"
        preserveAspectRatio="none"
        style={{ opacity: 0.15 }}
      >
        <path
          d="M0 30 L100 30 L120 30 L130 10 L140 50 L150 30 L170 30 L200 30 L300 30 L320 30 L330 10 L340 50 L350 30 L370 30 L400 30 L500 30 L520 30 L530 10 L540 50 L550 30 L570 30 L600 30 L700 30 L720 30 L730 10 L740 50 L750 30 L770 30 L800 30 L900 30 L920 30 L930 10 L940 50 L950 30 L970 30 L1000 30 L1100 30 L1120 30 L1130 10 L1140 50 L1150 30 L1170 30 L1200 30"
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
