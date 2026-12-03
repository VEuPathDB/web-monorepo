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
        markerVariable={{ entityId: 'e', variableId: 'species' }}
        derived={derived}
        incompatible={[]}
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
        markerVariable={undefined}
        derived={[]}
        incompatible={[]}
      />
    );
    const option = screen.getByRole('option', { name: /map marker variable/i });
    expect((option as HTMLOptionElement).disabled).toBe(true);
  });

  it('disables the choices that cannot color this plot', () => {
    render(
      <OverlayPicker
        source={{ kind: 'none' }}
        onChange={jest.fn()}
        markerVariableName="Species"
        markerVariable={{ entityId: 'e', variableId: 'species' }}
        derived={derived}
        incompatible={[
          { entityId: 'e', variableId: 'dv' },
          { entityId: 'e', variableId: 'species' },
        ]}
      />
    );
    const regions = screen.getByRole('option', { name: 'Regions' });
    const markerOption = screen.getByRole('option', {
      name: /map marker variable/i,
    });
    expect((regions as HTMLOptionElement).disabled).toBe(true);
    expect((markerOption as HTMLOptionElement).disabled).toBe(true);
  });
});
