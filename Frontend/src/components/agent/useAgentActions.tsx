import { useCopilotAction } from '@copilotkit/react-core'
import WeatherCard from '../ui/WeatherCard'
import SalesChartCard from '../ui/SalesChartCard'

// This hook registers all agent tool → UI mappings
// Add one useCopilotAction per tool defined in backend/agent/tools.py
// The "name" must exactly match the Python function name

export function useAgentActions() {
  useCopilotAction({
    name: 'get_sales_chart',
    render: ({ args, result, status }) => (
      <SalesChartCard
        period={typeof args.period === 'string' ? args.period : 'year'}
        data={result as
          | { labels: string[]; values: number[] }
          | undefined}
        status={
          status === 'executing'
            ? 'inProgress'
            : status === 'complete'
              ? 'complete'
              : 'error'
        }
      />
    ),
  })

  useCopilotAction({
    name: 'get_weather',
    render: ({ args, result, status }) => (
      <WeatherCard
        location={args.location as string}
        result={result as string | undefined}
        status={status === 'executing' ? 'inProgress' : status === 'complete' ? 'complete' : 'error'}
      />
    ),
  })
}
