import { fireEvent, render, screen } from '@testing-library/react';
import { PlotScopeControl } from './PlotScopeControl';
import { PlotScope } from './plotScope';

const scope: PlotScope = { extent: 'all', includeTimeWindow: true };

describe('PlotScopeControl', () => {
  it('changes only the extent when a radio is chosen', () => {
    const onChange = jest.fn();
    render(<PlotScopeControl scope={scope} onChange={onChange} hasSelection />);
    fireEvent.click(screen.getByLabelText('Visible map area'));
    expect(onChange).toHaveBeenCalledWith({
      extent: 'viewport',
      includeTimeWindow: true,
    });
  });

  it('flips only the time window with the checkbox', () => {
    const onChange = jest.fn();
    render(<PlotScopeControl scope={scope} onChange={onChange} hasSelection />);
    fireEvent.click(
      screen.getByLabelText('Include the timeline window (if active)')
    );
    expect(onChange).toHaveBeenCalledWith({
      extent: 'all',
      includeTimeWindow: false,
    });
  });

  it('hints that nothing is selected when the selection option has no selection', () => {
    render(
      <PlotScopeControl
        scope={{ extent: 'selection', includeTimeWindow: true }}
        onChange={jest.fn()}
        hasSelection={false}
      />
    );
    expect(screen.getByText(/nothing is selected/i)).toBeTruthy();
  });

  it('shows no hint when something is selected', () => {
    render(
      <PlotScopeControl
        scope={{ extent: 'selection', includeTimeWindow: true }}
        onChange={jest.fn()}
        hasSelection
      />
    );
    expect(screen.queryByText(/nothing is selected/i)).toBeNull();
  });
});
