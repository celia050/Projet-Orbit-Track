import { useEffect, useState } from 'react'
import { LoginForm, RegisterForm } from './auth/AuthForms'
import { useAuth } from './auth/useAuth'
import ArticleDuJour from './components/ArticleDuJour'
import AdminArticles from './components/AdminArticles'
import Sidebar, { type NavigationPage } from './components/Sidebar'
import HomePage from './components/HomePage'
import WeatherPage from './planning/WeatherPage'
import CalendarPage from './planning/CalendarPage'
import EventsPage from './events/EventsPage'
import { AlertsPage } from './sorties/AlertsPage'
import { ForumView } from './sorties/ForumView'
import { NotificationsPage } from './sorties/NotificationsPage'
import { OutingsPage } from './sorties/OutingsPage'
import { fetchUnreadCount, type Outing } from './sorties/api'
import './App.css'
import './Interface.css'

type AuthMode = 'login' | 'register' | null

/** Le nombre de notifications non lues est rafraîchi toutes les minutes. */
const UNREAD_REFRESH_MS = 60_000

function App() {
  const { user, loading, isAdmin, logout } = useAuth()
  const [mode, setMode] = useState<AuthMode>(null)
  const [page, setPage] = useState<NavigationPage>('home')
  const [calendarDay, setCalendarDay] = useState('')

  // Sortie dont le forum est ouvert (feature 8).
  const [forumOuting, setForumOuting] = useState<Outing | null>(null)
  const [unread, setUnread] = useState(0)
  const [unreadKey, setUnreadKey] = useState(0)

  useEffect(() => {
    if (!user) return
    let cancelled = false

    const refresh = () => {
      fetchUnreadCount()
        .then((result) => {
          if (!cancelled) setUnread(result.count)
        })
        .catch(() => {
          /* la pastille n'est pas indispensable */
        })
    }

    refresh()
    const timer = window.setInterval(refresh, UNREAD_REFRESH_MS)

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [user, unreadKey])

  function go(next: NavigationPage) {
    setCalendarDay('')
    setPage(next)
    setForumOuting(null)
    setMode(null)
  }

  function handleLogout() {
    logout()
    setUnread(0)
    go('home')
  }

  const showPages = user !== null || mode === null

  return (
    <div className="app-layout">
      {!loading && (
        <Sidebar
          page={page}
          onNavigate={go}
          userName={user?.displayName}
          isAdmin={isAdmin}
          unread={user ? unread : 0}
          onLogin={() => setMode('login')}
          onRegister={() => setMode('register')}
          onLogout={handleLogout}
        />
      )}

      <main className="content app-content">
        {loading ? (
          <p>Chargement...</p>
        ) : (
          <>
            {!user && mode === 'login' && (
              <LoginForm
                onSuccess={() => setMode(null)}
                onSwitch={() => setMode('register')}
              />
            )}

            {!user && mode === 'register' && (
              <RegisterForm
                onSuccess={() => setMode(null)}
                onSwitch={() => setMode('login')}
              />
            )}

            {/* Page d'accueil */}
            {showPages && page === 'home' && (
              <HomePage
                onNavigate={go}
                isAuthenticated={user !== null}
                onLogin={() => setMode('login')}
              />
            )}

            {/* Phénomènes astronomiques */}
            {showPages && page === 'events' && (
              <EventsPage onOpenCalendar={day => {
                go('calendar')
                setCalendarDay(day)
              }} />
            )}

            {showPages && page === 'weather' && <WeatherPage />}
            {showPages && user && page === 'calendar' && <CalendarPage initialDay={calendarDay} />}
            {/* Notifications */}
            {showPages && user && page === 'notifications' && (
              <NotificationsPage
                onUnreadChange={() => setUnreadKey((k) => k + 1)}
              />
            )}

            {/* Alertes */}
            {showPages && user && page === 'alerts' && (
              <AlertsPage />
            )}

            {/* Sorties, carte et forum */}
            {showPages && page === 'outings' &&
              (user && forumOuting ? (
                <ForumView
                  outing={forumOuting}
                  onBack={() => setForumOuting(null)}
                />
              ) : (
                <OutingsPage
                  onLoginRequired={() => setMode('login')}
                  onOpenForum={setForumOuting}
                />
              ))}

            {/* Feature 15 : Article du jour */}
            {showPages && page === 'articles' && (
              <ArticleDuJour />
            )}

            {/* Gestion des articles réservée aux administrateurs */}
            {showPages && user && isAdmin && page === 'admin' && (
              <AdminArticles />
            )}

            {/* Retour à l'accueil si la page nécessite une autorisation */}
            {showPages &&
              ((!user && (page === 'notifications' || page === 'alerts' || page === 'calendar')) ||
                (page === 'admin' && (!user || !isAdmin))) && (
                <HomePage
                  onNavigate={go}
                  isAuthenticated={user !== null}
                  onLogin={() => setMode('login')}
                />
              )}
          </>
        )}
      </main>
    </div>
  )
}

export default App
