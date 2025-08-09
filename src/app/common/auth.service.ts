import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface LoggedInUser {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  role: number | string | string[];
  isActive: boolean;
  department?: string;
  officeLocation?: string;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
  user: LoggedInUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageTokenKey = 'auth_token';
  private readonly storageLoggedInKey = 'is_logged_in';
  private readonly storageUserKey = 'auth_user';
  private readonly storageExpiresAtKey = 'auth_expires_at';

  private loggedInSubject: BehaviorSubject<boolean>;

  constructor() {
    const initial = this.readIsLoggedInFromStorage();
    this.loggedInSubject = new BehaviorSubject<boolean>(initial);
  }

  isLoggedIn$() {
    return this.loggedInSubject.asObservable();
  }

  isLoggedIn(): boolean {
    return this.loggedInSubject.value === true;
  }

  setSession(payload: LoginResponse | string | null | undefined) {
    // Backward compatibility: allow token string; prefer full payload
    if (typeof payload === 'string' || payload == null) {
      const token = typeof payload === 'string' ? payload : null;
      if (this.hasWindow()) {
        if (token && token.trim() !== '') {
          window.localStorage.setItem(this.storageTokenKey, token);
        }
        window.localStorage.setItem(this.storageLoggedInKey, 'true');
      }
      this.loggedInSubject.next(true);
      return;
    }

    if (this.hasWindow()) {
      window.localStorage.setItem(this.storageTokenKey, payload.token ?? '');
      window.localStorage.setItem(this.storageLoggedInKey, 'true');
      window.localStorage.setItem(this.storageExpiresAtKey, payload.expiresAt ?? '');
      try {
        window.localStorage.setItem(this.storageUserKey, JSON.stringify(payload.user ?? {}));
      } catch {
        // ignore serialization issues
      }
    }
    this.loggedInSubject.next(true);
  }

  clearSession() {
    if (this.hasWindow()) {
      window.localStorage.removeItem(this.storageTokenKey);
      window.localStorage.removeItem(this.storageLoggedInKey);
      window.localStorage.removeItem(this.storageUserKey);
      window.localStorage.removeItem(this.storageExpiresAtKey);
    }
    this.loggedInSubject.next(false);
  }

  getToken(): string | null {
    if (!this.hasWindow()) return null;
    return window.localStorage.getItem(this.storageTokenKey);
  }

  getUser(): LoggedInUser | null {
    if (!this.hasWindow()) return null;
    const raw = window.localStorage.getItem(this.storageUserKey);
    if (!raw) return null;
    try { return JSON.parse(raw) as LoggedInUser; } catch { return null; }
  }

  getFirstName(): string | null {
    return this.getUser()?.firstName ?? null;
  }

  getUserId(): string | null {
    return this.getUser()?.id ?? null;
  }

  getExpiresAt(): string | null {
    if (!this.hasWindow()) return null;
    return window.localStorage.getItem(this.storageExpiresAtKey);
  }

  private readIsLoggedInFromStorage(): boolean {
    if (!this.hasWindow()) return false;
    const value = window.localStorage.getItem(this.storageLoggedInKey);
    return value === 'true';
  }

  private hasWindow(): boolean {
    return typeof window !== 'undefined' && !!window?.localStorage;
  }
}


