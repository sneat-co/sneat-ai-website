import { TestBed } from '@angular/core/testing';
import { SettingsPanel } from './settings-panel';
import { ChatStore } from '../chat-store';
import { appConfig } from '../app.config';

describe('SettingsPanel', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [SettingsPanel], providers: appConfig.providers }),
  );

  it('shows the provider picker, scopes and channels', () => {
    const f = TestBed.createComponent(SettingsPanel);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('app-provider-picker')).toBeTruthy();
    expect(el.textContent).toContain('What the model can see');
    expect(el.textContent).toContain('Channels');
  });

  it('toggling a scope updates the store', () => {
    const store = TestBed.inject(ChatStore);
    const f = TestBed.createComponent(SettingsPanel);
    f.detectChanges();
    expect(store.scopes().assets).toBe(false);
    (f.componentInstance as unknown as { setScope: (id: string, v: boolean) => void }).setScope(
      'assets',
      true,
    );
    expect(store.scopes().assets).toBe(true);
  });
});
