interface WeatherCardProps {
  location: string;
  temperature?: number;
  condition?: string;
  feelsLike?: number;
  humidity?: number;
  windSpeed?: number;
  visibility?: number;
  high?: number;
  low?: number;
  result?: string;
  status: "inProgress" | "complete" | "error";
}

export default function WeatherCard({
  location,
  temperature = 28,
  condition = "Partly Cloudy",
  feelsLike = 30,
  humidity = 65,
  windSpeed = 12,
  visibility = 10,
  high = 31,
  low = 23,
  result,
  status,
}: WeatherCardProps) {
  if (status === "inProgress") {
    return (
      <div className="w-full max-w-md rounded-3xl bg-slate-100 p-6 animate-pulse">
        <div className="h-4 w-32 rounded bg-slate-300 mb-6" />
        <div className="h-16 w-40 rounded bg-slate-300 mb-4" />
        <div className="h-4 w-48 rounded bg-slate-300 mb-8" />
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-slate-300" />
          ))}
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="w-full max-w-md rounded-3xl border border-red-200 bg-red-50 p-6">
        <div className="text-3xl mb-3">⚠️</div>
        <h3 className="font-semibold text-red-700">Weather unavailable</h3>
        <p className="mt-1 text-sm text-red-500">
          Failed to get weather for {location}.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 p-6 text-white shadow-2xl">
      {/* Background decoration */}
      <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -bottom-20 -left-10 h-52 w-52 rounded-full bg-cyan-300/10 blur-2xl" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[3px] text-blue-100">
              Current Weather
            </p>
            <h2 className="mt-2 text-xl font-bold">{location}</h2>
          </div>

          <div className="rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-md">
            <span className="text-3xl">🌤️</span>
          </div>
        </div>

        {/* Temperature */}
        <div className="mt-8 flex items-center justify-between">
          <div>
            <div className="flex items-start">
              <span className="text-7xl font-extralight tracking-tight">
                {temperature}
              </span>
              <span className="mt-2 text-3xl font-light">°C</span>
            </div>

            <p className="mt-2 text-lg font-medium text-blue-100">
              {condition}
            </p>

            <p className="mt-1 text-sm text-blue-200">
              Feels like {feelsLike}°C
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-blue-200">Today's forecast</p>
            <p className="mt-2 text-sm font-semibold">
              ↑ {high}° <span className="mx-2 text-blue-300">↓</span> {low}°
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="my-7 h-px bg-white/20" />

        {/* Weather Details */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-md">
            <div className="text-xl">💧</div>
            <p className="mt-3 text-xs text-blue-200">Humidity</p>
            <p className="mt-1 text-lg font-semibold">{humidity}%</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-md">
            <div className="text-xl">💨</div>
            <p className="mt-3 text-xs text-blue-200">Wind Speed</p>
            <p className="mt-1 text-lg font-semibold">
              {windSpeed} <span className="text-xs">km/h</span>
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-md">
            <div className="text-xl">👁️</div>
            <p className="mt-3 text-xs text-blue-200">Visibility</p>
            <p className="mt-1 text-lg font-semibold">
              {visibility} <span className="text-xs">km</span>
            </p>
          </div>
        </div>

        {/* Footer */}
        {result && (
          <p className="mt-5 text-xs leading-relaxed text-blue-100">{result}</p>
        )}

        <div className="mt-5 flex items-center justify-between text-xs text-blue-200">
          <span>Live weather information</span>
          <span>Weather Report</span>
        </div>
      </div>
    </div>
  );
}
