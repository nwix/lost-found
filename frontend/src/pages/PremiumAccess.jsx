import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { Radio, QrCode, CreditCard, ArrowRight, CheckCircle } from 'lucide-react';

export default function PremiumAccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const planType = searchParams.get('plan') || 'bracelet'; // 'bracelet' or 'labels'

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    quantity: 1,
    deliveryMethod: 'pickup', // pickup or delivery
    address: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStep(2);
    // Simulate API call
    setTimeout(() => {
      setStep(3);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {planType === 'bracelet' ? 'Configuration Bracelet RFID' : 'Commande Étiquettes QR'}
        </h1>
        <p className="mt-4 text-lg text-slate-500">
          {planType === 'bracelet' 
            ? 'Sécurisez vos proches avec nos bracelets connectés' 
            : 'Protégez vos objets de valeur avec nos étiquettes intelligentes'}
        </p>
      </div>

      {step === 1 && (
        <div className="grid gap-8 md:grid-cols-3">
          {/* Plan Summary */}
          <div className="md:col-span-1">
            <Card className="p-6 h-full bg-slate-50 border-slate-200">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white shadow-sm mb-4 mx-auto">
                {planType === 'bracelet' ? (
                  <Radio className="w-6 h-6 text-brand" />
                ) : (
                  <QrCode className="w-6 h-6 text-blue-600" />
                )}
              </div>
              <h3 className="text-lg font-semibold text-center text-slate-900 mb-2">
                {planType === 'bracelet' ? 'Pack Sécurité Personne' : 'Pack Sécurité Objet'}
              </h3>
              <ul className="space-y-3 mt-6 text-sm text-slate-600">
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5" />
                  <span>Activation immédiate</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5" />
                  <span>Support prioritaire 24/7</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5" />
                  <span>Remplacement gratuit</span>
                </li>
              </ul>
              <div className="mt-8 pt-6 border-t border-slate-200">
                <div className="flex justify-between items-end">
                  <span className="text-sm text-slate-500">Total estimé</span>
                  <span className="text-2xl font-bold text-slate-900">
                    {planType === 'bracelet' ? '150 MAD' : '50 MAD'}
                  </span>
                </div>
              </div>
            </Card>
          </div>

          {/* Form */}
          <div className="md:col-span-2">
            <Card className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nom complet</label>
                    <Input 
                      name="name" 
                      value={formData.name} 
                      onChange={handleInputChange} 
                      required 
                      placeholder="Votre nom"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                    <Input 
                      name="email" 
                      type="email"
                      value={formData.email} 
                      onChange={handleInputChange} 
                      required 
                      placeholder="votre@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Téléphone</label>
                    <Input 
                      name="phone" 
                      value={formData.phone} 
                      onChange={handleInputChange} 
                      required 
                      placeholder="+212 6..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Quantité</label>
                    <Input 
                      name="quantity" 
                      type="number" 
                      min="1" 
                      max="10"
                      value={formData.quantity} 
                      onChange={handleInputChange} 
                      required 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mode de récupération</label>
                  <Select 
                    name="deliveryMethod" 
                    value={formData.deliveryMethod} 
                    onChange={handleInputChange}
                  >
                    <option value="pickup">Retrait sur place (au stand)</option>
                    <option value="delivery">Livraison à domicile (+20 MAD)</option>
                  </Select>
                </div>

                {formData.deliveryMethod === 'delivery' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Adresse de livraison</label>
                    <Input 
                      name="address" 
                      value={formData.address} 
                      onChange={handleInputChange} 
                      required 
                      placeholder="Votre adresse complète"
                    />
                  </div>
                )}

                <div className="pt-4">
                  <Button type="submit" className="w-full flex justify-center items-center" size="lg">
                    Passer au paiement <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </div>
      )}

      {step === 2 && (
        <Card className="max-w-md mx-auto p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold mb-2">Traitement en cours...</h2>
          <p className="text-slate-500">Veuillez patienter pendant que nous sécurisons votre commande.</p>
        </Card>
      )}

      {step === 3 && (
        <Card className="max-w-md mx-auto p-8 text-center">
          <div className="rounded-full bg-green-100 p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Commande confirmée !</h2>
          <p className="text-slate-500 mb-6">
            Merci pour votre confiance. Vous recevrez un email de confirmation avec les détails de votre {planType === 'bracelet' ? 'bracelet' : 'pack d\'étiquettes'}.
          </p>
          <div className="space-y-3">
            <Button onClick={() => navigate('/')} variant="outline" className="w-full">
              Retour à l'accueil
            </Button>
            <Button onClick={() => window.print()} variant="ghost" className="w-full">
              Télécharger le reçu
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
