import React, { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Menu from '../Menu.jsx'
import { AlertTriangle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

export default function AdminLayout() {
  const { token } = useAuth()
  const [overlay, setOverlay] = useState(null)
  const [lastSeen, setLastSeen] = useState(() => new Date(Date.now() - 60000).toISOString())

  useEffect(() => {
    let timer
    let canceled = false
    async function poll() {
      if (!token) return
      try {
        const res = await fetch(`http://localhost:8000/api/admin/notifications?urgent=1&since=${encodeURIComponent(lastSeen)}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (res.ok) {
          const items = await res.json()
          if (!canceled && items.length) {
            const top = items[0]
            setOverlay({
              id: top.id,
              message: top.message || 'ALERTE URGENTE: personne perdue',
              created_at: top.created_at
            })
            setLastSeen(new Date().toISOString())
            setTimeout(() => setOverlay(null), 10000)
          }
        }
      } catch {}
      timer = setTimeout(poll, 3000)
    }
    poll()
    return () => {
      canceled = true
      if (timer) clearTimeout(timer)
    }
  }, [token, lastSeen])

  return (
    <div className="layout layout-admin">     
      <Menu />
      <main className="p-4">
        {overlay && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center">
            <div className="absolute inset-0 bg-red-600/20 backdrop-blur-sm"></div>
            <div className="relative max-w-md w-full mx-4 bg-white rounded-2xl shadow-2xl border-2 border-red-200 p-6 text-center">
              <div className="inline-flex items-center justify-center p-3 bg-red-100 rounded-full mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Alerte Urgente</h3>
              <p className="text-slate-700">{overlay.message}</p>
              <div className="mt-6">
                <button 
                  onClick={() => setOverlay(null)} 
                  className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"
                >
                  Fermer l’alerte
                </button>
              </div>
            </div>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  )
}
