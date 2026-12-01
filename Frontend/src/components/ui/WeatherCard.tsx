interface WeatherCardProps {
  location: string
  result?: string
  status: 'inProgress' | 'complete' | 'error'
}

export default function WeatherCard({ location, result, status }: WeatherCardProps) {
  if (status === 'inProgress') {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm w-full max-w-sm animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
        <div className="h-8 bg-gray-200 rounded w-3/4" />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 w-full max-w-sm">
        <p className="text-red-600 text-sm">Failed to get weather for {location}</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-sky-100 p-4 shadow-sm w-full max-w-sm">
      <p className="text-xs text-blue-500 font-medium uppercase tracking-wide mb-1">Weather</p>
      <p className="text-lg font-semibold text-blue-900">{location}</p>
      <p className="text-sm text-blue-700 mt-1">{result}</p>
    </div>
  )
}
