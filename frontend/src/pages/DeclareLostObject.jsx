import React, { useState, useEffect } from 'react'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Select from '../components/ui/Select.jsx'
import Textarea from '../components/ui/Textarea.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { Tag, MapPin, Calendar, Globe, Image as ImageIcon, Upload, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'

export default function DeclareLostObject() {
  const [form, setForm] = useState({ category:'', description:'', zone_id:'', event_id: '', occurred_at:'', language:'fr' })
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [status, setStatus] = useState('idle')
  const [msg, setMsg] = useState('')
  
  const [events, setEvents] = useState([])
  const [zones, setZones] = useState([])
  const [loadingContext, setLoadingContext] = useState(false)

  const { token } = useAuth()

  useEffect(() => {
    // Load events
    async function loadEvents() {
        try {
            const res = await fetch('http://localhost:8000/api/events')
            if (res.ok) {
                const data = await res.json()
                setEvents(data)
            }
        } catch (e) {
            console.error("Failed to load events", e)
        }
    }
    loadEvents()
  }, [])

  useEffect(() => {
    // Load zones based on event selection
    async function loadZones() {
        if (!form.event_id) {
            setZones([])
            return
        }
        let url = 'http://localhost:8000/api/zones'
        if (form.event_id) {
            url += `?event_id=${form.event_id}`
        }
        
        try {
            // Zones might be protected or public depending on implementation
            // Using token if available, but zones should be publicly listable for declaration context ideally
            // or at least listable with a token. Here we assume public read for zones if event_id is present (per controller logic)
            const headers = token ? { Authorization: `Bearer ${token}` } : {}
            const res = await fetch(url, { headers })
            if (res.ok) {
                const data = await res.json()
                setZones(data)
            } else {
                setZones([])
            }
        } catch (e) {
            console.error("Failed to load zones", e)
            setZones([])
        }
    }
    loadZones()
  }, [form.event_id, token])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImage(file)
      setPreview(URL.createObjectURL(file))
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    setStatus('loading')
    setMsg('')
    
    const fd = new FormData()
    Object.entries(form).forEach(([k,v]) => v!=='' && fd.append(k, v))
    if (image) fd.append('image', image)
    
    try {
      const res = await fetch('http://localhost:8000/api/lost-objects', { 
        method:'POST', 
        body: fd,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      })
      const j = await res.json()
      
      if (res.ok) {
        setStatus('success')
        setMsg(`Déclaration #${j.id} enregistrée. Nous vous contacterons dès qu'une correspondance est trouvée.`)
        setForm({ category:'', description:'', zone_id:'', event_id: '', occurred_at:'', language:'fr' })
        setImage(null)
        setPreview(null)
      } else {
        setStatus('error')
        setMsg(j.message || 'Une erreur est survenue.')
      }
    } catch {
      setStatus('error')
      setMsg('Erreur de connexion au serveur.')
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Déclarer un objet perdu</h1>
        <p className="text-slate-600 mt-1">Fournissez le maximum de détails pour nous aider à le retrouver.</p>
      </div>

      <Card className="p-6 md:p-8 shadow-lg shadow-slate-200/50 border-0">
        {status === 'success' ? (
          <div className="text-center py-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Déclaration enregistrée !</h3>
            <p className="text-slate-600 mb-6">{msg}</p>
            <Button onClick={() => setStatus('idle')} variant="outline">
              Signaler un autre objet
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Input 
                label="Catégorie" 
                placeholder="Ex: Clés, Bijoux..." 
                icon={Tag}
                value={form.category} 
                onChange={e=>setForm({...form, category:e.target.value})} 
              />
              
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
                type="datetime-local" 
                label="Date et heure de la perte" 
                icon={Calendar}
                value={form.occurred_at} 
                onChange={e=>setForm({...form, occurred_at:e.target.value})} 
              />
            </div>

            <Textarea 
              label="Description détaillée" 
              placeholder="Décrivez l'objet précisément (couleur, taille, marques, contenu...)" 
              value={form.description} 
              onChange={e=>setForm({...form, description:e.target.value})}
              rows={4}
            />

            <div className="grid md:grid-cols-2 gap-6">
              <Select 
                label="Langue de description" 
                icon={Globe}
                value={form.language} 
                onChange={e=>setForm({...form, language:e.target.value})}
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
                <option value="ar">العربية</option>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Photo de référence (si disponible)</label>
              <div className={`mt-1 flex justify-center rounded-lg border border-dashed border-slate-300 px-6 py-10 hover:bg-slate-50 transition-colors ${preview ? 'border-brand bg-brand/5' : ''}`}>
                <div className="text-center">
                  {preview ? (
                    <div className="relative mb-4">
                      <img src={preview} alt="Aperçu" className="mx-auto h-48 object-contain rounded-md shadow-sm" />
                      <button 
                        type="button"
                        onClick={(e) => { e.preventDefault(); setImage(null); setPreview(null); }}
                        className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md text-slate-500 hover:text-red-500"
                      >
                        <AlertCircle className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    <ImageIcon className="mx-auto h-12 w-12 text-slate-300" aria-hidden="true" />
                  )}
                  
                  {!preview && (
                    <div className="mt-4 flex text-sm leading-6 text-slate-600 justify-center">
                      <label
                        htmlFor="file-upload-lost"
                        className="relative cursor-pointer rounded-md bg-white font-semibold text-brand focus-within:outline-none focus-within:ring-2 focus-within:ring-brand focus-within:ring-offset-2 hover:text-brand-dark"
                      >
                        <span>Télécharger une photo</span>
                        <input id="file-upload-lost" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
                      </label>
                    </div>
                  )}
                  <p className="text-xs leading-5 text-slate-500 mt-2">Similaire à l'objet perdu (facultatif)</p>
                </div>
              </div>
            </div>

            {status === 'error' && (
              <div className="rounded-md bg-red-50 p-4 flex items-center gap-3 text-red-700">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm">{msg}</p>
              </div>
            )}

            <Button type="submit" className="w-full h-12 text-base shadow-lg shadow-brand/20" disabled={status === 'loading'}>
              {status === 'loading' ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-5 w-5" />
                  Signaler la perte
                </>
              )}
            </Button>
          </form>
        )}
      </Card>
    </div>
  )
}
