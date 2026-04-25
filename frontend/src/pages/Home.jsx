import React from 'react'
import { Link } from 'react-router-dom'
import { Search, QrCode, UserX, ClipboardList, ShieldCheck, Zap, History } from 'lucide-react'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50/50">
      {/* Background Decor Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-brand/10 rounded-full blur-3xl -z-10 opacity-60 mix-blend-multiply filter pointer-events-none animate-pulse-slow"></div>
      <div className="absolute top-40 right-0 w-[600px] h-[600px] bg-blue-400/10 rounded-full blur-3xl -z-10 opacity-50 mix-blend-multiply filter pointer-events-none"></div>
      <div className="absolute -bottom-20 left-0 w-[600px] h-[600px] bg-indigo-400/10 rounded-full blur-3xl -z-10 opacity-50 mix-blend-multiply filter pointer-events-none"></div>

      <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24">
        
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/10 text-brand text-xs font-semibold uppercase tracking-wide mb-6">
            <span className="w-2 h-2 rounded-full bg-brand animate-pulse"></span>
            Nouvelle Génération
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
            Retrouvez ce qui compte <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand to-indigo-600">vraiment pour vous.</span>
          </h1>
          <p className="text-lg text-slate-600 mb-8 leading-relaxed">
            La plateforme intelligente qui connecte les objets perdus à leurs propriétaires grâce à l'IA et à la communauté. Rapide, simple et sécurisé.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/declare-found" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto shadow-lg shadow-brand/20 hover:shadow-brand/40 transition-all duration-300 transform hover:-translate-y-1">
                J’ai trouvé un objet
              </Button>
            </Link>
            <div className="flex gap-4 w-full sm:w-auto">
              <Link to="/login" className="flex-1 sm:flex-none">
                <Button variant="outline" size="lg" className="w-full bg-white/80 hover:bg-white backdrop-blur">Se connecter</Button>
              </Link>
              <Link to="/register" className="flex-1 sm:flex-none">
                <Button variant="outline" size="lg" className="w-full bg-white/80 hover:bg-white backdrop-blur">S’inscrire</Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-brand/10 to-indigo-300/10 blur-xl"></div>
            <img
              src="https://lnfound.com/wp-content/uploads/2025/07/1024x1024.png"
              alt="Application LostFinder sur mobile"
              className="relative rounded-3xl shadow-xl border border-slate-200"
            />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Retrouve ce qui t’appartient, grâce à la force de la communauté.</h2>
            <p className="text-slate-600 mb-6">
              Chaque déclaration d’objet trouvé aide à reconnecter des propriétaires à des objets essentiels. Notre système guide les personnes
              sur place pour signaler rapidement et anonymement, et alerte les propriétaires potentiels.
            </p>
            <p className="text-slate-600 mb-6">
              Scanne un QR de zone ou déclare en ligne. Plus il y a de signalements, plus la probabilité de retrouver l’objet augmente.
            </p>
            <div className="flex gap-4">
              <Link to="/declare-found">
                <Button className="shadow-brand/30">J’ai trouvé un objet</Button>
              </Link>
              <Link to="/lost-object">
                <Button variant="outline">J’ai perdu un objet</Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-start mb-24">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-3">Comment ça fonctionne ?</h2>
            <div className="space-y-6">
              <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-md">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-brand/10 text-brand">
                    <QrCode className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-1">Crée tes zones</h3>
                    <p className="text-slate-600 text-sm">
                      Les organisateurs définissent des zones par événement. Chaque zone possède un QR à afficher pour faciliter les signalements sur place.
                    </p>
                  </div>
                </div>
              </Card>
              <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-md">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-indigo-100 text-indigo-600">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-1">Imprime & colle</h3>
                    <p className="text-slate-600 text-sm">
                      Place les QR des zones aux entrées et points clés. En cas de découverte, il suffit de scanner pour être redirigé vers le bon formulaire.
                    </p>
                  </div>
                </div>
              </Card>
              <div className="flex gap-4">
                <Link to="/login">
                  <Button variant="outline">Configurer des zones</Button>
                </Link>
                <Link to="/admin/zones">
                  <Button variant="outline">Gérer les QR zones</Button>
                </Link>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-sky-200/20 to-indigo-300/20 blur-xl"></div>
            <img
              src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=1200&auto=format&fit=crop"
              alt="Scan QR code"
              className="relative rounded-3xl shadow-xl border border-slate-200"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
          <div className="grid grid-cols-3 gap-3">
            {[
              'https://lnfound.com/wp-content/uploads/2025/07/8.png',
              'https://lnfound.com/wp-content/uploads/2025/07/9.png',
              'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?q=80&w=800&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=800&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1516455207990-7a41ce80f7ee?q=80&w=800&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=800&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1516387938699-a93567ec168e?q=80&w=800&auto=format&fit=crop',
              'https://lnfound.com/wp-content/uploads/2025/07/14.png',
              'https://lnfound.com/wp-content/uploads/2023/07/logo-150x150-1.png'
            ].map((src, i) => (
              <img key={i} src={src} alt="Objet" className="rounded-xl h-28 w-full object-cover border border-slate-200" />
            ))}
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-3">C’est perdu, pas de panique !</h2>
            <p className="text-slate-600 mb-4">
              Déclare et suis les correspondances en temps réel. Notre équipe et la communauté t’aident à récupérer l’objet au bon endroit.
            </p>
            <ul className="text-slate-600 mb-6 space-y-2">
              <li>• Déclare la perte en quelques clics</li>
              <li>• Reçois les correspondances pertinentes</li>
              <li>• Coordonne la récupération avec le staff</li>
            </ul>
            <Link to="/lost-object">
              <Button className="shadow-brand/30">Déclarer une perte</Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-3">Vous êtes une entreprise ?</h2>
            <p className="text-slate-600 mb-4">
              Sécurisez le matériel de vos collaborateurs pendant vos événements. Configurez vos zones, affichez les QR et simplifiez le retour des objets.
            </p>
            <p className="text-slate-600 mb-6">
              Nous offrons une mise en place rapide et un accompagnement dédié pour vos besoins spécifiques.
            </p>
            <div className="flex gap-4">
              <Link to="/register">
                <Button>Demander une démo</Button>
              </Link>
              <Link to="/admin/events">
                <Button variant="outline">Gérer les événements</Button>
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-slate-200/20 to-indigo-300/20 blur-xl"></div>
            <img
              src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=80&w=1200&auto=format&fit=crop"
              alt="Entreprise en open-space"
              className="relative rounded-3xl shadow-xl border border-slate-200"
            />
          </div>
        </div>

        {/* Main Features Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-20">
          <Card className="group relative overflow-hidden border-0 shadow-xl shadow-slate-200/50 bg-white/80 backdrop-blur-sm p-8 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
              <Search className="w-32 h-32 text-brand" />
            </div>
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center mb-6 group-hover:bg-brand/20 transition-colors">
                <Search className="w-7 h-7 text-brand" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Objet Perdu ?</h3>
              <p className="text-slate-600 mb-6">
                Déclarez votre perte en quelques secondes. Notre algorithme de matching compare instantanément votre signalement avec notre base de données.
              </p>
              <Link to="/lost-object">
                <Button variant="outline" className="border-brand text-brand hover:bg-brand hover:text-white">
                  Déclarer une perte
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="group relative overflow-hidden border-0 shadow-xl shadow-slate-200/50 bg-white/80 backdrop-blur-sm p-8 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
             <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
              <QrCode className="w-32 h-32 text-indigo-600" />
            </div>
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6 group-hover:bg-indigo-100 transition-colors">
                <QrCode className="w-7 h-7 text-indigo-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Objet Trouvé ?</h3>
              <p className="text-slate-600 mb-6">
                Scannez un QR code de zone ou prenez une photo. L'IA analyse l'image pour identifier automatiquement l'objet et le catégoriser.
              </p>
              <Link to="/declare-found">
                <Button className="bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200">
                  Déclarer une trouvaille
                </Button>
              </Link>
            </div>
          </Card>
        </div>

        {/* Secondary Actions */}
        <div className="grid sm:grid-cols-3 gap-6">
          <Link to="/lost-person" className="group">
            <div className="h-full p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 hover:border-red-100">
              <div className="flex items-center gap-4 mb-3">
                <div className="p-2 rounded-lg bg-red-50 text-red-500 group-hover:bg-red-100 transition-colors">
                  <UserX className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-slate-900">Personne disparue</h3>
              </div>
              <p className="text-sm text-slate-500">Signalement prioritaire et diffusion d'alerte immédiate.</p>
            </div>
          </Link>

          <Link to="/my" className="group">
            <div className="h-full p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 hover:border-orange-100">
              <div className="flex items-center gap-4 mb-3">
                <div className="p-2 rounded-lg bg-orange-50 text-orange-500 group-hover:bg-orange-100 transition-colors">
                  <ClipboardList className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-slate-900">Suivi dossier</h3>
              </div>
              <p className="text-sm text-slate-500">Suivez l'avancement de vos déclarations en temps réel.</p>
            </div>
          </Link>

          <div className="h-full p-6 bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl text-white shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2 text-brand-light">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-sm font-semibold uppercase tracking-wider">Sécurisé</span>
              </div>
              <p className="text-sm text-slate-300">Vos données sont protégées et validées par notre équipe.</p>
            </div>
          </div>
        </div>

        {/* Stats / Trust */}
        <div className="mt-20 border-t border-slate-200 pt-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-slate-900 mb-1">98%</div>
              <div className="text-sm text-slate-500">Taux de succès</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900 mb-1">24h</div>
              <div className="text-sm text-slate-500">Délai moyen</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900 mb-1">IA</div>
              <div className="text-sm text-slate-500">Matching intelligent</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900 mb-1">Secure</div>
              <div className="text-sm text-slate-500">Vérifié par Staff</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
