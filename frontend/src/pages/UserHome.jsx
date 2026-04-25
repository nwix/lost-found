import React from 'react'
import { Link } from 'react-router-dom'
import { Search, QrCode, UserX, ClipboardList, ArrowRight, Bell, UserCheck } from 'lucide-react'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function UserHome() {
  const { role } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Decorative background */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-brand/5 to-transparent -z-10"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Bonjour, <span className="text-brand">Bienvenue</span>
            </h1>
            <p className="mt-2 text-slate-600 max-w-2xl">
              Gérez vos objets perdus et trouvés depuis votre espace personnel.
            </p>
          </div>
          <div className="flex items-center gap-3">
             <Button variant="outline" size="sm" className="bg-white">
                <Bell className="w-4 h-4 mr-2" />
                Notifications
             </Button>
          </div>
        </div>

        {/* Action Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {/* Lost Object Card */}
          <Card className="group relative overflow-hidden border-0 shadow-lg shadow-slate-200/50 bg-white hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
              <Search className="w-24 h-24 text-brand" />
            </div>
            <div className="p-6">
              <div className="w-12 h-12 rounded-xl bg-brand/10 flex items-center justify-center mb-4 group-hover:bg-brand/20 transition-colors">
                <Search className="w-6 h-6 text-brand" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">J'ai perdu un objet</h3>
              <p className="text-slate-600 text-sm mb-6 min-h-[40px]">
                Signalez la perte d'un objet pour lancer la recherche automatique.
              </p>
              <Link to="/user/lost-object">
                <Button className="w-full justify-between group-hover:bg-brand-dark">
                  Déclarer une perte
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </Card>

          {/* Found Object Card */}
          <Card className="group relative overflow-hidden border-0 shadow-lg shadow-slate-200/50 bg-white hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
              <QrCode className="w-24 h-24 text-indigo-600" />
            </div>
            <div className="p-6">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mb-4 group-hover:bg-indigo-100 transition-colors">
                <QrCode className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">J'ai trouvé un objet</h3>
              <p className="text-slate-600 text-sm mb-6 min-h-[40px]">
                Aidez la communauté en signalant un objet trouvé via QR ou photo.
              </p>
              <Link to="/user/found-object">
                <Button className="w-full justify-between bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200">
                  Déclarer une trouvaille
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </Card>

           {/* My Declarations Card */}
           <Card className="group relative overflow-hidden border-0 shadow-lg shadow-slate-200/50 bg-white hover:shadow-xl transition-all duration-300 hover:-translate-y-1 lg:col-span-1 md:col-span-2 lg:row-span-1">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
              <ClipboardList className="w-24 h-24 text-orange-500" />
            </div>
            <div className="p-6">
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center mb-4 group-hover:bg-orange-100 transition-colors">
                <ClipboardList className="w-6 h-6 text-orange-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Suivi des dossiers</h3>
              <p className="text-slate-600 text-sm mb-6 min-h-[40px]">
                Consultez l'état de vos déclarations et les correspondances trouvées.
              </p>
              <Link to="/user/my">
                <Button variant="outline" className="w-full justify-between border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800 hover:border-orange-300">
                  Voir mes dossiers
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </Card>
        </div>

        {/* Secondary Actions / Info */}
        <div className="grid md:grid-cols-4 gap-6">
          <Link to="/user/lost-person" className="group md:col-span-1">
            <div className="h-full p-5 bg-red-50 rounded-2xl border border-red-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
              <div className="p-3 bg-white rounded-xl shadow-sm text-red-500 group-hover:scale-110 transition-transform">
                <UserX className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-red-700 transition-colors">Personne disparue</h3>
                <p className="text-xs text-slate-500 mt-1">Urgence et priorité haute</p>
              </div>
            </div>
          </Link>
          
          <Link to="/user/found-person" className="group md:col-span-1">
            <div className="h-full p-5 bg-green-50 rounded-2xl border border-green-100 flex items-center gap-4 hover:shadow-md transition-all duration-300">
              <div className="p-3 bg-white rounded-xl shadow-sm text-green-500 group-hover:scale-110 transition-transform">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-green-700 transition-colors">Personne trouvée</h3>
                <p className="text-xs text-slate-500 mt-1">Signaler une découverte</p>
              </div>
            </div>
          </Link>

          <div className="md:col-span-2 p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-bold mb-1">Besoin d'aide ?</h3>
              <p className="text-slate-300 text-sm">Consultez notre guide ou contactez le support en cas de problème.</p>
            </div>
            <Button variant="outline" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white hover:text-slate-900 backdrop-blur-sm whitespace-nowrap">
              Centre d'aide
            </Button>
          </div>
        </div>

      </div>
    </div>
  )
}
