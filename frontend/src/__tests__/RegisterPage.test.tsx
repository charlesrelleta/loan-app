import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegisterPage from '../pages/RegisterPage';
import { renderWithProviders } from '../test/helpers';
import * as authApi from '../api/auth';

vi.mock('../api/auth');

const mockedRegister = vi.mocked(authApi.register);
const mockedGetMe = vi.mocked(authApi.getMe);

const mockUser = { id: 1, name: 'John', email: 'john@test.com', role: 'USER' as const };

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedGetMe.mockRejectedValue(new Error('Not authenticated'));
  });

  it('renders registration form', () => {
    renderWithProviders(<RegisterPage />);

    expect(screen.getByRole('heading', { name: /create account/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument();
  });

  it('has a link to login page', () => {
    renderWithProviders(<RegisterPage />);

    const link = screen.getByRole('link', { name: /log in/i });
    expect(link).toHaveAttribute('href', '/login');
  });

  it('submits registration form with entered data', async () => {
    const user = userEvent.setup();
    mockedGetMe.mockResolvedValue(mockUser);
    mockedRegister.mockResolvedValue({ user: mockUser, token: 'fake-token' });

    renderWithProviders(<RegisterPage />);

    await user.type(screen.getByLabelText(/name/i), 'John');
    await user.type(screen.getByLabelText(/email/i), 'john@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /register/i }));

    await waitFor(() => {
      expect(mockedRegister).toHaveBeenCalled();
      expect(mockedRegister.mock.calls[0][0]).toEqual({
        name: 'John',
        email: 'john@test.com',
        password: 'password123',
      });
    });
  });

  it('shows error message on registration failure', async () => {
    const user = userEvent.setup();
    const error = new Error('Email already exists') as any;
    error.response = { data: { message: 'Email already exists' } };
    mockedRegister.mockRejectedValue(error);

    renderWithProviders(<RegisterPage />);

    await user.type(screen.getByLabelText(/name/i), 'John');
    await user.type(screen.getByLabelText(/email/i), 'john@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /register/i }));

    await waitFor(() => {
      expect(screen.getByText('Email already exists')).toBeInTheDocument();
    });
  });

  it('disables button while submitting', async () => {
    const user = userEvent.setup();
    mockedRegister.mockImplementation(() => new Promise(() => {}));

    renderWithProviders(<RegisterPage />);

    await user.type(screen.getByLabelText(/name/i), 'John');
    await user.type(screen.getByLabelText(/email/i), 'john@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /register/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /creating account/i })).toBeDisabled();
    });
  });
});
