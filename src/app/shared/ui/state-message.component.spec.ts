import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { StateMessageComponent } from './state-message.component';

describe('StateMessageComponent', () => {
  it('shows an accessible error with a working Retry button', async () => {
    const retry = vi.fn();
    await render(StateMessageComponent, { inputs: { kind: 'error', message: 'Could not load data.' }, on: { retry } });
    expect(screen.getByRole('alert').textContent).toContain('Could not load data.');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('renders the empty state without a Retry button', async () => {
    await render(StateMessageComponent, { inputs: { message: 'No messages yet.' } });
    expect(screen.getByRole('status').textContent).toContain('No messages yet.');
    expect(screen.queryByRole('button')).toBeNull();
  });
});
