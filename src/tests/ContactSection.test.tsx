import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ContactSection } from '../components/sections/ContactSection';
import { MotionPreferenceProvider } from '../hooks/MotionPreferenceProvider';

function renderContact(
  onNotify = vi.fn(),
  onSubmitInquiry?: (payload: {
    name: string;
    email: string;
    topic: string;
    message: string;
  }) => Promise<void>,
) {
  return render(
    <MotionPreferenceProvider>
      <ContactSection onNotify={onNotify} onSubmitInquiry={onSubmitInquiry} />
    </MotionPreferenceProvider>,
  );
}

describe('ContactSection validation and error handling', () => {
  it('shows accessible field validation errors for invalid inputs', async () => {
    const onNotify = vi.fn();
    renderContact(onNotify);

    fireEvent.click(screen.getByRole('button', { name: /send inquiry/i }));

    expect(await screen.findByText(/at least 2 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/at least 12 characters/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/your name/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('handles async submission failure with retry and succeeds on retry', async () => {
    const onNotify = vi.fn();
    const submitMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network relay timeout'))
      .mockResolvedValueOnce(undefined);

    renderContact(onNotify, submitMock);

    fireEvent.change(screen.getByLabelText(/your name/i), {
      target: { value: 'Rohan Sharma' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: /email address/i }), {
      target: { value: 'rohan@engineering.org' },
    });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: 'Interested in discussing a Summer 2027 systems internship role.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /send inquiry/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/network relay timeout/i);
    expect(submitMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    await waitFor(() => {
      expect(screen.getByText(/message ready & logged/i)).toBeInTheDocument();
    });
    expect(submitMock).toHaveBeenCalledTimes(2);
  });
});
