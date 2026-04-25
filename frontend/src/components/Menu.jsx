import React, { useEffect, useState, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Button from './ui/Button.jsx'
import { LogOut, Menu as MenuIcon, X, Bell, AlertTriangle, PackageCheck, PackageSearch, ChevronDown } from 'lucide-react'

export default function Menu() {
  const { token, role: ctxRole, logout } = useAuth()
  const [items, setItems] = useState([])
  const [role, setRole] = useState(ctxRole)
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const [notifCount, setNotifCount] = useState(0)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifList, setNotifList] = useState([])
  const [notifLoading, setNotifLoading] = useState(false)

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    fetch('http://localhost:8000/api/menu', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(async (r) => {
      const j = await r.json()
      if (r.ok) {
        setItems(j.items || [])
        setRole(j.role)
      }
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })
  }, [token])

  // Poll urgent notifications count for admin
  useEffect(() => {
    let timer
    let canceled = false
    async function poll() {
      if (!token || role !== 'admin') return
      try {
        const res = await fetch('http://localhost:8000/api/admin/notifications?urgent=1', {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (res.ok) {
          const list = await res.json()
          if (!canceled) setNotifCount(Array.isArray(list) ? list.length : 0)
        }
      } catch {}
      timer = setTimeout(poll, 5000)
    }
    poll()
    return () => {
      canceled = true
      if (timer) clearTimeout(timer)
    }
  }, [token, role])

  const toggleNotifications = async () => {
    if (role !== 'admin') return
    const nextOpen = !notifOpen
    setNotifOpen(nextOpen)
    if (nextOpen) {
      setNotifLoading(true)
      try {
        const res = await fetch('http://localhost:8000/api/admin/notifications', {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (res.ok) {
          const list = await res.json()
          const sorted = Array.isArray(list) ? list.sort((a, b) => {
            const u = (b.urgent === true) - (a.urgent === true)
            if (u !== 0) return u
            return new Date(b.created_at) - new Date(a.created_at)
          }).slice(0, 10) : []
          setNotifList(sorted)
        } else {
          setNotifList([])
        }
      } catch {
        setNotifList([])
      } finally {
        setNotifLoading(false)
      }
    }
  }

  const handleLogout = async () => {
    await logout()
    window.location.href = '/login'
  }

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  if (loading) return null

  const visibleItems = items.filter(i => !i.action)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white shadow-brand/20 group-hover:bg-brand-dark transition-colors">
                 <span className="absolute inline-flex h-full w-full animate-ping rounded-lg bg-brand opacity-20"></span>
                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">Lost<span className="text-brand">#</span></span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          {!token ? (
            <div className="hidden md:flex items-center gap-4">
              <Link to="/login">
                <Button variant="ghost" size="sm">Se connecter</Button>
              </Link>
              <Link to="/register">
                <Button variant="outline" size="sm">S’inscrire</Button>
              </Link>
              <Link to="/declare-found">
                <Button size="sm" className="shadow-brand/20">J’ai trouvé un objet</Button>
              </Link>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-6">
              <nav className="flex items-center gap-1">
                
                {visibleItems.length > 0 ? (
                  visibleItems.map((item, idx) => (
                    <NavItem key={idx} item={item} currentPath={location.pathname} />
                  ))
                ) : (
                  <Link to="/" className="px-3 py-2 rounded-md text-sm font-medium text-slate-600 hover:text-brand hover:bg-slate-50">
                    Accueil
                  </Link>
                )}
              </nav>
              
              <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
                {role === 'admin' && (
                  <div className="relative">
                    <button onClick={toggleNotifications} className="relative inline-flex items-center justify-center p-2 rounded-lg hover:bg-slate-100">
                      <Bell className="w-5 h-5 text-slate-700" />
                      {notifCount > 0 && (
                        <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none rounded-full bg-red-600 text-white">
                          {notifCount}
                        </span>
                      )}
                    </button>
                    {notifOpen && (
                      <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-lg shadow-xl z-50">
                        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                          <div className="font-semibold text-slate-900">Notifications</div>
                          <Link to="/admin/event-reports" className="text-xs text-primary-600 hover:text-primary-700 font-medium">Voir tout</Link>
                        </div>
                        <div className="max-h-96 overflow-auto">
                          {notifLoading ? (
                            <div className="px-4 py-6 text-center text-slate-500">Chargement...</div>
                          ) : notifList.length === 0 ? (
                            <div className="px-4 py-6 text-center text-slate-500">Aucune notification</div>
                          ) : (
                            notifList.map(n => {
                              let Icon = PackageSearch
                              let color = 'text-slate-600'
                              let bg = 'bg-slate-50'
                              if (n.type === 'lost_person') {
                                Icon = AlertTriangle
                                color = 'text-red-600'
                                bg = 'bg-red-50'
                              } else if (n.type === 'found_object') {
                                Icon = PackageCheck
                                color = 'text-blue-600'
                                bg = 'bg-blue-50'
                              } else if (n.type === 'lost_object') {
                                Icon = PackageSearch
                                color = 'text-red-600'
                                bg = 'bg-red-50'
                              }
                              return (
                                <div key={n.id} className="px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-3">
                                  <div className={`p-2 rounded-lg ${bg}`}>
                                    <Icon className={`w-4 h-4 ${color}`} />
                                  </div>
                                  <div className="flex-1">
                                    <div className="text-sm font-medium text-slate-900">{n.message || 'Notification'}</div>
                                    <div className="text-xs text-slate-500">{new Date(n.created_at).toLocaleString('fr-FR')}</div>
                                  </div>
                                  {n.urgent && (
                                    <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-semibold">Urgent</span>
                                  )}
                                </div>
                              )
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {role && (
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 capitalize">
                    {role}
                  </span>
                )}
                {items.find(i => i.action === 'logout') && (
                  <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-500 hover:text-red-600 hover:bg-red-50">
                    <LogOut className="w-4 h-4 mr-2" />
                    Déconnexion
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md p-2 text-slate-700 hover:bg-slate-100 focus:outline-none"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <MenuIcon className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="space-y-1 px-4 py-3">
            {!token ? (
              <>
                <Link to="/login" className="block">
                  <Button variant="ghost" className="w-full justify-start">Se connecter</Button>
                </Link>
                <Link to="/register" className="block">
                  <Button variant="ghost" className="w-full justify-start">S’inscrire</Button>
                </Link>
                <Link to="/declare-found" className="block">
                  <Button className="w-full justify-start">J’ai trouvé un objet</Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/pricing" className="block">
                   <Button variant="ghost" className={`w-full justify-start ${location.pathname === '/pricing' ? 'bg-slate-100 text-brand font-semibold' : ''}`}>
                     Tarifs
                   </Button>
                </Link>
                {visibleItems.map((i, idx) => {
                   if (i.children) {
                      return (
                        <div key={idx} className="space-y-1 pt-2">
                           <div className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">{i.label}</div>
                           {i.children.map((child, cIdx) => {
                               const path = mapBackendPathToFrontend(child.path)
                               if (!path) return null
                               const isActive = location.pathname === path
                               return (
                                 <Link key={cIdx} to={path} className="block pl-4">
                                    <Button variant="ghost" className={`w-full justify-start ${isActive ? 'bg-slate-100 text-brand font-semibold' : ''}`}>
                                      {child.label}
                                    </Button>
                                 </Link>
                               )
                           })}
                        </div>
                      )
                   }
                   const path = mapBackendPathToFrontend(i.path)
                   if (!path) return null
                   return (
                     <Link key={idx} to={path} className="block">
                        <Button variant="ghost" className={`w-full justify-start ${location.pathname === path ? 'bg-slate-100 text-brand font-semibold' : ''}`}>
                          {i.label}
                        </Button>
                     </Link>
                   )
                })}
                <div className="border-t border-slate-100 my-2 pt-2">
                   <Button variant="ghost" className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700" onClick={handleLogout}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Déconnexion
                   </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

function NavItem({ item, currentPath }) {
  if (item.children) {
    return <NavDropdown item={item} currentPath={currentPath} />
  }
  const path = mapBackendPathToFrontend(item.path)
  if (!path) return null
  const isActive = currentPath === path
  
  return (
    <Link 
      to={path}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        isActive 
          ? 'bg-brand/10 text-brand' 
          : 'text-slate-600 hover:text-brand hover:bg-slate-50'
      }`}
    >
      {item.label}
    </Link>
  )
}

function NavDropdown({ item, currentPath }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [dropdownRef])

  const isActive = item.children?.some(child => mapBackendPathToFrontend(child.path) === currentPath)

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
          isActive || isOpen
            ? 'bg-brand/10 text-brand'
            : 'text-slate-600 hover:text-brand hover:bg-slate-50'
        }`}
      >
        {item.label}
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && (
        <div className="absolute left-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50 overflow-hidden">
          <div className="py-1" role="menu" aria-orientation="vertical">
            {item.children.map((child, idx) => {
               const path = mapBackendPathToFrontend(child.path)
               if (!path) return null
               const isChildActive = currentPath === path
               return (
                  <Link
                    key={idx}
                    to={path}
                    className={`block px-4 py-2 text-sm transition-colors ${
                      isChildActive 
                        ? 'bg-slate-50 text-brand font-medium' 
                        : 'text-slate-700 hover:bg-slate-50 hover:text-brand'
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    {child.label}
                  </Link>
               )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function mapBackendPathToFrontend(p) {
  switch (p) {
    case '/admin': return '/admin'
    case '/staff': return '/staff'
    case '/user': return '/user'
    case '/matches': return '/staff/matches'
    case '/zones/create': return '/admin/zones'
    case '/zones/qrcode': return '/admin/zones'
    case '/lost': return '/user/lost-object'
    case '/found': return '/user/found-object'
    case '/lost-person': return '/user/lost-person'
    case '/found-person': return '/user/found-person'
    case '/bracelets': return '/user/bracelets'
    case '/user/my': return '/user/my'
    default: return p?.startsWith('/') ? p : null
  }
}
