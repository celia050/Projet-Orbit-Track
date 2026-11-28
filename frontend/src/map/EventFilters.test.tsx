// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { EventFilters } from './EventFilters'
import { EMPTY_FILTERS } from './filters'
afterEach(cleanup)
it('transmet les quatre critères et réinitialise', () => {
  const onChange=vi.fn(); render(<EventFilters filters={EMPTY_FILTERS} types={['CONJUNCTION']} onChange={onChange}/>)
  for (const [label,key,value] of [['Type de phénomène','type','CONJUNCTION'],['Zone de visibilité','location','France'],['Date de début','from','2090-01-01'],['Date de fin','to','2090-01-02']]) {
    fireEvent.change(screen.getByLabelText(label),{target:{value}})
    expect(onChange).toHaveBeenLastCalledWith({...EMPTY_FILTERS,[key]:value})
  }
  fireEvent.click(screen.getByText('Réinitialiser les filtres')); expect(onChange).toHaveBeenLastCalledWith(EMPTY_FILTERS)
})
