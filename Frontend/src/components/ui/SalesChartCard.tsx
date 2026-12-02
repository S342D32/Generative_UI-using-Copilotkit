interface SalesChartData {
  labels: string[]
  values: number[]
}

interface SalesChartCardProps {
  period: string
  data?: SalesChartData
  status: 'inProgress' | 'complete' | 'error'
}

export default function SalesChartCard({
  period,
  data,
  status,
}: SalesChartCardProps) {
  if (status === 'inProgress') {
    return (
      <div className="w-full max-w-lg animate-pulse rounded-2xl border border-slate-200 bg-slate-100 p-5">
        <div className="mb-6 h-5 w-36 rounded bg-slate-300" />
        <div className="h-48 rounded-xl bg-slate-200" />
      </div>
    )
  }

  if (status === 'error' || !data) {
    return (
      <div className="w-full max-w-lg rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
        Failed to load sales chart data.
      </div>
    )
  }

  const width = 520
  const height = 260
  const padding = 36
  const chartWidth = width - padding * 2
  const chartHeight = height - padding * 2
  const maximum = Math.max(...data.values, 1)
  const step = data.values.length > 1 ? chartWidth / (data.values.length - 1) : chartWidth
  const points = data.values.map((value, index) => {
    const x = padding + index * step
    const y = padding + chartHeight - (value / maximum) * chartHeight
    return { x, y, value }
  })
  const line = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ')
  const area = `${line} L ${points.at(-1)?.x ?? padding} ${padding + chartHeight} L ${padding} ${padding + chartHeight} Z`

  return (
    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
          Sales Overview
        </p>
        <h3 className="mt-1 text-xl font-bold text-slate-900">
          {period} sales
        </h3>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Sales chart for ${period}`}
        className="h-auto w-full"
      >
        <defs>
          <linearGradient id="sales-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map(ratio => {
          const y = padding + chartHeight - chartHeight * ratio
          return (
            <line
              key={ratio}
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          )
        })}

        <path d={area} fill="url(#sales-area)" />
        <path
          d={line}
          fill="none"
          stroke="#4f46e5"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point, index) => (
          <g key={data.labels[index]}>
            <circle cx={point.x} cy={point.y} r="5" fill="#ffffff" stroke="#4f46e5" strokeWidth="3" />
            <text
              x={point.x}
              y={height - 10}
              textAnchor="middle"
              fontSize="12"
              fill="#64748b"
            >
              {data.labels[index]}
            </text>
            <text
              x={point.x}
              y={point.y - 12}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#334155"
            >
              {point.value}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}
