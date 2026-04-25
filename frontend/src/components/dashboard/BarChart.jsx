import React from 'react'
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const BarChart = ({ data = [], color = "#6366f1", layout = "vertical" }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400 text-sm">
        Aucune donnée disponible
      </div>
    )
  }

  // Ensure data has name and value
  // Expected input: [{ name: 'Category A', value: 10, ... }]

  return (
    <div className="w-full h-[250px]">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          layout={layout}
          data={data}
          margin={{ top: 0, right: 30, left: 20, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={layout === 'vertical'} vertical={layout === 'horizontal'} stroke="#e2e8f0" />
          
          {layout === 'vertical' ? (
            <>
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={100}
                tick={{ fill: '#475569', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
            </>
          ) : (
             <>
              <XAxis 
                dataKey="name" 
                tick={{ fill: '#475569', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis type="number" hide />
            </>
          )}

          <Tooltip 
            cursor={{ fill: '#f1f5f9' }}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || color} />
            ))}
          </Bar>
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default BarChart
