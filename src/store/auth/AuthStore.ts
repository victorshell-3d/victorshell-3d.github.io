import { makeAutoObservable, runInAction } from 'mobx';
import { apiClient, setUnauthorizedHandler } from '../../api/client';
import { getErrorMessage } from '../../utils/errors';

export interface User {
  id: number | string;
  email: string;
  name: string | null;
  role: 'SUPER_ADMIN' | 'CUSTOMER';
}

class AuthStore {
  token: string | null = null;
  user: User | null = null;
  isLoading: boolean = true;
  error: string | null = null;

  constructor() {
    makeAutoObservable(this);
    setUnauthorizedHandler(() => this.logout());
    this.loadToken();
  }

  async loadToken() {
    const token = localStorage.getItem('token');
    if (token) {
      this.token = token;
      await this.fetchUser();
    } else {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  setUser(user: User | null) {
    this.user = user;
  }

  async fetchUser() {
    try {
      this.isLoading = true;
      const res = await apiClient.get('/user');
      runInAction(() => {
        this.user = res.data;
      });
    } catch (err: unknown) {
      console.error('Failed to fetch user', err);
      this.logout();
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  async login(email: string, password: string): Promise<boolean> {
    try {
      this.isLoading = true;
      this.error = null;
      const res = await apiClient.post('/login', { email, password });
      runInAction(() => {
        this.setToken(res.data.access_token);
        this.user = res.data.user;
      });
      return true;
    } catch (err: unknown) {
      runInAction(() => {
        this.error = getErrorMessage(err, 'Login failed');
      });
      return false;
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  async googleLogin(credential: string): Promise<boolean> {
    try {
      this.isLoading = true;
      this.error = null;
      const res = await apiClient.post('/auth/google', { credential });
      runInAction(() => {
        this.setToken(res.data.access_token);
        this.user = res.data.user;
      });
      return true;
    } catch (err: unknown) {
      runInAction(() => {
        this.error = getErrorMessage(err, 'Google login failed');
      });
      return false;
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  async register(email: string, password: string, name: string, passwordConfirmation?: string): Promise<boolean> {
    try {
      this.isLoading = true;
      this.error = null;
      const res = await apiClient.post('/register', { 
        email, 
        password, 
        password_confirmation: passwordConfirmation ?? password,
        name 
      });
      runInAction(() => {
        this.setToken(res.data.access_token);
        this.user = res.data.user;
      });
      return true;
    } catch (err: unknown) {
      runInAction(() => {
        this.error = getErrorMessage(err, 'Registration failed');
      });
      return false;
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  private isLoggingOut = false;

  async logout() {
    if (this.isLoggingOut) return;
    this.isLoggingOut = true;

    try {
      // Clear local state immediately to break any loops
      const token = this.token;
      
      runInAction(() => {
        this.token = null;
        this.user = null;
        this.error = null;
        localStorage.removeItem('token');
      });

      // Only attempt backend logout if we actually had a token
      if (token) {
        // We use a clean apiClient call (no token will be attached now)
        // to tell the server to revoke the token if possible.
        // We catch and ignore any 401s here.
        await apiClient.post('/logout').catch(() => {});
      }
    } finally {
      this.isLoggingOut = false;
    }
  }

  get isAuthenticated() {
    return !!this.token;
  }
}

export const authStore = new AuthStore();
