import { TestBed } from '@angular/core/testing';
import { ProviderPicker } from './provider-picker';
import { ChatStore } from '../chat-store';
import { appConfig } from '../app.config';

describe('ProviderPicker', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [ProviderPicker], providers: appConfig.providers }),
  );

  it('renders a provider select and a one-click model select-button row before sign-in', () => {
    const f = TestBed.createComponent(ProviderPicker);
    f.detectChanges();
    expect(f.nativeElement.querySelectorAll('p-select').length).toBe(1);
    expect(f.nativeElement.querySelectorAll('p-selectbutton').length).toBe(1);
  });

  it('the model select-button offers one button per model of the selected provider', () => {
    const store = TestBed.inject(ChatStore);
    const f = TestBed.createComponent(ProviderPicker);
    f.detectChanges();

    const expectedModels = store.providers().find((p) => p.id === store.selectedProvider())!.models;
    const buttons = f.nativeElement.querySelectorAll(
      '.model-tabs .p-togglebutton, .model-tabs [role="button"]',
    );
    expect(buttons.length).toBe(expectedModels.length);
  });

  it('highlights the active model button', async () => {
    const store = TestBed.inject(ChatStore);
    const f = TestBed.createComponent(ProviderPicker);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    await Promise.resolve();
    f.detectChanges();

    const buttons = Array.from(
      f.nativeElement.querySelectorAll('.model-tabs [role="button"]'),
    ) as HTMLElement[];
    const active = buttons.find((b) => b.getAttribute('aria-label') === 'Claude Haiku 4.5');
    expect(active?.getAttribute('data-p-checked')).toBe('true');
    expect(store.selectedModel()).toBe('claude-haiku-4-5-20251001');
  });

  it('clicking a model button switches the store selection in one click', () => {
    const store = TestBed.inject(ChatStore);
    const f = TestBed.createComponent(ProviderPicker);
    f.detectChanges();

    const otherModel = store
      .providers()
      .find((p) => p.id === store.selectedProvider())!
      .models.at(-1)!;
    const label = Array.from(f.nativeElement.querySelectorAll('.model-tabs [role="button"]')).find(
      (el) => (el as HTMLElement).textContent?.includes(otherModel.title),
    ) as HTMLElement | undefined;
    expect(label).toBeTruthy();
    label!.click();
    f.detectChanges();

    expect(store.selectedModel()).toBe(otherModel.id);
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
