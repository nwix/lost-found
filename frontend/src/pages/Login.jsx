import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()
  const { login } = useAuth()

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg('')
    try {
      const url = await login(email, password)
      nav(mapRedirect(url))
    } catch (err) {
      setMsg(err.message || 'Erreur de connexion au serveur')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Bienvenue</h1>
          <p className="text-slate-600 mt-2">Connectez-vous à votre compte</p>
        </div>

        <Card className="p-8 shadow-xl border-slate-100">
          <form onSubmit={submit} className="space-y-6">
            <Input 
              label="Email"
              type="email"
              placeholder="exemple@email.com" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              icon={Mail}
              required
            />
            
            <div className="space-y-1">
              <Input 
                label="Mot de passe"
                type="password" 
                placeholder="••••••••" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                icon={Lock}
                required
              />
              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-xs font-medium text-brand hover:text-brand-dark">
                  Mot de passe oublié ?
                </Link>
              </div>
            </div>

            {msg && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-100">
                {msg}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading} size="lg">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Connexion...
                </>
              ) : (
                <>
                  Se connecter
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center text-sm text-slate-600">
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-semibold text-brand hover:text-brand-dark hover:underline">
              Créer un compte
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}

function mapRedirect(url) {
  switch (url) {
    case '/staff': return '/staff'
    case '/user': return '/user'
    default: return url || '/'
  }
}
