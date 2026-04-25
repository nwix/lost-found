import React, { useEffect, useState } from 'react'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import Input from '../components/ui/Input.jsx'
import Select from '../components/ui/Select.jsx'

export default function MatchValidation() {
  const [matches, setMatches] = useState([])
  const { token, role } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('pending')
  const [query, setQuery] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [images, setImages] = useState({})
  const [minScore, setMinScore] = useState(0)
  const [sortBy, setSortBy] = useState('score_desc')

  useEffect(() => {
    if (!token) return
    setLoading(true)
    setError('')
    const url = role === 'admin' ? 'http://localhost:8000/api/admin/dashboard' : 'http://localhost:8000/api/staff/dashboard'
    fetch(url, { headers: { 'Authorization': `Bearer ${token}` }})
      .then(async r => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.message || 'Erreur')
        setMatches(j.recent_pending_matches || j.recent_matches || [])
      })
      .catch(e => setError(e.message || 'Erreur'))
      .finally(() => setLoading(false))
  }, [token, role, refreshKey])
  
  useEffect(() => {
    if (!token) return
    const ids = []
    matches.forEach(m => {
      if (m.lost_report_id) ids.push({ kind:'lost', id:m.lost_report_id })
      if (m.found_report_id) ids.push({ kind:'found', id:m.found_report_id })
    })
    const uniq = []
    const seen = new Set()
    ids.forEach(x => {
      const key = `${x.kind}-${x.id}`
      if (!seen.has(key)) { seen.add(key); uniq.push(x) }
    })
    Promise.all(uniq.map(x =>
      fetch(`http://localhost:8000/api/reports/${x.id}/media`, { headers: { 'Authorization': `Bearer ${token}` }})
        .then(async r => r.ok ? (await r.json()).url : null)
        .catch(()=>null)
        .then(url => ({ key: `${x.kind}-${x.id}`, url }))
    )).then(results => {
      const map = {}
      results.forEach(r => { if (r && r.url) map[r.key] = r.url })
      setImages(map)
    })
  }, [matches, token])

  const act = async (match_id, decision) => {
    const res = await fetch('http://localhost:8000/api/matches/validate', {
      method:'POST',
      headers: { 'Content-Type':'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ match_id, decision })
    })
    if (res.ok) setMatches(ms => ms.map(m => m.id===match_id?{...m,status:decision==='accept'?'accepted':'rejected'}:m))
  }

  const filtered = matches
    .filter(m => filter==='all' ? true : (m.status===filter || (filter==='pending' && (!m.status || m.status==='pending'))))
    .filter(m => {
      if (!query.trim()) return true
      const q = query.toLowerCase()
      const text = `${m.id} ${m.lost_report_id} ${m.found_report_id} ${m.score}`.toLowerCase()
      return text.includes(q)
    })
    .filter(m => {
      const pct = (Math.max(0, Math.min(1, Number(m.score || 0))) * 100)
      return pct >= Number(minScore || 0)
    })
  
  const sorted = [...filtered].sort((a,b) => {
    const as = Number(a.score || 0)
    const bs = Number(b.score || 0)
    if (sortBy==='score_desc') return bs - as
    if (sortBy==='score_asc') return as - bs
    return (new Date(b.created_at || 0).getTime()) - (new Date(a.created_at || 0).getTime())
  })

  const statusBadge = (s) => {
    const status = s || 'pending'
    const map = {
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      accepted: 'bg-green-100 text-green-700 border-green-200',
      rejected: 'bg-red-100 text-red-700 border-red-200',
    }
    const cls = map[status] || map.pending
    return <span className={`text-xs border rounded px-2 py-0.5 ${cls}`}>{status}</span>
  }

  const Explanation = ({ exp }) => {
    try {
      const e = typeof exp === 'string' ? JSON.parse(exp) : exp
      const keys = ['image_score','text_score','zone_score','time_score']
      const items = keys.map(k => ({k, v: typeof e?.[k] === 'number' ? e[k] : (typeof e?.[k] === 'string' ? Number(e[k]) : null)})).filter(i => i.v!=null)
      if (items.length===0) return null
      return (
        <div className="mt-3">
          <div className="grid grid-cols-2 gap-2">
            {items.map(({k,v}) => {
              const pct = Math.max(0, Math.min(1, Number(v))) * 100
              return (
                <div key={k}>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{k.replace('_score','')}</span>
                    <span>{pct.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded">
                    <div className="h-2 rounded bg-gradient-to-r from-brand to-emerald-500" style={{width:`${pct}%`}} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )
    } catch {
      return null
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Matching & validation</h2>
        <div className="flex items-center gap-3">
          <Select value={filter} onChange={e=>setFilter(e.target.value)}>
            <option value="pending">En attente</option>
            <option value="accepted">Validés</option>
            <option value="rejected">Rejetés</option>
            <option value="all">Tous</option>
          </Select>
          <Select value={sortBy} onChange={e=>setSortBy(e.target.value)}>
            <option value="score_desc">Tri: score ↓</option>
            <option value="score_asc">Tri: score ↑</option>
            <option value="recent">Tri: récent</option>
          </Select>
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-600">Score min</label>
            <input type="range" min="0" max="100" step="1" value={minScore} onChange={e=>setMinScore(e.target.value)} />
            <span className="text-sm text-slate-700">{minScore}%</span>
          </div>
          <Input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher..." />
          <Button onClick={()=>setRefreshKey(k=>k+1)} disabled={loading}>{loading?'Chargement...':'Recharger'}</Button>
        </div>
      </div>
      {error && (
        <div className="mb-4 text-red-600 text-sm">{error}</div>
      )}
      {sorted.length === 0 && !loading && (
        <div className="text-slate-600">Aucun match à afficher.</div>
      )}
      <div className="grid sm:grid-cols-2 gap-6">
        {sorted.map(m => (
          <Card key={m.id} className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm text-slate-700">#{m.id} objet perdu:{m.lost_report_id} ↔ objet trouvé:{m.found_report_id}</div>
              {statusBadge(m.status)}
            </div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="border rounded-md p-2">
                <div className="text-xs text-slate-500 mb-1">Perdu</div>
                {images[`lost-${m.lost_report_id}`] ? (
                  <img src={images[`lost-${m.lost_report_id}`]} alt="Lost" className="h-28 w-full object-contain cursor-zoom-in" onClick={()=>window.open(images[`lost-${m.lost_report_id}`], '_blank')} />
                ) : (
                  <div className="h-28 flex items-center justify-center text-slate-400 text-xs">image indisponible</div>
                )}
              </div>
              <div className="border rounded-md p-2">
                <div className="text-xs text-slate-500 mb-1">Trouvé</div>
                {images[`found-${m.found_report_id}`] ? (
                  <img src={images[`found-${m.found_report_id}`]} alt="Found" className="h-28 w-full object-contain cursor-zoom-in" onClick={()=>window.open(images[`found-${m.found_report_id}`], '_blank')} />
                ) : (
                  <div className="h-28 flex items-center justify-center text-slate-400 text-xs">image indisponible</div>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-slate-600 text-sm">
                score:{(Math.max(0, Math.min(1, Number(m.score || 0))) * 100).toFixed(0)}% [{m.status || 'pending'}]
              </div>
              <div className="flex gap-2">
                <Button onClick={()=>act(m.id, 'accept')} disabled={m.status==='accepted'}>Valider</Button>
                <Button className="bg-slate-600 hover:bg-slate-700" onClick={()=>act(m.id, 'reject')} disabled={m.status==='rejected'}>Rejeter</Button>
              </div>
            </div>
            {m.explanation && <Explanation exp={m.explanation} />}
          </Card>
        ))}
      </div>
    </div>
  )
}
