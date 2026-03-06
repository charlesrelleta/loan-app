import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '../pages/LoginPage';
import { renderWithProviders } from '../test/helpers';
import * as authApi from '../api/auth';

vi.mock('../api/auth');

const mockedLogin = vi.mocked(authApi.login);
const mockedGetMe = vi.mocked(authApi.getMe);

const mockUser = { id: 1, name: 'Test', email: 'test@test.com', role: 'USER' as const };

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedGetMe.mockRejectedValue(new Error('Not authenticated'));
  });

  it('renders login form', () => {
    renderWithProviders(<LoginPage />);

    expect(screen.getByRole('heading', { name: /log in/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument();
  });

  it('has a link to register page', () => {
    renderWithProviders(<LoginPage />);

    const link = screen.getByRole('link', { name: /register/i });
    expect(link).toHaveAttribute('href', '/register');
  });

  it('submits login form with entered credentials', async () => {
    const user = userEvent.setup();
    mockedGetMe.mockResolvedValue(mockUser);
    mockedLogin.mockResolvedValue({ user: mockUser, token: 'fake-token' });

    renderWithProviders(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), 'test@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(mockedLogin).toHaveBeenCalled();
      expect(mockedLogin.mock.calls[0][0]).toEqual({
        email: 'test@test.com',
        password: 'password123',
      });
    });
  });

  it('shows error message on login failure', async () => {
    const user = userEvent.setup();
    const error = new Error('Invalid credentials') as any;
    error.response = { data: { message: 'Invalid credentials' } };
    mockedLogin.mockRejectedValue(error);

    renderWithProviders(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), 'test@test.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpassword');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });

  it('disables button while submitting', async () => {
    const user = userEvent.setup();
    mockedLogin.mockImplementation(() => new Promise(() => {}));

    renderWithProviders(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), 'test@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /logging in/i })).toBeDisabled();
    });
  });
});
