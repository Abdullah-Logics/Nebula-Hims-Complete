export function ECGDecoration() {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-16 overflow-hidden">
      <svg
        viewBox="0 0 1200 100"
        preserveAspectRatio="none"
        className="h-full w-full"
        style={{ opacity: 0.15 }}
      >
        <path
          d="M0,50 L100,50 L120,50 L140,20 L160,80 L180,10 L200,90 L220,50 L240,50 L400,50 L420,50 L440,20 L460,80 L480,10 L500,90 L520,50 L540,50 L700,50 L720,50 L740,20 L760,80 L780,10 L800,90 L820,50 L840,50 L1000,50 L1020,50 L1040,20 L1060,80 L1080,10 L1100,90 L1120,50 L1200,50"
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
