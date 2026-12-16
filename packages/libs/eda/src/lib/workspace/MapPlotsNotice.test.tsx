import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Computation } from '../core/types/visualization';
import { MapPlotsNotice } from './MapPlotsNotice';

function computation(type: string, contexts: Array<string | undefined>) {
  return {
    computationId: 'c1',
    descriptor: { type, configuration: {} },
    visualizations: contexts.map((applicationContext, i) => ({
      visualizationId: `v${i}`,
      descriptor: { type: 'histogram', configuration: {}, applicationContext },
    })),
  } as unknown as Computation;
}

const renderNotice = (computations: Computation[]) =>
  render(
    <MemoryRouter>
      <MapPlotsNotice computations={computations} mapLink="/maps/x" />
    </MemoryRouter>
  );

describe('MapPlotsNotice', () => {
  it('says how many plots the map has, with a link', () => {
    renderNotice([computation('standalone-map-pass', ['map', 'map'])]);
    expect(
      screen.getByText(/2 plots for this analysis are saved in Map Explorer/)
    ).toBeTruthy();
    expect(screen.getByText('Open Map Explorer.').getAttribute('href')).toBe(
      '/maps/x'
    );
  });

  it('uses the singular for one plot', () => {
    renderNotice([computation('standalone-map-pass', ['map'])]);
    expect(
      screen.getByText(/1 plot for this analysis is saved in Map Explorer/)
    ).toBeTruthy();
  });

  it('shows nothing when there are no map plots', () => {
    const { container } = renderNotice([
      computation('pass', [undefined]),
      computation('standalone-map-pass', [undefined]),
    ]);
    expect(container.textContent).toBe('');
  });
});
