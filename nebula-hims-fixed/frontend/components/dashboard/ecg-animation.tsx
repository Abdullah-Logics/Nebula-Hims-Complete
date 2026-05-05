"use client"

export function ECGAnimation() {
  // ECG path: flat start, sharp up, sharp down below midline, back to midline, flat end
  const midY = 40
  const pathD = `
    M 0 ${midY}
    L 78 ${midY}
    L 90 ${midY - 30}
    L 100 ${midY + 45}
    L 110 ${midY}
    L 260 ${midY}
  `

  return (
    <svg
      className="absolute left-0 w-full pointer-events-none"
      style={{ bottom: "15%", height: "80px" }}
      viewBox="0 0 260 80"
      preserveAspectRatio="none"
    >
      <style>
        {`
          @keyframes ecg-draw {
            0% {
              stroke-dashoffset: 1500;
            }
            100% {
              stroke-dashoffset: 0;
            }
          }
          .ecg-path {
            stroke-dasharray: 1500;
            stroke-dashoffset: 1500;
            animation: ecg-draw 4s linear infinite;
          }
        `}
      </style>
      <path
        className="ecg-path"
        d={pathD}
        stroke="#00ffdd"
        strokeWidth="2"
        fill="none"
        opacity="0.5"
      />
    </svg>
  )
}
