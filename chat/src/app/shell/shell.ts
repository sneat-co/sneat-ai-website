import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Toolbar } from 'primeng/toolbar';
import { Button } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { Tag } from 'primeng/tag';
import { SpaceRail } from '../rail/space-rail';
import { ContextPanel } from '../context/context-panel';
import { Composer } from '../composer/composer';
import { Thread } from '../thread/thread';
import { ChatStore } from '../chat-store';

@Component({
  selector: 'app-shell',
  imports: [Toolbar, Button, Drawer, Tag, SpaceRail, ContextPanel, Composer, Thread],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  protected readonly store = inject(ChatStore);
  private readonly mediaQuery = window.matchMedia('(max-width: 900px)');
  protected readonly isMobile = signal(this.mediaQuery.matches);
  protected readonly railOpen = signal(false);
  protected readonly panelOpen = signal(false);
  protected readonly signingIn = signal(false);

  constructor() {
    const listener = (event: MediaQueryListEvent) => this.isMobile.set(event.matches);
    this.mediaQuery.addEventListener('change', listener);
    inject(DestroyRef).onDestroy(() => this.mediaQuery.removeEventListener('change', listener));
  }

  protected async signIn() {
    this.signingIn.set(true);
    try {
      await this.store.signIn();
    } finally {
      this.signingIn.set(false);
    }
  }

  protected signOut() {
    void this.store.signOut();
  }
}
