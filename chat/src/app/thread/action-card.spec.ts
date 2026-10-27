import { TestBed } from '@angular/core/testing';
import { ActionCard } from './action-card';
import { ChatStore } from '../chat-store';
import { appConfig } from '../app.config';

describe('ActionCard', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [ActionCard], providers: appConfig.providers }));
  it('flips to confirmed locally when Confirm is clicked and performs no network call', async () => {
    const store = TestBed.inject(ChatStore);
    store.setPreview(true);
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const f = TestBed.createComponent(ActionCard);
    f.componentRef.setInput('message', store.messages().find((m) => m.id === 'f3'));
    f.detectChanges();
    (f.nativeElement.querySelector('[data-action="confirm"]') as HTMLButtonElement).click();
    await f.whenStable(); f.detectChanges();
    expect(store.messages().find((m) => m.id === 'f3')).toMatchObject({ state: 'confirmed' });
    expect(f.nativeElement.textContent).toContain('Confirmed');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
