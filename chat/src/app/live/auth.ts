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
  /** Resolves once Firebase has reported its first auth state, which is when
   * a persisted session (if any) has been restored. */
  private firstState: Promise<void> | null = null;

  private ensureAuth(): Promise<import('firebase/auth').Auth> {
    if (this.authPromise) return this.authPromise;
    let settle = () => {};
    this.firstState = new Promise<void>((resolve) => (settle = resolve));
    this.authPromise = (async () => {
      const { initializeApp } = await import('firebase/app');
      const { getAuth, onAuthStateChanged, setPersistence, browserLocalPersistence } =
        await import('firebase/auth');
      const app = initializeApp(firebaseConfig);
      const auth = getAuth(app);
      // Ask for a session that outlives the tab explicitly rather than relying
      // on the SDK default, so a browser without IndexedDB still comes back
      // signed in after a reload instead of silently degrading to in-memory.
      await setPersistence(auth, browserLocalPersistence).catch(() => {
        // A storage-less browser simply cannot persist; sign-in still works
        // for the life of the page.
      });
      onAuthStateChanged(auth, (u) => {
        this.user.set(u ? { uid: u.uid, displayName: u.displayName, email: u.email } : null);
        this.ready.set(true);
        settle();
      });
      this.auth = auth;
      return auth;
    })();
    return this.authPromise;
  }

  /** The dev-uid stand-in, applied for both restore() and signIn(). Returns
   * false when this is a real Firebase session. */
  private applyDevUid(): boolean {
    const devUid = resolveDevUid();
    if (!devUid) return false;
    this.user.set({ uid: devUid, displayName: `dev:${devUid}`, email: null });
    this.ready.set(true);
    return true;
  }

  /**
   * Re-establishes an already signed-in session on page load. Without this,
   * nothing touches Firebase until the user clicks Sign in, so a persisted
   * session is never read back and every reload looks signed out.
   *
   * Resolves once the first auth state is known, so a caller can inspect
   * user() straight after awaiting it.
   */
  async restore(): Promise<void> {
    if (this.applyDevUid()) return;
    try {
      await this.ensureAuth();
    } catch {
      // Firebase unreachable: stay signed out rather than blocking the app.
      this.ready.set(true);
      return;
    }
    await this.firstState;
  }

  /** Signs the user in. In dev-uid mode, this is synchronous and local. */
  async signIn(): Promise<void> {
    if (this.applyDevUid()) return;
    const auth = await this.ensureAuth();
    const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
    const credential = await signInWithPopup(auth, new GoogleAuthProvider());
    // Publish the result directly instead of racing the observer, so a caller
    // that awaits signIn() always sees the user it just signed in.
    const u = credential.user;
    this.user.set({ uid: u.uid, displayName: u.displayName, email: u.email });
    this.ready.set(true);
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
