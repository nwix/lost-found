import React, { useEffect, useState } from 'react'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import Select from '../components/ui/Select.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { 
  MapPin, 
  QrCode, 
  Plus, 
  Search, 
  Loader2,
  X,
  Download,
  Printer,
  Calendar
} from 'lucide-react'

export default function ZonesManagement() {
  const { token } = useAuth()
  const [zones, setZones] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name:'', code:'', description:'', event_id: '' })
  const [creating, setCreating] = useState(false)
  
  // QR Code modal state
  const [selectedZone, setSelectedZone] = useState(null)
  const [qrData, setQrData] = useState(null)
  const [qrLoading, setQrLoading] = useState(false)

  const fetchData = async () => {
    try {
      setLoading(true)
      const [zonesRes, eventsRes] = await Promise.all([
        fetch('http://localhost:8000/api/zones', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('http://localhost:8000/api/events', { headers: { 'Authorization': `Bearer ${token}` } })
      ])

      if (!zonesRes.ok) throw new Error('Erreur chargement zones')
      const zonesData = await zonesRes.json()
      setZones(zonesData)

      if (eventsRes.ok) {
        const eventsData = await eventsRes.json()
        setEvents(eventsData)
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) fetchData()
  }, [token])

  const createZone = async (e) => {
    e.preventDefault()
    setCreating(true)
    try {
      const payload = { ...form }
      if (!payload.event_id) delete payload.event_id // Don't send empty string

      const res = await fetch('http://localhost:8000/api/zones', {
        method:'POST',
        headers: { 'Content-Type':'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload)
      })
      if (!res.ok) throw new Error('Erreur création')
      
      await fetchData()
      setShowCreate(false)
      setForm({ name:'', code:'', description:'', event_id: '' })
    } catch (e) {
      alert(e.message)
    } finally {
      setCreating(false)
    }
  }

  const loadQr = async (zone) => {
    setSelectedZone(zone)
    setQrLoading(true)
    setQrData(null)
    try {
      const res = await fetch(`http://localhost:8000/api/zones/qrcode?zone_id=${zone.id}`, { 
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setQrData(data)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setQrLoading(false)
    }
  }

  const downloadQr = () => {
    if (!selectedZone) return
    // Use a public API to generate the image blob for download
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(JSON.stringify(qrData?.payload))}`
    
    fetch(url)
      .then(response => response.blob())
      .then(blob => {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `qrcode_${selectedZone.code}.png`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      })
  }
  
  const getEventName = (id) => {
      const evt = events.find(e => e.id === id)
      return evt ? evt.name : 'Général'
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestion des Zones</h1>
          <p className="text-slate-500 mt-1">Configurez les lieux et générez les QR codes</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvelle Zone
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
          {zones.map(zone => (
            <Card key={zone.id} className="group hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <button 
                    onClick={() => loadQr(zone)}
                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                    title="Voir QR Code"
                  >
                    <QrCode className="w-5 h-5" />
                  </button>
                </div>
                
                <h3 className="text-lg font-semibold text-slate-900 mb-1">{zone.name}</h3>
                <p className="text-sm font-medium text-slate-500 mb-2">Code: {zone.code}</p>
                {zone.description && (
                  <p className="text-sm text-slate-600 line-clamp-2 mb-2">{zone.description}</p>
                )}
                 <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {getEventName(zone.event_id)}
                </p>
                
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>ID: #{zone.id}</span>
                  <span>Créé le {new Date(zone.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </Card>
          ))}
          {zones.length === 0 && (
            <div className="col-span-full py-12 text-center bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
              <MapPin className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">Aucune zone configurée</p>
              <p className="text-sm text-slate-400">Créez votre première zone pour commencer</p>
            </div>
          )}
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-white p-6 relative animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setShowCreate(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-xl font-bold mb-6">Nouvelle Zone</h2>
            
            <form onSubmit={createZone} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nom de la zone</label>
                <Input 
                  placeholder="ex: Hall Principal" 
                  value={form.name} 
                  onChange={e => setForm({...form, name: e.target.value})}
                  required 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Code unique</label>
                <Input 
                  placeholder="ex: HALL_01" 
                  value={form.code} 
                  onChange={e => setForm({...form, code: e.target.value})}
                  required 
                />
              </div>

               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Événement associé</label>
                <select 
                    className="w-full rounded-lg border-slate-300 focus:border-primary-500 focus:ring-primary-500 text-sm"
                    value={form.event_id}
                    onChange={e => setForm({...form, event_id: e.target.value})}
                >
                    <option value="">-- Aucun (Zone Générale) --</option>
                    {events.map(evt => (
                        <option key={evt.id} value={evt.id}>{evt.name}</option>
                    ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <Input 
                  placeholder="Localisation précise..." 
                  value={form.description} 
                  onChange={e => setForm({...form, description: e.target.value})} 
                />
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
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Créer'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* QR Code Modal */}
      {selectedZone && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm bg-white p-6 relative animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setSelectedZone(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center mb-6">
              <h3 className="text-lg font-bold text-slate-900">{selectedZone.name}</h3>
              <p className="text-sm text-slate-500">{selectedZone.code}</p>
              <p className="text-xs text-slate-400 mt-1">{getEventName(selectedZone.event_id)}</p>
            </div>

            <div className="flex justify-center mb-6">
              {qrLoading ? (
                <div className="w-48 h-48 bg-slate-100 rounded-xl flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
                </div>
              ) : qrData ? (
                <div className="p-4 bg-white border-2 border-slate-900 rounded-xl">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(JSON.stringify(qrData.payload))}`}
                    alt="Zone QR Code"
                    className="w-48 h-48"
                  />
                </div>
              ) : (
                <div className="w-48 h-48 bg-slate-100 rounded-xl flex items-center justify-center text-red-500">
                  Erreur
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button 
                onClick={downloadQr} 
                className="flex-1 flex items-center justify-center gap-2"
                disabled={!qrData}
              >
                <Download className="w-4 h-4" /> Télécharger
              </Button>
              <Button 
                onClick={() => window.print()} 
                className="flex-1 bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" /> Imprimer
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
