import {
  Planet,
  CloudSun,
  Calendar,
  House,
  Compass,
  UsersThree,
  Newspaper,
  Bell,
  Alarm,
  ShieldCheck,
  UserCircle,
  SignOut,
  SignIn,
  UserPlus,
  List,
  X,
} from '@phosphor-icons/react'
import { useState } from 'react'
import './Sidebar.css'

export type NavigationPage =
  | 'weather'
  | 'calendar'
  | 'home'
  | 'events'
  | 'outings'
  | 'articles'
  | 'notifications'
  | 'alerts'
  | 'admin'

interface SidebarProps {
  page: NavigationPage
  onNavigate: (page: NavigationPage) => void
  userName?: string
  isAdmin: boolean
  unread: number
  onLogin: () => void
  onRegister: () => void
  onLogout: () => void
}

export default function Sidebar({
  page,
  onNavigate,
  userName,
  isAdmin,
  unread,
  onLogin,
  onRegister,
  onLogout,
}: SidebarProps) {
  const [open, setOpen] = useState(false)

  const navigation = [
    { id: 'home', label: 'Accueil', icon: House },
    { id: 'events', label: 'Phénomènes astronomiques', icon: Compass },
    { id: 'outings', label: 'Sorties et carte', icon: UsersThree },
    { id: 'weather', label: 'Météo astronomique', icon: CloudSun },
    { id: 'articles', label: 'Articles', icon: Newspaper },
  ] as const

  const personal = [
    { id: 'calendar', label: 'Mon calendrier', icon: Calendar },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'alerts', label: 'Mes alertes', icon: Alarm },
  ] as const

  function navigate(next: NavigationPage) {
    onNavigate(next)
    setOpen(false)
  }

  return (
    <>
      <button
        className="mobile-menu"
        type="button"
        aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={26} /> : <List size={26} />}
      </button>

      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <button
          className="sidebar-logo"
          type="button"
          onClick={() => navigate('home')}
        >
          <div className="logo-icon">
            <Planet size={34} weight="duotone" />
          </div>

          <div>
            <strong>ORBIT <span>TRACK</span></strong>
            <small>Explore the universe</small>
          </div>
        </button>

        <nav className="sidebar-nav" aria-label="Navigation principale">
          <p className="sidebar-label">Navigation</p>

          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`sidebar-link ${page === id ? 'active' : ''}`}
              aria-current={page === id ? 'page' : undefined}
              onClick={() => navigate(id)}
            >
              <Icon size={23} weight="duotone" />
              <span>{label}</span>
            </button>
          ))}

          {userName && (
            <>
              <p className="sidebar-label">Espace personnel</p>

              {personal.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`sidebar-link ${page === id ? 'active' : ''}`}
                  aria-current={page === id ? 'page' : undefined}
                  onClick={() => navigate(id)}
                >
                  <Icon size={23} weight="duotone" />
                  <span>{label}</span>

                  {id === 'notifications' && unread > 0 && (
                    <span className="sidebar-counter">{unread}</span>
                  )}
                </button>
              ))}
            </>
          )}

          {userName && isAdmin && (
            <>
              <p className="sidebar-label">Administration</p>

              <button
                type="button"
                className={`sidebar-link ${page === 'admin' ? 'active' : ''}`}
                aria-current={page === 'admin' ? 'page' : undefined}
                onClick={() => navigate('admin')}
              >
                <ShieldCheck size={23} weight="duotone" />
                <span>Gestion des articles</span>
              </button>
            </>
          )}
        </nav>

        <div className="sidebar-account">
          {userName ? (
            <>
              <div className="sidebar-profile">
                <UserCircle size={38} weight="duotone" />
                <div>
                  <strong>{userName}</strong>
                  <small>{isAdmin ? 'Administrateur' : 'Observateur'}</small>
                </div>
              </div>

              <button
                className="sidebar-link"
                type="button"
                onClick={() => {
                  onLogout()
                  setOpen(false)
                }}
              >
                <SignOut size={22} />
                <span>Déconnexion</span>
              </button>
            </>
          ) : (
            <>
              <button
                className="sidebar-link"
                type="button"
                onClick={() => {
                  onLogin()
                  setOpen(false)
                }}
              >
                <SignIn size={22} />
                <span>Se connecter</span>
              </button>

              <button
                className="sidebar-link register-link"
                type="button"
                onClick={() => {
                  onRegister()
                  setOpen(false)
                }}
              >
                <UserPlus size={22} />
                <span>Créer un compte</span>
              </button>
            </>
          )}
        </div>
      </aside>
    </>
  )
}
