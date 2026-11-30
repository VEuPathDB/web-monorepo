import { Link } from 'react-router-dom';
import { Computation } from '../core/types/visualization';
import { listMapPlots } from '../map/analysis/plots/mapPlotList';

interface Props {
  computations: Computation[];
  /** where the map for this analysis lives (if it has one) */
  mapLink?: string;
}

/**
 * Small print for the Visualize tab: plots made in the map are saved with the
 * analysis but cannot be shown here.
 */
export function MapPlotsNotice({ computations, mapLink }: Props) {
  const count = listMapPlots(computations).length;
  if (count === 0) return null;
  return (
    <p style={{ fontSize: '0.85em', color: '#666', margin: '8px 0' }}>
      The map has {count} {count === 1 ? 'plot' : 'plots'} for this analysis.
      They can only be shown on the map.{' '}
      {mapLink && <Link to={mapLink}>Open the map.</Link>}
    </p>
  );
}
