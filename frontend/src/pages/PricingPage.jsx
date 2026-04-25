import React from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { Check, Shield, QrCode, Radio } from 'lucide-react'

export default function PricingPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-extrabold text-slate-900 sm:text-5xl sm:tracking-tight lg:text-6xl">
          Nos Plans Premium
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-500">
          Choisissez la solution adaptée à vos besoins de sécurité pour vos proches et vos objets de valeur.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 max-w-5xl mx-auto">
        {/* Bracelet RFID Premium */}
        <Card className="flex flex-col p-8 relative overflow-hidden border-2 border-brand/10 hover:border-brand/30 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Radio className="w-32 h-32 text-brand" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-slate-900">Bracelet RFID Premium</h3>
            <p className="mt-2 text-slate-500">Pour enfants & personnes vulnérables</p>
            <div className="mt-4 flex items-baseline text-slate-900">
              <span className="text-4xl font-extrabold tracking-tight">10–20 MAD</span>
              <span className="ml-1 text-xl font-semibold text-slate-500">/ événement</span>
            </div>

            <ul className="mt-8 space-y-4">
              {[
                'Attribution du bracelet à l’entrée',
                'Association bracelet ↔ identifiant sécurisé',
                'Scan rapide par le staff',
                'Alerte prioritaire automatique',
                'Historique des scans',
                'Pas de géolocalisation continue (Respect de la vie privée)'
              ].map((feature) => (
                <li key={feature} className="flex items-start">
                  <div className="flex-shrink-0">
                    <Check className="h-6 w-6 text-green-500" aria-hidden="true" />
                  </div>
                  <p className="ml-3 text-base text-slate-700">{feature}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8">
            <Button className="w-full" size="lg" onClick={() => navigate('/premium-access?plan=bracelet')}>
              Choisir ce plan
            </Button>
          </div>
        </Card>

        {/* Étiquettes QR Code */}
        <Card className="flex flex-col p-8 relative overflow-hidden border-2 border-blue-500/10 hover:border-blue-500/30 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <QrCode className="w-32 h-32 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-slate-900">Étiquettes QR Code</h3>
            <p className="mt-2 text-slate-500">Enregistrement préventif des objets</p>
            <div className="mt-4 flex items-baseline text-slate-900">
              <span className="text-4xl font-extrabold tracking-tight">20–30 MAD</span>
              <span className="ml-1 text-xl font-semibold text-slate-500">/ pack</span>
            </div>

            <ul className="mt-8 space-y-4">
              {[
                'Enregistrement des objets personnels',
                'Génération d’un ID sécurisé et QR Code unique',
                'Impression sur étiquette ou sticker',
                'Scan du QR par un tiers : formulaire anonyme',
                'Aucun contact personnel visible',
                'Notification instantanée au propriétaire'
              ].map((feature) => (
                <li key={feature} className="flex items-start">
                  <div className="flex-shrink-0">
                    <Check className="h-6 w-6 text-green-500" aria-hidden="true" />
                  </div>
                  <p className="ml-3 text-base text-slate-700">{feature}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8">
            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white" size="lg" onClick={() => navigate('/premium-access?plan=labels')}>
              Commander un pack
            </Button>
          </div>
        </Card>
      </div>

      <div className="mt-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Pourquoi choisir nos solutions Premium ?</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-brand text-white mb-4">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-medium text-slate-900">Sécurité Maximale</h3>
            <p className="mt-2 text-base text-slate-500">
              Nos identifiants sécurisés garantissent que vos informations personnelles restent protégées.
            </p>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-brand text-white mb-4">
              <QrCode className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-medium text-slate-900">Facilité d'utilisation</h3>
            <p className="mt-2 text-base text-slate-500">
              Des solutions simples à mettre en place et à utiliser pour tous.
            </p>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-brand text-white mb-4">
              <Radio className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-medium text-slate-900">Réactivité</h3>
            <p className="mt-2 text-base text-slate-500">
              Soyez notifié instantanément en cas de scan ou d'incident.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
