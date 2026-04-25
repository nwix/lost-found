import React, { useState } from 'react'
import { QrCode, Tag, ShieldCheck, Search, Filter, Plus, Battery, Signal, MoreVertical, MapPin, User, Calendar } from 'lucide-react'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Input from '../components/ui/Input.jsx'
import StatusBadge from '../components/dashboard/StatusBadge.jsx'

export default function BraceletsAndTags() {
  const [searchTerm, setSearchTerm] = useState('')
  
  // Données statiques pour la démo
  const stats = [
    { title: 'Total Dispositifs', value: '1,248', icon: Tag, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Actifs', value: '1,180', icon: Signal, color: 'text-green-600', bg: 'bg-green-100' },
    { title: 'En Attente', value: '45', icon: QrCode, color: 'text-yellow-600', bg: 'bg-yellow-100' },
    { title: 'Alertes', value: '23', icon: ShieldCheck, color: 'text-red-600', bg: 'bg-red-100' },
  ]

  const devices = [
    {
      id: 'BR-2024-001',
      type: 'Bracelet',
      owner: 'Jean Dupont',
      contact: '+33 6 12 34 56 78',
      status: 'active',
      lastScan: 'Il y a 2 heures',
      location: 'Zone A - Entrée Nord',
      battery: '85%'
    },
    {
      id: 'TG-2024-089',
      type: 'Étiquette',
      owner: 'Marie Martin',
      contact: '+33 6 98 76 54 32',
      status: 'active',
      lastScan: 'Il y a 5 min',
      location: 'Zone C - Restauration',
      battery: 'N/A'
    },
    {
      id: 'BR-2024-156',
      type: 'Bracelet',
      owner: 'Lucas Bernard',
      contact: '+33 6 11 22 33 44',
      status: 'warning',
      lastScan: 'Il y a 3 jours',
      location: 'Inconnue',
      battery: '12%'
    },
    {
      id: 'TG-2024-204',
      type: 'Étiquette',
      owner: 'Sophie Petit',
      contact: '+33 6 55 44 33 22',
      status: 'pending',
      lastScan: 'Jamais',
      location: 'En transit',
      battery: 'N/A'
    },
    {
      id: 'BR-2024-332',
      type: 'Bracelet',
      owner: 'Thomas Richard',
      contact: '+33 6 99 88 77 66',
      status: 'active',
      lastScan: 'À l\'instant',
      location: 'Zone B - Scène Principale',
      battery: '92%'
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestion des Dispositifs</h1>
          <p className="text-slate-600">Suivi des bracelets et étiquettes connectés</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Nouveau Dispositif
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="p-4 border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-full ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Rechercher par ID, nom ou type..." 
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filtres
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Période
          </Button>
        </div>
      </div>

      {/* Main Table */}
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="p-4 font-semibold text-slate-600 text-sm">ID Dispositif</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Propriétaire</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Type</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">État</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Dernière Localisation</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Batterie</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {devices.map((device) => (
                <tr key={device.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-slate-400" />
                      <span className="font-medium text-slate-900">{device.id}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs">
                        {device.owner.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{device.owner}</div>
                        <div className="text-xs text-slate-500">{device.contact}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                      device.type === 'Bracelet' ? 'bg-indigo-50 text-indigo-700' : 'bg-orange-50 text-orange-700'
                    }`}>
                      {device.type === 'Bracelet' ? <ShieldCheck className="w-3 h-3" /> : <Tag className="w-3 h-3" />}
                      {device.type}
                    </span>
                  </td>
                  <td className="p-4">
                    <StatusBadge status={device.status} />
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-slate-700 text-sm">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {device.location}
                      </div>
                      <div className="text-xs text-slate-500 pl-5">{device.lastScan}</div>
                    </div>
                  </td>
                  <td className="p-4">
                    {device.battery !== 'N/A' ? (
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-slate-100 rounded-full h-1.5 w-16 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              parseInt(device.battery) > 20 ? 'bg-green-500' : 'bg-red-500'
                            }`}
                            style={{ width: device.battery }}
                          />
                        </div>
                        <span className="text-xs text-slate-600">{device.battery}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Non applicable</span>
                    )}
                  </td>
                  <td className="p-4">
                    <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-600">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination mock */}
        <div className="p-4 border-t border-slate-200 flex justify-between items-center text-sm text-slate-500">
          <div>Affichage de 1 à 5 sur 1,248 résultats</div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled>Précédent</Button>
            <Button variant="outline" size="sm">Suivant</Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
