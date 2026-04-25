import React, { useEffect, useState } from 'react'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { Search, QrCode, UserX, Clock, CheckCircle2, AlertCircle, Calendar, MapPin, Tag, ArrowRight, Loader2 } from 'lucide-react'

export default function MyDeclarations() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, lost, found, person
  const { token } = useAuth()

  useEffect(() => {
    if (!token) return
    let canceled = false
    
    const load = async () => {
      try {
        const r = await fetch('http://localhost:8000/api/my-declarations', { headers: { 'Authorization': `Bearer ${token}` }})
        const j = await r.json()
        if (!canceled) {
          setItems(Array.isArray(j) ? j : [])
          setLoading(false)
        }
      } catch {
        if (!canceled) setLoading(false)
      }
    }
    
    load()
    const id = setInterval(load, 10000)
    return () => { canceled = true; clearInterval(id) }
  }, [token])

  const getStatusColor = (status) => {
    switch(status) {
      case 'resolved': return 'bg-green-100 text-green-700 border-green-200'
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'rejected': return 'bg-red-100 text-red-700 border-red-200'
      default: return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  const getStatusLabel = (status) => {
    switch(status) {
      case 'resolved': return 'Résolu'
      case 'pending': return 'En cours'
      case 'rejected': return 'Rejeté'
      default: return status
    }
  }

  const getTypeIcon = (type, personType) => {
    if (type === 'person') return <UserX className="w-5 h-5 text-red-500" />
    // We assume backend returns 'object' for both lost and found, need to distinguish if possible or use generic
    // Actually the backend response should probably include 'kind' (lost/found) inside metadata or similar.
    // For now let's use a generic Search icon or specific if available in data.
    return <Search className="w-5 h-5 text-brand" />
  }

  const filteredItems = items.filter(i => {
    if (filter === 'all') return true
    // This filtering logic depends on how backend returns data structure. 
    // Assuming 'type' is 'object' or 'person'. Distinguishing lost/found might need extra check on metadata or a 'kind' field.
    if (filter === 'person') return i.type === 'person'
    // Temporary: simplistic filter until backend exposes precise 'kind'
    return true 
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 min-h-screen bg-slate-50/50">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes déclarations</h1>
          <p className="text-slate-600 mt-1">Suivez l'état de vos signalements en temps réel</p>
        </div>
        
        {/* Simple Filter Tabs */}
        <div className="flex p-1 bg-white rounded-lg border border-slate-200 shadow-sm">
          <button 
            onClick={() => setFilter('all')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === 'all' ? 'bg-brand/10 text-brand' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Tout
          </button>
          <button 
            onClick={() => setFilter('person')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === 'person' ? 'bg-brand/10 text-brand' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Personnes
          </button>
          {/* Add more filters if backend supports kind distinction */}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 mb-4">
            <Search className="h-6 w-6 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900">Aucune déclaration</h3>
          <p className="mt-1 text-slate-500 max-w-sm mx-auto">Vous n'avez pas encore signalé d'objet ou de personne.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="outline" onClick={() => window.location.href='/user/lost-object'}>J'ai perdu un objet</Button>
            <Button onClick={() => window.location.href='/user/found-object'}>J'ai trouvé un objet</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map(item => (
            <Card key={item.id} className="group overflow-hidden border-0 shadow-sm hover:shadow-md transition-all duration-200 bg-white">
              <div className="p-6 flex flex-col sm:flex-row gap-6">
                {/* Status & Icon Column */}
                <div className="flex sm:flex-col items-center sm:items-start gap-4 sm:w-32 flex-shrink-0">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.type === 'person' ? 'bg-red-50' : 'bg-brand/5'}`}>
                    {getTypeIcon(item.type)}
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                    {getStatusLabel(item.status)}
                  </span>
                </div>

                {/* Content Column */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Dossier #{item.id}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-slate-900 mb-2 truncate">
                    {item.category || item.description || 'Déclaration sans titre'}
                  </h3>
                  
                  <p className="text-slate-600 text-sm line-clamp-2 mb-4">
                    {item.description || "Aucune description fournie."}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                    {item.zone_id && (
                      <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                        <MapPin className="w-3.5 h-3.5" />
                        Zone {item.zone_id}
                      </div>
                    )}
                    {item.top_match_score > 0 && (
                      <div className="flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md border border-indigo-100">
                        <Tag className="w-3.5 h-3.5" />
                        Match: {Math.round(item.top_match_score * 100)}%
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Column */}
                <div className="flex items-center justify-end sm:border-l sm:border-slate-100 sm:pl-6">
                  <Button variant="ghost" size="sm" className="text-slate-400 group-hover:text-brand transition-colors">
                    Détails <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
