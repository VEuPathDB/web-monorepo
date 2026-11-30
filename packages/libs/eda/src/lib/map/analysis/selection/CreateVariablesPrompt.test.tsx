import { fireEvent, render, screen } from '@testing-library/react';
import { CreateVariablesPrompt } from './CreateVariablesPrompt';

describe('CreateVariablesPrompt', () => {
  it('explains what Create variables is for', () => {
    render(<CreateVariablesPrompt onOpen={jest.fn()} />);
    expect(
      screen.getByText(/several map regions as colours on plots/i)
    ).toBeTruthy();
  });

  it('opens Create variables when the button is clicked', () => {
    const onOpen = jest.fn();
    render(<CreateVariablesPrompt onOpen={onOpen} />);
    fireEvent.click(screen.getByRole('button', { name: 'Create a variable' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});
