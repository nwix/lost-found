import React, { useEffect, useState } from 'react'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { 
  Calendar, 
  MapPin, 
  Plus, 
  Loader2,
  X,
  Trash2,
  Edit2
} from 'lucide-react'

export default function EventsManagement() {
  const { token } = useAuth()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name:'', starts_at:'', ends_at:'', venue:'', active: true })
  const [creating, setCreating] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const fetchEvents = async () => {
    try {
      setLoading(true)
      const res = await fetch('http://localhost:8000/api/events', { 
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Erreur chargement événements')
      const data = await res.json()
      setEvents(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) fetchEvents()
  }, [token])

  const createOrUpdateEvent = async (e) => {
    e.preventDefault()
    setCreating(true)
    try {
      const url = editingId 
        ? `http://localhost:8000/api/events/${editingId}`
        : 'http://localhost:8000/api/events'
      
      const method = editingId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type':'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(form)
      })
      if (!res.ok) throw new Error('Erreur sauvegarde')
      
      await fetchEvents()
      setShowCreate(false)
      setForm({ name:'', starts_at:'', ends_at:'', venue:'', active: true })
      setEditingId(null)
    } catch (e) {
      alert(e.message)
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) return
    try {
      const res = await fetch(`http://localhost:8000/api/events/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Erreur suppression')
      fetchEvents()
    } catch (e) {
      alert(e.message)
    }
  }

  const handleEdit = (event) => {
    setForm({
      name: event.name,
      starts_at: event.starts_at ? event.starts_at.slice(0, 16) : '',
      ends_at: event.ends_at ? event.ends_at.slice(0, 16) : '',
      venue: event.venue || '',
      active: event.active
    })
    setEditingId(event.id)
    setShowCreate(true)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestion des Événements</h1>
          <p className="text-slate-500 mt-1">Configurez les événements et leur statut</p>
        </div>
        <Button onClick={() => { setEditingId(null); setForm({ name:'', starts_at:'', ends_at:'', venue:'', active: true }); setShowCreate(true) }} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvel Événement
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(event => (
            <Card key={event.id} className="group hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-xl ${event.active ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-400'}`}>
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleEdit(event)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(event.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <h3 className="text-lg font-semibold text-slate-900 mb-1">{event.name}</h3>
                <p className="text-sm text-slate-500 mb-2 flex items-center gap-1">
                   <MapPin className="w-3 h-3" /> {event.venue || 'Lieu non spécifié'}
                </p>
                
                <div className="space-y-1 mt-4">
                    {event.starts_at && (
                        <p className="text-xs text-slate-600">Début: {new Date(event.starts_at).toLocaleString()}</p>
                    )}
                    {event.ends_at && (
                        <p className="text-xs text-slate-600">Fin: {new Date(event.ends_at).toLocaleString()}</p>
                    )}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${event.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                      {event.active ? 'Actif' : 'Inactif'}
                  </span>
                  <span>ID: #{event.id}</span>
                </div>
              </div>
            </Card>
          ))}
          {events.length === 0 && (
            <div className="col-span-full py-12 text-center bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">Aucun événement configuré</p>
              <p className="text-sm text-slate-400">Créez votre premier événement pour commencer</p>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-white p-6 relative animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setShowCreate(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-xl font-bold mb-6">{editingId ? 'Modifier' : 'Nouvel'} Événement</h2>
            
            <form onSubmit={createOrUpdateEvent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nom de l'événement</label>
                <Input 
                  placeholder="ex: Match Maroc vs Espagne" 
                  value={form.name} 
                  onChange={e => setForm({...form, name: e.target.value})}
                  required 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Lieu</label>
                <Input 
                  placeholder="ex: Stade de Tanger" 
                  value={form.venue} 
                  onChange={e => setForm({...form, venue: e.target.value})} 
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Date de début</label>
                    <Input 
                      type="datetime-local"
                      value={form.starts_at} 
                      onChange={e => setForm({...form, starts_at: e.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Date de fin</label>
                    <Input 
                      type="datetime-local"
                      value={form.ends_at} 
                      onChange={e => setForm({...form, ends_at: e.target.value})} 
                    />
                  </div>
              </div>

              <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="active"
                    checked={form.active}
                    onChange={e => setForm({...form, active: e.target.checked})}
                    className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  <label htmlFor="active" className="text-sm font-medium text-slate-700">Événement Actif</label>
              </div>

              <div className="flex gap-3 pt-4">
                <Button 
                  type="button" 
                  className="flex-1 bg-slate-100 text-slate-700 hover:bg-slate-200"
                  onClick={() => setShowCreate(false)}
                >
                  Annuler
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1"
                  disabled={creating}
                >
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingId ? 'Mettre à jour' : 'Créer')}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  )
}
