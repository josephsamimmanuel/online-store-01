import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { store } from '../../app/store';
import { App } from '../../App';
import { clearAuth } from '../../features/auth/authSlice';
import { adminBooksApi } from '../../features/books/adminBooksApi';

describe('App', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </Provider>,
    );

    expect(container.textContent).not.toBe('');
    expect(screen.getByRole('heading', { name: /admin/i })).toBeInTheDocument();
  });
});

describe('authSlice', () => {
  it('clears auth state', () => {
    store.dispatch(clearAuth());
    expect(store.getState().auth.accessToken).toBeNull();
    expect(store.getState().auth.user).toBeNull();
  });
});

describe('adminBooksApi', () => {
  it('fetches books via getBooks stub', async () => {
    const result = await store.dispatch(adminBooksApi.endpoints.getBooks.initiate());
    expect(result.data).toEqual([]);
  });
});
