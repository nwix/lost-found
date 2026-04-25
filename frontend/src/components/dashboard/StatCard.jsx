import React from 'react'
import Card from '../ui/Card.jsx'
import { TrendingUp } from 'lucide-react'

const StatCard = ({ title, value, icon: Icon, colorClass, trend }) => (
  <Card className="p-6 flex items-start justify-between hover:shadow-lg transition-shadow">
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
      {trend !== undefined && trend !== null && (
        <p className={`text-xs mt-2 font-medium flex items-center ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          <TrendingUp className={`w-3 h-3 mr-1 ${trend < 0 ? 'rotate-180' : ''}`} />
          {trend > 0 ? '+' : ''}{trend}% cette semaine
        </p>
      )}
    </div>
    <div className={`p-3 rounded-xl ${colorClass} bg-opacity-10`}>
      <Icon className={`w-6 h-6 ${colorClass.replace('bg-', 'text-')}`} />
    </div>
  </Card>
)

export default StatCard
