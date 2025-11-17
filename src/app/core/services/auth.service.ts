import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * User information for authenticated users
 */
export interface User {
  username: string;
}

/**
 * Auth state stored in localStorage
 */
interface AuthState {
  isLoggedIn: boolean;
  user?: User;
}

/**
 * Cosmetic authentication service
 * Provides login/logout UX without actual backend authentication
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private static readonly STORAGE_KEY = 'qikAuthState';

  private authStateSubject = new BehaviorSubject<AuthState>(this.loadAuthState());

  /**
   * Observable indicating if user is logged in
   */
  public isLoggedIn$: Observable<boolean> = new BehaviorSubject<boolean>(
    this.authStateSubject.value.isLoggedIn
  );

  /**
   * Observable of current user (undefined if not logged in)
   */
  public currentUser$: Observable<User | undefined> = new BehaviorSubject<User | undefined>(
    this.authStateSubject.value.user
  );

  constructor() {
    // Subscribe to auth state changes to update individual observables
    this.authStateSubject.subscribe(state => {
      (this.isLoggedIn$ as BehaviorSubject<boolean>).next(state.isLoggedIn);
      (this.currentUser$ as BehaviorSubject<User | undefined>).next(state.user);
    });
  }

  /**
   * Perform cosmetic login
   * @param username Username (any non-empty string)
   * @param password Password (not validated, can be anything)
   */
  login(username: string, password: string): void {
    if (!username || username.trim().length === 0) {
      throw new Error('Username is required');
    }

    const state: AuthState = {
      isLoggedIn: true,
      user: { username: username.trim() }
    };

    this.saveAuthState(state);
    this.authStateSubject.next(state);
  }

  /**
   * Perform logout
   */
  logout(): void {
    const state: AuthState = {
      isLoggedIn: false,
      user: undefined
    };

    this.saveAuthState(state);
    this.authStateSubject.next(state);
  }

  /**
   * Check if user is currently logged in (synchronous)
   */
  isLoggedIn(): boolean {
    return this.authStateSubject.value.isLoggedIn;
  }

  /**
   * Get current user (synchronous)
   */
  getCurrentUser(): User | undefined {
    return this.authStateSubject.value.user;
  }

  /**
   * Load auth state from localStorage
   */
  private loadAuthState(): AuthState {
    try {
      const stored = localStorage.getItem(AuthService.STORAGE_KEY);
      if (!stored) {
        return { isLoggedIn: false };
      }
      const state = JSON.parse(stored) as AuthState;
      return state;
    } catch (error) {
      console.error('Error loading auth state from localStorage:', error);
      return { isLoggedIn: false };
    }
  }

  /**
   * Save auth state to localStorage
   */
  private saveAuthState(state: AuthState): void {
    try {
      localStorage.setItem(AuthService.STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Error saving auth state to localStorage:', error);
    }
  }
}
