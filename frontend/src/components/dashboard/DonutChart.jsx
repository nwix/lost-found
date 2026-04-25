import React from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'

const DonutChart = ({ segments }) => {
  if (!segments || segments.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400 text-sm">
        Aucune donnée
      </div>
    )
  }

  // Recharts expects data in a specific format
  // segments has { value, color } - we might want to add a name if available, but for now we'll use index or mapped names
  const data = segments.map((s, i) => ({
    name: s.name || ['Acceptés', 'Rejetés', 'En attente'][i] || `Segment ${i}`,
    value: s.value || 0,
    color: s.color
  }))

  const total = data.reduce((sum, item) => sum + item.value, 0)

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-slate-100 shadow-lg rounded-lg">
          <p className="text-sm font-semibold text-slate-900">{payload[0].name}</p>
          <p className="text-sm text-slate-600">
            {payload[0].value} ({total > 0 ? Math.round((payload[0].value / total) * 100) : 0}%)
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="w-full h-[200px] relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      
      {/* Centered Total */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-3xl font-bold text-slate-900">{total}</span>
        <span className="text-xs text-slate-500 font-medium">Total</span>
      </div>
    </div>
  )
}

export default DonutChart
