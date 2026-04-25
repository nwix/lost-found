import React, { useEffect, useState } from 'react'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Select from '../components/ui/Select.jsx'
import Textarea from '../components/ui/Textarea.jsx'
import Button from '../components/ui/Button.jsx'
import { UserCheck, Users, Calendar, MapPin, Shirt, CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function DeclareFoundPerson() {
  const [form, setForm] = useState({ person_type: 'enfant', age_estimate: '', clothing: '', event_id: '', zone_id: '', found_at: '', description: '' })
  const [status, setStatus] = useState('idle')
  const [msg, setMsg] = useState('')
  const { token } = useAuth()
  const [events, setEvents] = useState([])
  const [zones, setZones] = useState([])

  useEffect(() => {
    async function loadEvents() {
      try {
        const res = await fetch('http://localhost:8000/api/events')
        if (res.ok) {
          const data = await res.json()
          setEvents(data)
        }
      } catch {}
    }
    loadEvents()
  }, [])

  useEffect(() => {
    async function loadZones() {
      if (!form.event_id) {
        setZones([])
        return
      }
      let url = 'http://localhost:8000/api/zones?event_id=' + form.event_id
      try {
        const headers = token ? { Authorization: `Bearer ${token}` } : {}
        const res = await fetch(url, { headers })
        if (res.ok) {
          const data = await res.json()
          setZones(data)
        } else {
          setZones([])
        }
      } catch {
        setZones([])
      }
    }
    loadZones()
  }, [form.event_id, token])

  const submit = async (e) => {
    e.preventDefault()
    setStatus('loading')
    setMsg('')
    
    const fd = new FormData()
    Object.entries(form).forEach(([k,v]) => v!=='' && fd.append(k, v))

    try {
      const res = await fetch('http://localhost:8000/api/found-persons', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`
        },
        body: fd
      })
      const j = await res.json()
      
      if (res.ok) {
        setStatus('success')
        setMsg(`Signalement #${j.id} enregistré. Merci pour votre aide !`)
        setForm({ person_type: 'enfant', age_estimate: '', clothing: '', event_id: '', zone_id: '', found_at: '', description: '' })
      } else {
        setStatus('error')
        setMsg(j.message || 'Erreur lors de l\'enregistrement')
      }
    } catch {
      setStatus('error')
      setMsg('Erreur de connexion au serveur')
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center p-3 bg-green-100 rounded-full mb-4">
          <UserCheck className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Personne Trouvée</h1>
        <p className="text-slate-600 mt-2 max-w-lg mx-auto">
          Utilisez ce formulaire pour signaler une personne retrouvée (enfant égaré, personne vulnérable).
          <br /><span className="font-semibold text-green-600">Votre signalement permettra de rassurer les proches.</span>
        </p>
      </div>

      <Card className="p-6 md:p-8 shadow-lg shadow-green-100/50 border-green-100">
        {status === 'success' ? (
          <div className="text-center py-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Signalement Transmis !</h3>
            <p className="text-slate-600 mb-6">{msg}</p>
            <Button onClick={() => setStatus('idle')} variant="outline">
              Nouveau signalement
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Select 
                label="Type de personne" 
                icon={Users}
                value={form.person_type} 
                onChange={e => setForm({...form, person_type: e.target.value})}
              >
                <option value="enfant">Enfant (-12 ans)</option>
                <option value="adolescent">Adolescent</option>
                <option value="adulte">Adulte</option>
                <option value="vulnerable">Personne vulnérable</option>
                <option value="senior">Senior</option>
              </Select>

              <Input 
                label="Âge approximatif" 
                placeholder="Ex: 8" 
                type="number"
                icon={UserCheck}
                value={form.age_estimate} 
                onChange={e => setForm({...form, age_estimate: e.target.value})} 
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Événement (Optionnel)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <select
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand focus:border-brand sm:text-sm"
                    value={form.event_id}
                    onChange={e => setForm({...form, event_id: e.target.value, zone_id: ''})}
                  >
                    <option value="">-- Sélectionner un événement --</option>
                    {events.map(evt => (
                      <option key={evt.id} value={evt.id}>{evt.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <Input 
                type="datetime-local"
                label="Heure de découverte"
                icon={Calendar}
                value={form.found_at}
                onChange={e => setForm({...form, found_at: e.target.value})}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Zone / Lieu</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <select
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand focus:border-brand sm:text-sm"
                    value={form.zone_id}
                    onChange={e => setForm({...form, zone_id: e.target.value})}
                    disabled={zones.length === 0}
                  >
                    <option value="">-- Sélectionner une zone --</option>
                    {zones.map(zone => (
                      <option key={zone.id} value={zone.id}>{zone.name} ({zone.code})</option>
                    ))}
                  </select>
                  {zones.length === 0 && form.event_id && (
                    <p className="mt-1 text-xs text-amber-600">Aucune zone configurée pour cet événement.</p>
                  )}
                </div>
              </div>

              <Input 
                label="Tenue vestimentaire / Signes distinctifs" 
                placeholder="Ex: T-shirt rouge, casquette bleue, sac à dos..." 
                icon={Shirt}
                value={form.clothing} 
                onChange={e => setForm({...form, clothing: e.target.value})} 
              />
            </div>

            <Textarea 
              label="Description / Informations complémentaires" 
              placeholder="Détails visuels, état de la personne..." 
              value={form.description} 
              onChange={e=>setForm({...form, description:e.target.value})}
              rows={4}
            />

            {status === 'error' && (
              <div className="rounded-md bg-red-50 p-4 flex items-center gap-3 text-red-700">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm">{msg}</p>
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full h-12 text-base bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200" 
              disabled={status === 'loading'}
            >
              {status === 'loading' ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Traitement...
                </>
              ) : (
                <>
                  <UserCheck className="mr-2 h-5 w-5" />
                  Signaler personne trouvée
                </>
              )}
            </Button>
          </form>
        )}
      </Card>
    </div>
  )
}
