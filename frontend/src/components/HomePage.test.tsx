// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import HomePage from './HomePage'
import { fetchOutings, type Outing } from '../sorties/api'
vi.mock('../sorties/api', async (importOriginal) => ({...await importOriginal<typeof import('../sorties/api')>(), fetchOutings: vi.fn()}))
afterEach(() => {cleanup(); vi.resetAllMocks()})
const event = (id:number, year:number, status:Outing['status']='SCHEDULED'):Outing => ({eventId:id,name:`Astro ${id}`,type:'CONJUNCTION',startAt:`${year}-01-01T00:00:00Z`,endAt:`${year}-01-02T00:00:00Z`,status,visibilityZone:'France',participantCount:0,participating:false})
it('trie et limite les événements futurs non annulés', async () => {
  vi.mocked(fetchOutings).mockResolvedValue([event(4,2094),event(2,2092),event(1,2091),event(3,2093),event(5,2090,'CANCELLED'),event(6,2000)])
  const onNavigate=vi.fn(), onLogin=vi.fn()
  render(<HomePage onNavigate={onNavigate} onLogin={onLogin} isAuthenticated={false}/>)
  expect(screen.getByText('Chargement…')).toBeTruthy()
  await screen.findByText('Astro 1')
  expect(screen.getAllByText(/^Astro /).map(e=>e.textContent)).toEqual(['Astro 1','Astro 2','Astro 3'])
  fireEvent.click(screen.getByText('Astro 1')); expect(onNavigate).toHaveBeenCalledWith('outings')
  fireEvent.click(screen.getByRole('button',{name:'Explorer le ciel'}))
  fireEvent.click(screen.getByRole('button',{name:/Observer ensemble/}))
  fireEvent.click(screen.getByRole('button',{name:/Actualités astronomiques/})); expect(onNavigate).toHaveBeenCalledWith('articles')
  fireEvent.click(screen.getByRole('button',{name:/Ne manquez aucun événement/})); expect(onLogin).toHaveBeenCalledOnce()
})
it('affiche un état vide et ouvre les alertes du membre', async () => {
  vi.mocked(fetchOutings).mockResolvedValue([]); const onNavigate=vi.fn()
  render(<HomePage onNavigate={onNavigate} onLogin={vi.fn()} isAuthenticated />)
  await screen.findByText('Aucun événement à venir.')
  fireEvent.click(screen.getByRole('button',{name:/Ne manquez aucun événement/})); expect(onNavigate).toHaveBeenCalledWith('alerts')
})
it('affiche une erreur de chargement', async () => {
  vi.mocked(fetchOutings).mockRejectedValue(new Error('offline'))
  render(<HomePage onNavigate={vi.fn()} onLogin={vi.fn()} isAuthenticated={false}/>)
  expect(await screen.findByText('Impossible de charger les événements.')).toBeTruthy()
})
