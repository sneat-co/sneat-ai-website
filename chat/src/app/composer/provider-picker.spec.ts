import { TestBed } from '@angular/core/testing';
import { ProviderPicker } from './provider-picker';
import { ChatStore } from '../chat-store';
import { appConfig } from '../app.config';

describe('ProviderPicker', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [ProviderPicker], providers: appConfig.providers }),
  );

  it('renders two selects with the mock providers/models before sign-in', () => {
    const f = TestBed.createComponent(ProviderPicker);
    f.detectChanges();
    const selects = f.nativeElement.querySelectorAll('p-select');
    expect(selects.length).toBe(2);
  });

  it("switching provider updates the store and resets the model to that provider's default", () => {
    const store = TestBed.inject(ChatStore);
    const f = TestBed.createComponent(ProviderPicker);
    f.detectChanges();

    store.setProvider('claude-cli');
    expect(store.selectedProvider()).toBe('claude-cli');
    expect(store.selectedModel()).toBe('default');
  });

  it('hides entirely when the host reports no providers', () => {
    const store = TestBed.inject(ChatStore);
    (store.providers as unknown as { set: (v: unknown[]) => void }).set([]);
    const f = TestBed.createComponent(ProviderPicker);
    f.detectChanges();
    expect(f.nativeElement.querySelector('.provider-picker')).toBeNull();
  });
});
