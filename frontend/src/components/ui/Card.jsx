import React from 'react'

export default function Card({ className = '', children }) {
  return (
    <div className={'rounded-xl bg-white shadow-soft border border-slate-200 ' + className}>
      {children}
    </div>
  )
}
