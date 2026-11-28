// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from './auth/authContext'
import type { User } from './auth/api'
import type { Outing } from './sorties/api'
import App from './App'

const { fetchUnreadCount } = vi.hoisted(() => ({
  fetchUnreadCount: vi.fn(),
}))

vi.mock('./sorties/api', () => ({ fetchUnreadCount }))

const outing: Outing = {
  eventId: 1,
  name: 'Observation de Mars',
  type: 'PLANET_OBSERVATION',
  startAt: '2030-01-01T20:00:00Z',
  endAt: '2030-01-01T22:00:00Z',
  status: 'SCHEDULED',
  visibilityZone: 'France',
  participantCount: 2,
  participating: true,
}

vi.mock('./components/HomePage', () => ({
  default: ({ onLogin }: { onLogin: () => void }) => (
    <div>
      <h1>Page accueil</h1>
      <button onClick={onLogin}>Connexion accueil</button>
    </div>
  ),
}))

vi.mock('./events/EventsPage', () => ({
  default: () => <h1>Page phénomènes astronomiques</h1>,
}))

vi.mock('./components/ArticleDuJour', () => ({
  default: () => <h1>Article du jour</h1>,
}))

vi.mock('./components/AdminArticles', () => ({
  default: () => <h1>Administration articles</h1>,
}))

vi.mock('./sorties/AlertsPage', () => ({
  AlertsPage: () => <h1>Page alertes</h1>,
}))

vi.mock('./sorties/NotificationsPage', () => ({
  NotificationsPage: ({ onUnreadChange }: {
    onUnreadChange: () => void
  }) => (
    <div>
      <h1>Page notifications</h1>
      <button onClick={onUnreadChange}>Actualiser notifications</button>
    </div>
  ),
}))

vi.mock('./sorties/OutingsPage', () => ({
  OutingsPage: ({ onLoginRequired, onOpenForum }: {
    onLoginRequired: () => void
    onOpenForum: (outing: Outing) => void
  }) => (
    <div>
      <h1>Page sorties</h1>
      <button onClick={onLoginRequired}>Participer</button>
      <button onClick={() => onOpenForum(outing)}>Ouvrir forum</button>
    </div>
  ),
}))

vi.mock('./sorties/ForumView', () => ({
  ForumView: ({ onBack }: { onBack: () => void }) => (
    <div>
      <h1>Page forum</h1>
      <button onClick={onBack}>Retour sorties</button>
    </div>
  ),
}))

vi.mock('./auth/AuthForms', () => ({
  LoginForm: ({ onSuccess, onSwitch }: {
    onSuccess: () => void
    onSwitch: () => void
  }) => (
    <div>
      <h1>Formulaire connexion</h1>
      <button onClick={onSuccess}>Valider connexion</button>
      <button onClick={onSwitch}>Vers inscription</button>
    </div>
  ),
  RegisterForm: ({ onSuccess, onSwitch }: {
    onSuccess: () => void
    onSwitch: () => void
  }) => (
    <div>
      <h1>Formulaire inscription</h1>
      <button onClick={onSuccess}>Valider inscription</button>
      <button onClick={onSwitch}>Vers connexion</button>
    </div>
  ),
}))

const member: User = {
  id: 1,
  email: 'test@example.com',
  displayName: 'Observateur test',
  role: 'USER',
  createdAt: '2026-01-01T00:00:00Z',
}

function auth(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    user: null,
    loading: false,
    isAdmin: false,
    login: vi.fn().mockResolvedValue(undefined),
    register: vi.fn().mockResolvedValue(undefined),
    logout: vi.fn(),
    ...overrides,
  }
}

function tree(value: AuthContextValue) {
  return (
    <AuthContext.Provider value={value}>
      <App />
    </AuthContext.Provider>
  )
}

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole('button', { name }))
}

describe('Navigation Orbit Track', () => {
  beforeEach(() => {
    fetchUnreadCount.mockReset()
    fetchUnreadCount.mockResolvedValue({ count: 3 })
  })

  afterEach(() => {
    cleanup()
  })

  it('affiche le chargement initial', () => {
    render(tree(auth({ loading: true })))
    expect(screen.getByText('Chargement...')).toBeInTheDocument()
    expect(screen.queryByText('Accueil')).not.toBeInTheDocument()
  })

  it('permet au visiteur de consulter les pages publiques', () => {
    render(tree(auth()))
    expect(screen.getByText('Page accueil')).toBeInTheDocument()

    click('Sorties et carte')
    expect(screen.getByText('Page sorties')).toBeInTheDocument()

    click('Articles')
    expect(screen.getByText('Article du jour')).toBeInTheDocument()

    click('Accueil')
    expect(screen.getByText('Page accueil')).toBeInTheDocument()
    expect(screen.queryByText('Mes alertes')).not.toBeInTheDocument()
    expect(screen.queryByText('Gestion des articles')).not.toBeInTheDocument()
  })

  it('permet au visiteur de consulter les phénomènes astronomiques', () => {
    render(tree(auth()))

    click('Phénomènes astronomiques')
    expect(screen.getByRole('heading', {
      name: 'Page phénomènes astronomiques',
    })).toBeInTheDocument()

    expect(screen.queryByText('Page accueil')).not.toBeInTheDocument()

    expect(screen.getByRole('button', {
      name: 'Phénomènes astronomiques',
    })).toHaveAttribute('aria-current', 'page')

    click('Sorties et carte')
    expect(screen.getByText('Page sorties')).toBeInTheDocument()
    expect(screen.queryByText('Page phénomènes astronomiques')).not.toBeInTheDocument()

    click('Accueil')
    expect(screen.getByText('Page accueil')).toBeInTheDocument()
  })

  it('permet de basculer entre connexion et inscription', () => {
    render(tree(auth()))

    click('Se connecter')
    expect(screen.getByText('Formulaire connexion')).toBeInTheDocument()
    expect(screen.queryByText('Page accueil')).not.toBeInTheDocument()

    click('Vers inscription')
    expect(screen.getByText('Formulaire inscription')).toBeInTheDocument()

    click('Vers connexion')
    expect(screen.getByText('Formulaire connexion')).toBeInTheDocument()

    click('Valider connexion')
    expect(screen.getByText('Page accueil')).toBeInTheDocument()

    click('Créer un compte')
    expect(screen.getByText('Formulaire inscription')).toBeInTheDocument()

    click('Valider inscription')
    expect(screen.getByText('Page accueil')).toBeInTheDocument()
  })

  it('demande une connexion depuis accueil ou participation', () => {
    render(tree(auth()))

    click('Connexion accueil')
    expect(screen.getByText('Formulaire connexion')).toBeInTheDocument()

    click('Sorties et carte')
    click('Participer')
    expect(screen.getByText('Formulaire connexion')).toBeInTheDocument()
  })

  it('affiche les notifications et les alertes du membre', async () => {
    render(tree(auth({ user: member })))

    await waitFor(() => {
      expect(fetchUnreadCount).toHaveBeenCalledTimes(1)
      expect(screen.getByText('3')).toBeInTheDocument()
    })

    click(/Notifications/)
    expect(screen.getByText('Page notifications')).toBeInTheDocument()

    click('Actualiser notifications')
    await waitFor(() => {
      expect(fetchUnreadCount).toHaveBeenCalledTimes(2)
    })

    click('Mes alertes')
    expect(screen.getByText('Page alertes')).toBeInTheDocument()
    expect(screen.queryByText('Gestion des articles')).not.toBeInTheDocument()
  })

  it('ouvre puis ferme le forum', async () => {
    render(tree(auth({ user: member })))
    await screen.findByText('3')

    click('Sorties et carte')
    click('Ouvrir forum')
    expect(screen.getByText('Page forum')).toBeInTheDocument()

    click('Retour sorties')
    expect(screen.getByText('Page sorties')).toBeInTheDocument()

    click('Ouvrir forum')
    click('Accueil')
    click('Sorties et carte')
    expect(screen.queryByText('Page forum')).not.toBeInTheDocument()
  })

  it('autorise administration pour un administrateur', async () => {
    render(tree(auth({
      user: { ...member, role: 'ADMIN' },
      isAdmin: true,
    })))

    await screen.findByText('3')
    click('Gestion des articles')
    expect(screen.getByText('Administration articles')).toBeInTheDocument()
  })

  it('retire administration lorsque les droits sont perdus', async () => {
    const { rerender } = render(tree(auth({
      user: { ...member, role: 'ADMIN' },
      isAdmin: true,
    })))

    await screen.findByText('3')
    click('Gestion des articles')

    rerender(tree(auth({ user: member })))

    expect(screen.queryByText('Administration articles')).not.toBeInTheDocument()
    expect(screen.getByText('Page accueil')).toBeInTheDocument()
    await waitFor(() => expect(fetchUnreadCount).toHaveBeenCalledTimes(2))
  })

  it.each(['Mes alertes', 'Notifications'])(
    'revient accueil si la session expire depuis %s',
    async (page) => {
      const { rerender } = render(tree(auth({ user: member })))
      await screen.findByText('3')

      click(new RegExp(page))
      rerender(tree(auth()))

      expect(screen.getByText('Page accueil')).toBeInTheDocument()
    },
  )

  it('revient accueil après déconnexion', async () => {
    const value = auth({ user: member })
    const { rerender } = render(tree(value))
    await screen.findByText('3')

    click('Mes alertes')
    click('Déconnexion')
    expect(value.logout).toHaveBeenCalledOnce()

    rerender(tree(auth()))
    expect(screen.getByText('Page accueil')).toBeInTheDocument()
    expect(screen.queryByText('3')).not.toBeInTheDocument()
  })

  it('reste utilisable si le compteur de notifications échoue', async () => {
    fetchUnreadCount.mockRejectedValueOnce(new Error('API indisponible'))
    render(tree(auth({ user: member })))

    await waitFor(() => expect(fetchUnreadCount).toHaveBeenCalled())
    click('Sorties et carte')
    expect(screen.getByText('Page sorties')).toBeInTheDocument()
  })
})
