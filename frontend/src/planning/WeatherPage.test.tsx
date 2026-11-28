// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import WeatherPage from './WeatherPage'

const fetchMock = vi.fn()

const forecast = {
  hourly: {
    time: ['2099-01-01T22:00', '2099-01-01T23:00'],
    cloud_cover: [5, 80],
    relative_humidity_2m: [30, 90],
    precipitation: [0, 2],
    wind_speed_10m: [5, 40],
    temperature_2m: [10, 8],
    is_day: [0, 0],
  },
}

function response(data: unknown) {
  return new Response(JSON.stringify(data))
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Météo astronomique', () => {
  it('affiche les prévisions et le meilleur créneau', async () => {
    fetchMock.mockImplementation(async () => response(forecast))
    render(<WeatherPage initialLat={48.8} initialLon={2.3}/>)
    fireEvent.click(screen.getByText('Consulter les prévisions'))
    expect(await screen.findByText('Meilleure heure d’observation')).toBeInTheDocument()
    expect(screen.getByText('Favorable')).toBeInTheDocument()
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('gère une date en dehors des prévisions', async () => {
    fetchMock.mockImplementation(async () => response(forecast))
    render(<WeatherPage initialLat={48.8} initialLon={2.3} day="2099-01-01"/>)
    expect(screen.getByText('Prévisions pas encore disponibles')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Consulter la météo actuelle du lieu'))
    expect(await screen.findByText('Meilleure heure d’observation')).toBeInTheDocument()
  })

  it('gère une erreur météo', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 502 }))
    render(<WeatherPage initialLat={48.8} initialLon={2.3}/>)
    fireEvent.click(screen.getByText('Consulter les prévisions'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Prévisions météo indisponibles')
  })

  it('gère une absence de prévisions nocturnes', async () => {
    fetchMock.mockImplementation(async () => response({
      hourly: { ...forecast.hourly, is_day: [1, 1] },
    }))
    render(<WeatherPage initialLat={48.8} initialLon={2.3}/>)
    fireEvent.click(screen.getByText('Consulter les prévisions'))
    expect(await screen.findByText(/Aucune prévision nocturne/)).toBeInTheDocument()
  })

  it('recherche une ville et sélectionne une suggestion', async () => {
    fetchMock.mockImplementation(async path => {
      if (String(path).includes('/locations')) {
        return response({
          features: [{
            properties: { label: 'Paris 75001' },
            geometry: { coordinates: [2.3, 48.8] },
          }],
        })
      }
      return response([])
    })

    render(<WeatherPage/>)
    expect(screen.getByText('Consulter les prévisions')).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Ville, adresse ou code postal'), {
      target: { value: 'Paris' },
    })
    fireEvent.click(await screen.findByRole('button', { name: 'Paris 75001' }))
    expect(screen.getByText('Consulter les prévisions')).toBeEnabled()
  })

  it('gère une recherche sans résultat', async () => {
    fetchMock.mockImplementation(async path =>
      response(String(path).includes('/locations') ? { features: [] } : [])
    )
    render(<WeatherPage/>)
    fireEvent.change(screen.getByLabelText('Ville, adresse ou code postal'), {
      target: { value: 'Inexistant' },
    })
    expect(await screen.findByText(/Aucun lieu trouvé/)).toBeInTheDocument()
  })
})
