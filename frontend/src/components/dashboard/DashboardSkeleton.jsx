import React from 'react'
import Card from '../ui/Card'

export default function DashboardSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-48 bg-slate-200 rounded"></div>
          <div className="h-4 w-32 bg-slate-200 rounded"></div>
        </div>
        <div className="flex gap-3">
          <div className="h-10 w-32 bg-slate-200 rounded-lg"></div>
          <div className="h-10 w-32 bg-slate-200 rounded-lg"></div>
          <div className="h-10 w-32 bg-slate-200 rounded-lg"></div>
        </div>
      </div>

      {/* Stats Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-6 flex items-start justify-between">
            <div className="space-y-3">
              <div className="h-4 w-24 bg-slate-200 rounded"></div>
              <div className="h-8 w-16 bg-slate-200 rounded"></div>
            </div>
            <div className="h-12 w-12 bg-slate-200 rounded-xl"></div>
          </Card>
        ))}
      </div>

      {/* Analytics Skeleton */}
      <Card className="p-6">
        <div className="h-6 w-48 bg-slate-200 rounded mb-6"></div>
        <div className="grid lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-32 bg-slate-200 rounded"></div>
              <div className="h-8 w-16 bg-slate-200 rounded"></div>
              <div className="h-3 w-24 bg-slate-200 rounded"></div>
            </div>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="h-48 bg-slate-200 rounded-lg"></div>
          <div className="h-48 bg-slate-200 rounded-lg"></div>
        </div>
      </Card>

      {/* Bottom Grid Skeleton */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="h-64 bg-slate-100"></Card>
        <Card className="h-64 bg-slate-100"></Card>
      </div>
    </div>
  )
}
