import { fireEvent, render, screen } from '@testing-library/react';
import { OverlayPicker } from './OverlayPicker';

const derived = [
  {
    descriptor: { entityId: 'e', variableId: 'dv' },
    displayName: 'Regions',
    vocabulary: ['East'],
  },
];

describe('OverlayPicker', () => {
  it('offers a derived variable and reports the choice', () => {
    const onChange = jest.fn();
    render(
      <OverlayPicker
        source={{ kind: 'none' }}
        onChange={onChange}
        markerVariableName="Species"
        derived={derived}
      />
    );
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'derived:["e","dv"]' },
    });
    expect(onChange).toHaveBeenCalledWith({
      kind: 'derived',
      variable: { entityId: 'e', variableId: 'dv' },
    });
  });

  it('disables the marker option when the markers have no overlay', () => {
    render(
      <OverlayPicker
        source={{ kind: 'none' }}
        onChange={jest.fn()}
        markerVariableName={undefined}
        derived={[]}
      />
    );
    const option = screen.getByRole('option', { name: /map marker variable/i });
    expect((option as HTMLOptionElement).disabled).toBe(true);
  });
});
