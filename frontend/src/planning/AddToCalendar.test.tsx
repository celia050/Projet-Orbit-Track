// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../auth/authContext'
import { authFetch } from '../auth/api'
import AddToCalendar from './AddToCalendar'

vi.mock('../auth/api', () => ({ authFetch: vi.fn() }))
const api = vi.mocked(authFetch)

const user = {
  id: 1,
  email: 'test@example.com',
  displayName: 'Observateur',
  role: 'USER' as const,
  createdAt: '2026-01-01T00:00:00Z',
}

function show(connected = true, onOpenCalendar = vi.fn()) {
  const auth: AuthContextValue = {
    user: connected ? user : null,
    loading: false,
    isAdmin: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  }

  return render(
    <AuthContext.Provider value={auth}>
      <AddToCalendar id={5} title="Mars"
        start="2026-11-28T20:00:00Z"
        onOpenCalendar={onOpenCalendar}/>
    </AuthContext.Provider>
  )
}

beforeEach(() => {
  api.mockReset()
  api.mockImplementation(async () => new Response('[]'))
})

afterEach(cleanup)

describe('Ajout au calendrier', () => {
  it('masque le bouton pour un visiteur', () => {
    show(false)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('ajoute un phénomène', async () => {
    show()
    fireEvent.click(await screen.findByText('+ Ajouter à mon calendrier'))
    expect(await screen.findByText(/Dans mon calendrier/)).toBeInTheDocument()
    expect(api).toHaveBeenCalledWith('/api/me/calendar', {
      method: 'POST',
      body: JSON.stringify({
        eventId: 5, title: 'Mars', day: '2026-11-28', notes: '',
      }),
    })
  })

  it('détecte un phénomène déjà enregistré', async () => {
    api.mockResolvedValue(new Response('[{"event_id":5}]'))
    const open = vi.fn()
    show(true, open)
    fireEvent.click(await screen.findByText('Voir mon calendrier'))
    expect(open).toHaveBeenCalledWith('2026-11-28')
    expect(screen.queryByText('+ Ajouter à mon calendrier')).not.toBeInTheDocument()
  })

  it('gère un échec lors de l’ajout', async () => {
    api.mockImplementation(async (_, init) =>
      init?.method === 'POST'
        ? new Response(null, { status: 500 })
        : new Response('[]')
    )
    show()
    fireEvent.click(await screen.findByText('+ Ajouter à mon calendrier'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Ajout impossible')
  })

  it('gère une erreur de vérification', async () => {
    api.mockResolvedValue(new Response(null, { status: 500 }))
    show()
    expect(await screen.findByRole('alert')).toHaveTextContent('Vérification du calendrier indisponible')
  })
})
