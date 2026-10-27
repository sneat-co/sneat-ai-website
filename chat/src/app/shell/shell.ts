import { Component, DestroyRef, OnInit, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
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
  imports: [RouterLink, Toolbar, Button, Drawer, Tag, SpaceRail, ContextPanel, Composer, Thread],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell implements OnInit {
  protected readonly store = inject(ChatStore);
  private readonly router = inject(Router, { optional: true });
  private readonly route = inject(ActivatedRoute, { optional: true });

  readonly preview = input<boolean>(false);

  private readonly mediaQuery =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(max-width: 900px)')
      : null;
  protected readonly isMobile = signal(this.mediaQuery?.matches ?? false);
  protected readonly railOpen = signal(false);
  protected readonly panelOpen = signal(false);

  constructor() {
    if (this.mediaQuery) {
      const listener = (event: MediaQueryListEvent) => this.isMobile.set(event.matches);
      this.mediaQuery.addEventListener('change', listener);
      inject(DestroyRef).onDestroy(() => this.mediaQuery?.removeEventListener('change', listener));
    }

    if (this.router) {
      this.router.events
        .pipe(
          filter((e): e is NavigationEnd => e instanceof NavigationEnd),
          takeUntilDestroyed(),
        )
        .subscribe(() => {
          this.syncPreviewMode();
        });
    }

    effect(() => {
      if (this.preview()) {
        this.store.setPreview(true);
      }
    });
  }

  ngOnInit() {
    this.syncPreviewMode();
  }

  private syncPreviewMode() {
    const isPreview =
      this.preview() ||
      this.route?.snapshot?.data?.['preview'] === true ||
      (this.router && this.router.url.includes('/preview')) ||
      (typeof window !== 'undefined' && window.location?.pathname?.includes('/preview'));
    this.store.setPreview(!!isPreview);
  }
}
