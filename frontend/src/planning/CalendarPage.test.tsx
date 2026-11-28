// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CalendarPage from './CalendarPage'
import { authFetch } from '../auth/api'

vi.mock('../auth/api', () => ({ authFetch: vi.fn() }))
vi.mock('../components/CalendarButton', () => ({
  default: () => <button>Exporter ICS</button>,
}))
vi.mock('./WeatherPage', () => ({
  default: () => <h2>Prévisions météo</h2>,
}))

const api = vi.mocked(authFetch)
const day = '2026-11-28'
const entry = {
  id: 1,
  event_id: null,
  title: 'Observation personnelle',
  day,
  notes: 'Préparer le télescope',
  kind: 'PERSONAL',
  latitude: null,
  longitude: null,
  status: null,
}

function response(data: unknown) {
  return new Response(JSON.stringify(data))
}

beforeEach(() => {
  api.mockReset()
  api.mockImplementation(async () => response([entry]))
})

afterEach(cleanup)

describe('Calendrier personnel', () => {
  it('affiche les entrées et les notes', async () => {
    render(<CalendarPage initialDay={day} />)
    expect(await screen.findByText(entry.notes)).toBeInTheDocument()
  })

  it('bascule entre les vues et navigue', async () => {
    render(<CalendarPage initialDay={day} />)
    await screen.findByText(entry.notes)
    fireEvent.click(screen.getByText('Vue hebdomadaire'))
    expect(screen.getByText('Vue mensuelle')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Suivant'))
    fireEvent.click(screen.getByText('Précédent'))
    fireEvent.click(screen.getByText('Vue mensuelle'))
    fireEvent.click(screen.getByText('Suivant'))
    fireEvent.click(screen.getByText('Précédent'))
    fireEvent.click(screen.getByText("Aujourd'hui"))
  })

  it('ajoute une entrée personnelle', async () => {
    render(<CalendarPage initialDay={day} />)
    await screen.findByText(entry.notes)
    fireEvent.change(screen.getByLabelText('Titre'), {
      target: { value: 'Nouvelle observation' },
    })
    fireEvent.change(screen.getByLabelText('Notes'), {
      target: { value: 'Jumelles' },
    })
    fireEvent.click(screen.getByText('Enregistrer'))

    expect(await screen.findByRole('status')).toHaveTextContent('Calendrier mis à jour')
    expect(api).toHaveBeenCalledWith('/api/me/calendar', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Nouvelle observation', day, notes: 'Jumelles',
      }),
    })
  })

  it('modifie une entrée', async () => {
    render(<CalendarPage initialDay={day} />)
    fireEvent.click(await screen.findByText('Modifier'))
    expect(screen.getByLabelText('Titre')).toHaveValue(entry.title)
    fireEvent.change(screen.getByLabelText('Titre'), {
      target: { value: 'Observation modifiée' },
    })
    fireEvent.click(screen.getByText('Enregistrer'))
    await waitFor(() => expect(api).toHaveBeenCalledWith(
      '/api/me/calendar/1',
      expect.objectContaining({ method: 'PUT' })
    ))
    await screen.findByRole('status')
  })

  it('annule une modification', async () => {
    render(<CalendarPage initialDay={day} />)
    fireEvent.click(await screen.findByText('Modifier'))
    fireEvent.click(screen.getByText('Annuler'))
    expect(screen.getByLabelText('Titre')).toHaveValue('')
  })

  it('supprime une entrée', async () => {
    render(<CalendarPage initialDay={day} />)
    fireEvent.click(await screen.findByText('Supprimer'))
    expect(await screen.findByRole('status')).toHaveTextContent('Entrée supprimée')
    expect(api).toHaveBeenCalledWith('/api/me/calendar/1', { method: 'DELETE' })
  })

  it('affiche la météo et l’export d’un phénomène', async () => {
    api.mockImplementation(async () => response([{
      ...entry, event_id: 5, latitude: 48.8, longitude: 2.3,
    }]))
    render(<CalendarPage initialDay={day} />)
    expect(await screen.findByText('Exporter ICS')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Météo'))
    expect(screen.getByText('Prévisions météo')).toBeInTheDocument()
  })

  it('gère une erreur de chargement', async () => {
    api.mockResolvedValue(new Response(null, { status: 500 }))
    render(<CalendarPage initialDay={day} />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Calendrier indisponible')
  })
})
