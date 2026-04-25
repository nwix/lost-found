import React from 'react'

const StatusBadge = ({ status }) => {
  const styles = {
    pending: 'bg-amber-100 text-amber-700',
    validated: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    resolved: 'bg-blue-100 text-blue-700',
    active: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-orange-100 text-orange-700'
  }
  const labels = {
    pending: 'En attente',
    validated: 'Validé',
    rejected: 'Rejeté',
    resolved: 'Résolu',
    active: 'Actif',
    warning: 'Attention'
  }
  
  const s = status?.toLowerCase() || 'pending'
  
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[s] || 'bg-slate-100 text-slate-700'}`}>
      {labels[s] || status}
    </span>
  )
}

export default StatusBadge
