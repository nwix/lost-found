import React, { useEffect, useState, useCallback, useMemo } from 'react'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { 
  PackageSearch, 
  PackageCheck, 
  GitCompare, 
  UserX,
  AlertCircle,
  ArrowRight,
  Download,
  RefreshCw,
  Info,
  Filter
} from 'lucide-react'
import { Link } from 'react-router-dom'
import StatCard from '../components/dashboard/StatCard.jsx'
import StatusBadge from '../components/dashboard/StatusBadge.jsx'
import LineChart from '../components/dashboard/LineChart.jsx'
import DonutChart from '../components/dashboard/DonutChart.jsx'
import BarChart from '../components/dashboard/BarChart.jsx'
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton.jsx'

export default function AdminDashboard() {
  const { token } = useAuth()
  const [data, setData] = useState({ 
    stats: { lost_objects: 0, found_objects: 0, matches_pending: 0, lost_persons: 0 }, 
    recent_reports: [], 
    recent_matches: [],
    analytics: {
      matches: { accepted: 0, rejected: 0, total: 0, acceptance_rate: null, avg_score_pct: null, avg_validation_delay_hours: null },
      objects_by_category: [],
      reports_by_zone: [],
      daily_reports: [],
      whatsapp_sent: 0,
      trends: { lost_objects: 0, found_objects: 0, lost_persons: 0 },
    }
  })
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [days, setDays] = useState(14)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [showInfo, setShowInfo] = useState(false)
  
  // Filtering state
  const [reportFilter, setReportFilter] = useState('all') // all, lost, found, person

  const loadData = useCallback(async (isRefresh = false) => {
    if (!token) {
      setError('Non connecté')
      setLoading(false)
      return
    }
    
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    
    try {
      const res = await fetch(`http://localhost:8000/api/admin/dashboard?days=${days}`, { 
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      })
      if (!res.ok) throw new Error('Erreur de chargement')
      
      const json = await res.json()
      setData({
        stats: json.stats || {},
        recent_reports: json.recent_reports || [],
        recent_matches: json.recent_matches || [],
        analytics: json.analytics || {},
      })
      setLastUpdated(new Date())
      setError('')
    } catch (e) {
      setError(e.message || 'Erreur réseau')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [token, days])

  useEffect(() => {
    loadData()
  }, [loadData])

  const filteredReports = useMemo(() => {
    if (reportFilter === 'all') return data.recent_reports
    
    return data.recent_reports.filter(r => {
      if (reportFilter === 'person') return r.type === 'person'
      if (reportFilter === 'found') return r.category && r.type !== 'person'
      if (reportFilter === 'lost') return !r.category && r.type !== 'person'
      return true
    })
  }, [data.recent_reports, reportFilter])

  // Prepare data for BarCharts
  const categoryData = useMemo(() => {
    return (data.analytics?.objects_by_category || [])
      .slice(0, 5)
      .map(c => ({
        name: c.category,
        value: c.count || 0,
        color: '#3b82f6' // blue-500
      }))
  }, [data.analytics?.objects_by_category])

  const zoneData = useMemo(() => {
    return (data.analytics?.reports_by_zone || [])
      .slice(0, 5)
      .map(z => ({
        name: z.zone_name,
        value: z.count || 0,
        color: '#10b981' // emerald-500
      }))
  }, [data.analytics?.reports_by_zone])


  const handleExport = () => {
    if (!data.recent_reports.length) return
    
    const headers = ['ID', 'Type', 'Statut', 'Date', 'Description']
    const rows = data.recent_reports.map(r => [
      r.id,
      r.type,
      r.status,
      new Date(r.created_at || Date.now()).toLocaleDateString('fr-FR'),
      `"${(r.description || '').replace(/"/g, '""')}"`
    ])
    
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `rapports_export_${new Date().toISOString().slice(0,10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading && !refreshing) return <DashboardSkeleton />

  if (error) return (
    <div className="p-8 text-center min-h-[60vh] flex flex-col items-center justify-center">
      <div className="inline-flex p-4 rounded-full bg-red-100 text-red-600 mb-4">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-2">Une erreur est survenue</h3>
      <p className="text-slate-600 mb-4">{error}</p>
      <Button onClick={() => loadData()}>Réessayer</Button>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Toolbar */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tableau de bord</h1>
          <p className="text-slate-500 mt-1 flex items-center gap-2">
            Vue d'ensemble de l'activité
            {lastUpdated && (
              <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full">
                Mis à jour à {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
          <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
            <select
              value={days}
              onChange={e=>setDays(Number(e.target.value))}
              className="px-3 py-1.5 bg-transparent text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none rounded-md cursor-pointer"
            >
              <option value={14}>14 jours</option>
              <option value={30}>30 jours</option>
              <option value={90}>90 jours</option>
            </select>
            <div className="w-px h-4 bg-slate-200"></div>
            <button 
              onClick={() => loadData(true)}
              disabled={refreshing}
              className={`p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-md transition-all ${refreshing ? 'animate-spin text-primary-600' : ''}`}
              title="Actualiser les données"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <div className="h-8 w-px bg-slate-200 hidden xl:block mx-1"></div>

          <div className="flex flex-wrap gap-2">
            <Link to="/admin/events">
              <Button variant="outline" size="sm" className="bg-white">Gérer événements</Button>
            </Link>
            <Link to="/admin/zones">
              <Button variant="outline" size="sm" className="bg-white">Gérer zones</Button>
            </Link>
            <Link to="/admin/event-reports">
              <Button variant="outline" size="sm" className="bg-white">Listes par événement</Button>
            </Link>
            <Button 
              onClick={handleExport}
              size="sm"
              className="bg-primary-600 hover:bg-primary-700 text-white shadow-sm"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Objets Perdus" 
          value={data.stats.lost_objects} 
          icon={PackageSearch} 
          colorClass="bg-red-500"
          trend={data.analytics?.trends?.lost_objects ?? 0}
        />
        <StatCard 
          title="Objets Trouvés" 
          value={data.stats.found_objects} 
          icon={PackageCheck} 
          colorClass="bg-blue-500"
          trend={data.analytics?.trends?.found_objects ?? 0}
        />
        <StatCard 
          title="Matches en attente" 
          value={data.stats.matches_pending} 
          icon={GitCompare} 
          colorClass="bg-amber-500"
        />
        <StatCard 
          title="Personnes disparues" 
          value={data.stats.lost_persons} 
          icon={UserX} 
          colorClass="bg-purple-500"
          trend={data.analytics?.trends?.lost_persons ?? 0}
        />
      </div>

      {/* Main Analytics Section */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Analytics & Charts (2/3 width) */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-slate-900">Aperçu analytique</h3>
              <button 
                onClick={() => setShowInfo(!showInfo)}
                className={`p-2 rounded-full transition-colors ${showInfo ? 'bg-primary-50 text-primary-600' : 'bg-slate-50 text-slate-400 hover:text-slate-600'}`}
              >
                <Info className="w-5 h-5" />
              </button>
            </div>

            {showInfo && (
              <div className="mb-8 p-4 bg-primary-50 rounded-xl text-sm text-primary-900 border border-primary-100 animate-in fade-in slide-in-from-top-2">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  Comprendre vos statistiques
                </h4>
                <ul className="space-y-1 list-disc list-inside text-primary-800/80 ml-1">
                  <li><strong>Taux d'acceptation:</strong> Matches validés / Total décisions.</li>
                  <li><strong>Score moyen:</strong> Similarité entre objets perdus et trouvés.</li>
                  <li><strong>Délai validation:</strong> Temps moyen avant validation d'un match.</li>
                  <li><strong>WhatsApp:</strong> Notifications envoyées aux utilisateurs.</li>
                </ul>
              </div>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-sm text-slate-500 mb-1">Taux d'acceptation</p>
                <p className="text-2xl font-bold text-slate-900">{data.analytics?.matches?.acceptance_rate ?? 0}%</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-sm text-slate-500 mb-1">Score moyen</p>
                <p className="text-2xl font-bold text-slate-900">{data.analytics?.matches?.avg_score_pct ?? 0}%</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-sm text-slate-500 mb-1">Délai validation</p>
                <p className="text-2xl font-bold text-slate-900">{data.analytics?.matches?.avg_validation_delay_hours ?? 0}h</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-sm text-slate-500 mb-1">WhatsApp envoyés</p>
                <p className="text-2xl font-bold text-slate-900">{data.analytics?.whatsapp_sent ?? 0}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 pt-4 border-t border-slate-100">
              <div>
                <p className="text-sm font-medium text-slate-900 mb-4">Répartition des décisions</p>
                <div className="flex items-center gap-6 justify-center sm:justify-start">
                  <DonutChart
                    segments={[
                      { value: data.analytics?.matches?.accepted || 0, color: '#22c55e', name: 'Acceptés' },
                      { value: data.analytics?.matches?.rejected || 0, color: '#ef4444', name: 'Rejetés' },
                      { value: data.stats?.matches_pending || 0, color: '#f59e0b', name: 'En attente' },
                    ]}
                  />
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 bg-green-500 rounded-full shadow-sm" /> 
                      <span className="text-slate-600">Acceptés:</span>
                      <span className="font-semibold text-slate-900">{data.analytics?.matches?.accepted || 0}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 bg-red-500 rounded-full shadow-sm" />
                      <span className="text-slate-600">Rejetés:</span>
                      <span className="font-semibold text-slate-900">{data.analytics?.matches?.rejected || 0}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 bg-amber-500 rounded-full shadow-sm" />
                      <span className="text-slate-600">En attente:</span>
                      <span className="font-semibold text-slate-900">{data.stats?.matches_pending || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 mb-4">Signalements ({days} jours)</p>
                <LineChart points={data.analytics?.daily_reports || []} />
              </div>
            </div>
          </Card>

          {/* Recent Reports Table */}
          <Card className="overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <h3 className="font-semibold text-slate-900">Derniers signalements</h3>
              <div className="flex items-center gap-2">
                <div className="flex bg-slate-100 rounded-lg p-1">
                  <button 
                    onClick={() => setReportFilter('all')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${reportFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Tout
                  </button>
                  <button 
                    onClick={() => setReportFilter('lost')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${reportFilter === 'lost' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Perdus
                  </button>
                  <button 
                    onClick={() => setReportFilter('found')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${reportFilter === 'found' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Trouvés
                  </button>
                  <button 
                    onClick={() => setReportFilter('person')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${reportFilter === 'person' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Personnes
                  </button>
                </div>
                <Link to="/reports" className="text-sm text-primary-600 hover:text-primary-700 font-medium inline-flex items-center hover:underline ml-2">
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Type</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredReports.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg shrink-0 ${report.type === 'person' ? 'bg-purple-50 text-purple-600' : report.category ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'}`}>
                            {report.type === 'person' ? <UserX className="w-4 h-4" /> : report.category ? <PackageCheck className="w-4 h-4" /> : <PackageSearch className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 truncate max-w-[150px]" title={report.description}>
                              {report.type === 'person' ? 'Disparition' : report.category ? 'Objet Trouvé' : 'Objet Perdu'}
                            </p>
                            <p className="text-slate-500 text-xs">#{report.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                        {new Date(report.created_at || Date.now()).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={report.status} />
                      </td>
                    </tr>
                  ))}
                  {filteredReports.length === 0 && (
                    <tr>
                      <td colSpan="3" className="px-6 py-12 text-center text-slate-500">
                        Aucun signalement {reportFilter !== 'all' ? 'correspondant au filtre' : 'récent'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right Column: Secondary Stats & Lists (1/3 width) */}
        <div className="space-y-8">
          {/* Matches List */}
          <Card className="overflow-hidden flex flex-col max-h-[600px]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white z-10">
              <h3 className="font-semibold text-slate-900">Matches à valider</h3>
              <Link to="/admin/matches" className="text-sm text-primary-600 hover:text-primary-700 font-medium inline-flex items-center hover:underline">
                Tout voir <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="overflow-y-auto custom-scrollbar p-2 space-y-2">
              {data.recent_matches.map((match) => (
                <div key={match.id} className="p-3 hover:bg-slate-50 transition-colors rounded-lg border border-transparent hover:border-slate-100 group relative">
                  <div className="flex items-start gap-3">
                    <div className="relative mt-1">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center border-2 border-white shadow-sm z-10 relative">
                        <PackageSearch className="w-4 h-4 text-slate-500" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center border-2 border-white shadow-sm absolute -right-3 top-0">
                        <PackageCheck className="w-4 h-4 text-slate-500" />
                      </div>
                    </div>
                    <div className="pl-5 flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <p className="font-medium text-slate-900 text-sm">Match #{match.id}</p>
                        <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${match.score > 80 ? 'bg-green-100 text-green-700' : match.score > 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                          {match.score}%
                        </span>
                      </div>
                      <div className="mt-1.5 w-full bg-slate-100 rounded-full h-1.5">
                        <div 
                          className={`h-1.5 rounded-full ${match.score > 80 ? 'bg-green-500' : match.score > 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${match.score}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <Link 
                    to="/admin/matches"
                    className="absolute inset-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-50"
                  >
                    <span className="sr-only">Voir le match {match.id}</span>
                  </Link>
                </div>
              ))}
               {data.recent_matches.length === 0 && (
                <div className="p-8 text-center text-slate-500">
                  <PackageSearch className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p>Aucun match en attente</p>
                </div>
              )}
            </div>
          </Card>

          {/* Top Categories */}
          <Card className="p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Top catégories</h3>
            <BarChart data={categoryData} color="#3b82f6" layout="vertical" />
          </Card>

          {/* Top Zones */}
          <Card className="p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Top zones</h3>
            <BarChart data={zoneData} color="#10b981" layout="vertical" />
          </Card>
        </div>
      </div>
    </div>
  )
}
