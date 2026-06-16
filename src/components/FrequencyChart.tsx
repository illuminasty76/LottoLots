import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { NumberStat } from '../types'

interface FrequencyChartProps {
  data: NumberStat[]
  hotNumbers: Set<number>
  coldNumbers: Set<number>
}

export function FrequencyChart({ data, hotNumbers, coldNumbers }: FrequencyChartProps) {
  const chartData = data.map((s) => ({
    number: s.number,
    count: s.count,
    type: hotNumbers.has(s.number) ? 'hot' : coldNumbers.has(s.number) ? 'cold' : 'normal',
  }))

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2d3a4f" vertical={false} />
          <XAxis
            dataKey="number"
            tick={{ fill: '#8b9cb3', fontSize: 10 }}
            interval={4}
            axisLine={{ stroke: '#2d3a4f' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#8b9cb3', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: '#1a2332',
              border: '1px solid #2d3a4f',
              borderRadius: '8px',
              fontSize: '13px',
            }}
            formatter={(value: number) => [`${value} times`, 'Drawn']}
            labelFormatter={(label) => `Number ${label}`}
          />
          <Bar dataKey="count" radius={[3, 3, 0, 0]}>
            {chartData.map((entry) => (
              <Cell
                key={entry.number}
                fill={
                  entry.type === 'hot'
                    ? '#ff6b4a'
                    : entry.type === 'cold'
                      ? '#4dabf7'
                      : '#3d4f6a'
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
