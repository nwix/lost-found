import React, { useState } from 'react'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useNavigate, Link } from 'react-router-dom'
import { User, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', phone_number:'', password:'' })
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg('')
    try {
      const res = await fetch('http://localhost:8000/api/register', {
        method:'POST',
        headers:{ 'Content-Type':'application/json', 'Accept':'application/json' },
        body: JSON.stringify(form)
      })
      const j = await res.json()
      if (!res.ok) {
        setMsg(j.message || 'Erreur')
      } else {
        try {
          const redirect = await login(form.email, form.password)
          navigate(redirect || '/')
        } catch {
          navigate('/login')
        }
      }
    } catch {
      setMsg('Erreur réseau')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Créer un compte</h1>
          <p className="text-slate-600 mt-2">Rejoignez-nous pour commencer</p>
        </div>

        <Card className="p-8 shadow-xl border-slate-100">
          <form onSubmit={submit} className="space-y-6">
            <Input 
              label="Nom complet"
              placeholder="Votre nom" 
              value={form.name} 
              onChange={e=>setForm({...form, name:e.target.value})} 
              icon={User}
              required
            />
            
            <Input 
              label="Email"
              type="email" 
              placeholder="exemple@email.com" 
              value={form.email} 
              onChange={e=>setForm({...form, email:e.target.value})} 
              icon={Mail}
              required
            />
            
            <Input 
              label="Numéro de téléphone"
              type="tel"
              inputMode="numeric"
              placeholder="Ex: 212612345678" 
              value={form.phone_number} 
              onChange={e=>setForm({...form, phone_number:e.target.value})} 
              icon={User}
              required
            />
            
            <Input 
              label="Mot de passe"
              type="password" 
              placeholder="••••••••" 
              value={form.password} 
              onChange={e=>setForm({...form, password:e.target.value})} 
              icon={Lock}
              required
            />

            {msg && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-100">
                {msg}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading} size="lg">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Inscription...
                </>
              ) : (
                <>
                  S'inscrire
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center text-sm text-slate-600">
            Déjà un compte ?{' '}
            <Link to="/login" className="font-semibold text-brand hover:text-brand-dark hover:underline">
              Se connecter
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
