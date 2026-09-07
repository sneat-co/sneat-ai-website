import { Injectable, signal } from '@angular/core';
import { firebaseConfig, resolveDevUid } from './config';

/** The presentation-safe view of the signed-in user this app needs. */
export interface AuthUser {
  uid: string;
  displayName: string | null;
  email: string | null;
}

/**
 * Firebase sign-in, loaded lazily (dynamic import) so importing this service
 * — including in unit tests that never call signIn() — does no Firebase SDK
 * work and needs no network access.
 *
 * In local dev mode (`?dev-uid=<uid>` in the URL), no Firebase sign-in
 * happens at all: the given uid stands in directly, and the chat API talks
 * to the local server with a `dev:<uid>` bearer — see live/chat-api.ts.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<AuthUser | null>(null);
  readonly ready = signal(false);

  private auth: import('firebase/auth').Auth | null = null;
  private authPromise: Promise<import('firebase/auth').Auth> | null = null;

  private ensureAuth(): Promise<import('firebase/auth').Auth> {
    if (this.authPromise) return this.authPromise;
    this.authPromise = (async () => {
      const { initializeApp } = await import('firebase/app');
      const { getAuth, onAuthStateChanged } = await import('firebase/auth');
      const app = initializeApp(firebaseConfig);
      const auth = getAuth(app);
      onAuthStateChanged(auth, (u) => {
        this.user.set(u ? { uid: u.uid, displayName: u.displayName, email: u.email } : null);
        this.ready.set(true);
      });
      this.auth = auth;
      return auth;
    })();
    return this.authPromise;
  }

  /** Signs the user in. In dev-uid mode, this is synchronous and local. */
  async signIn(): Promise<void> {
    const devUid = resolveDevUid();
    if (devUid) {
      this.user.set({ uid: devUid, displayName: `dev:${devUid}`, email: null });
      this.ready.set(true);
      return;
    }
    const auth = await this.ensureAuth();
    const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
    await signInWithPopup(auth, new GoogleAuthProvider());
  }

  async signOut(): Promise<void> {
    if (resolveDevUid()) {
      this.user.set(null);
      return;
    }
    const auth = await this.ensureAuth();
    const { signOut } = await import('firebase/auth');
    await signOut(auth);
  }

  /** The bearer credential for the Sneat API: a Firebase ID token, or null
   * in dev-uid mode (the caller builds `dev:<uid>` itself — see chat-api.ts). */
  async getIdToken(): Promise<string | null> {
    if (resolveDevUid()) return null;
    const auth = await this.ensureAuth();
    return auth.currentUser ? auth.currentUser.getIdToken() : null;
  }
}
