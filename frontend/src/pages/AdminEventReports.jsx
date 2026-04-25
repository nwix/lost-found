import React, { useEffect, useState } from 'react'
import Card from '../components/ui/Card.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import Input from '../components/ui/Input.jsx'
import { Calendar, MapPin, PackageSearch, PackageCheck, UserX, Loader2 } from 'lucide-react'

export default function AdminEventReports() {
  const { token } = useAuth()
  const [events, setEvents] = useState([])
  const [eventId, setEventId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState({ lost_objects: [], found_objects: [], lost_persons: [] })
  const [contactOpen, setContactOpen] = useState(false)
  const [contactPhone, setContactPhone] = useState('')
  const [contactMessage, setContactMessage] = useState('')
  const [contactSending, setContactSending] = useState(false)
  const [contactError, setContactError] = useState('')

  useEffect(() => {
    async function loadEvents() {
      try {
        const res = await fetch('http://localhost:8000/api/events', { 
          headers: token ? { 'Authorization': `Bearer ${token}` } : undefined
        })
        if (res.ok) {
          const json = await res.json()
          setEvents(json)
          if (json.length) setEventId(json[0].id)
        }
      } catch {}
    }
    loadEvents()
  }, [token])

  useEffect(() => {
    async function loadReports() {
      if (!eventId || !token) return
      try {
        setLoading(true)
        setError('')
        const res = await fetch(`http://localhost:8000/api/admin/event-reports?event_id=${eventId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (!res.ok) throw new Error('Erreur chargement listes')
        const json = await res.json()
        setData(json)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    loadReports()
  }, [eventId, token])

  const currentEvent = events.find(e => String(e.id) === String(eventId))

  const openContact = (item, type) => {
    const zone = item.zone_name || item.zone_id || ''
    const evt = currentEvent ? currentEvent.name : ''
    let msg = ''
    if (type === 'lost') {
      msg = `Bonjour, concernant votre objet perdu (${item.category || 'objet'}), déclaration #${item.id} à ${zone} lors de ${evt}. Nous souhaitons vous informer et vous assister.`
    } else if (type === 'found') {
      msg = `Bonjour, un objet trouvé (${item.category || 'objet'}) correspond possiblement à votre déclaration #${item.id} à ${zone} lors de ${evt}. Merci de nous contacter.`
    } else {
      msg = `Urgent: Alerte personne perdue (${item.person_type || 'personne'}) #${item.id} à ${zone} lors de ${evt}. Merci de répondre dès que possible.`
    }
    setContactMessage(msg)
    setContactPhone(item.contact_phone || '')
    setContactError('')
    setContactOpen(true)
  }

  const sendWhatsApp = async () => {
    if (!token || !contactPhone || !contactMessage) return
    try {
      setContactSending(true)
      setContactError('')
      const sanitized = String(contactPhone).replace(/[^0-9]/g, '')
      const res = await fetch('http://localhost:8000/api/admin/whatsapp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ number: sanitized, message: contactMessage })
      })
      const j = await res.json()
      if (!res.ok) {
        setContactError(j.message || 'Échec envoi WhatsApp')
      } else {
        setContactOpen(false)
        setContactPhone('')
        setContactMessage('')
      }
    } catch {
      setContactError('Erreur de connexion au service')
    } finally {
      setContactSending(false)
    }
  }

  const EventPicker = () => (
    <div className="flex items-center gap-2">
      <Calendar className="w-4 h-4 text-slate-500" />
      <select 
        className="rounded-lg border-slate-300 focus:border-primary-500 focus:ring-primary-500 text-sm"
        value={eventId}
        onChange={e => setEventId(e.target.value)}
      >
        {events.map(evt => (
          <option key={evt.id} value={evt.id}>{evt.name}</option>
        ))}
      </select>
    </div>
  )

  const List = ({ title, icon: Icon, items, renderRow }) => (
    <Card className="overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <Icon className="w-5 h-5 text-slate-500" /> {title}
        </h3>
        <EventPicker />
      </div>
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
        </div>
      ) : error ? (
        <div className="p-6 text-red-600">{error}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Catégorie / Type</th>
                <th className="px-6 py-3">Zone</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Statut</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map(renderRow)}
              {items.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                    Aucune donnée pour cet événement
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Listes par Événement</h1>
        <p className="text-slate-500 mt-1">Objets perdus, objets trouvés et personnes disparues</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <List 
          title="Objets Perdus"
          icon={PackageSearch}
          items={data.lost_objects}
          renderRow={(r) => (
            <tr key={`lost-${r.id}`} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-3">#{r.id}</td>
              <td className="px-6 py-3">{r.category || '—'}</td>
              <td className="px-6 py-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400" />
                {r.zone_name || r.zone_id || '—'}
              </td>
              <td className="px-6 py-3">{r.occurred_at ? new Date(r.occurred_at).toLocaleString('fr-FR') : '—'}</td>
              <td className="px-6 py-3">{r.status}</td>
              <td className="px-6 py-3">
                <button
                  onClick={() => openContact(r, 'lost')}
                  className="px-3 py-1.5 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 text-xs"
                >
                  Contacter via WhatsApp
                </button>
              </td>
            </tr>
          )}
        />

        <List 
          title="Objets Trouvés"
          icon={PackageCheck}
          items={data.found_objects}
          renderRow={(r) => (
            <tr key={`found-${r.id}`} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-3">#{r.id}</td>
              <td className="px-6 py-3">{r.category || '—'}</td>
              <td className="px-6 py-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400" />
                {r.zone_name || r.zone_id || '—'}
              </td>
              <td className="px-6 py-3">{r.occurred_at ? new Date(r.occurred_at).toLocaleString('fr-FR') : '—'}</td>
              <td className="px-6 py-3">{r.status}</td>
              <td className="px-6 py-3">
                <button
                  onClick={() => openContact(r, 'found')}
                  className="px-3 py-1.5 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 text-xs"
                >
                  Contacter via WhatsApp
                </button>
              </td>
            </tr>
          )}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <UserX className="w-5 h-5 text-slate-500" /> Personnes Perdues
          </h3>
          <EventPicker />
        </div>
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
          </div>
        ) : error ? (
          <div className="p-6 text-red-600">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-medium">
                <tr>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Zone</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Statut</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.lost_persons.map((r) => (
                  <tr key={`person-${r.id}`} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3">#{r.id}</td>
                    <td className="px-6 py-3">{r.person_type}</td>
                    <td className="px-6 py-3 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      {r.zone_name || r.zone_id || '—'}
                    </td>
                    <td className="px-6 py-3">{r.occurred_at ? new Date(r.occurred_at).toLocaleString('fr-FR') : '—'}</td>
                    <td className="px-6 py-3">{r.status}</td>
                    <td className="px-6 py-3">
                      <button
                        onClick={() => openContact(r, 'person')}
                        className="px-3 py-1.5 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 text-xs"
                      >
                        Contacter via WhatsApp
                      </button>
                    </td>
                  </tr>
                ))}
                {data.lost_persons.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                      Aucune donnée pour cet événement
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {contactOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">Contacter via WhatsApp</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Numéro</label>
                <Input
                  value={contactPhone}
                  onChange={e => setContactPhone(e.target.value)}
                  placeholder="Ex: 212612345678"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Message</label>
                <textarea
                  className="w-full rounded-lg border-slate-300 focus:border-primary-500 focus:ring-primary-500 text-sm"
                  rows={4}
                  value={contactMessage}
                  onChange={e => setContactMessage(e.target.value)}
                />
              </div>
              {contactError && <div className="text-sm text-red-600">{contactError}</div>}
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
              <button
                className="px-4 py-2 rounded-md bg-slate-200 text-slate-900 hover:bg-slate-300 text-sm"
                onClick={() => setContactOpen(false)}
                disabled={contactSending}
              >
                Annuler
              </button>
              <button
                className="px-4 py-2 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 text-sm disabled:opacity-50"
                onClick={sendWhatsApp}
                disabled={contactSending || !contactPhone || !contactMessage}
              >
                {contactSending ? 'Envoi...' : 'Envoyer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
