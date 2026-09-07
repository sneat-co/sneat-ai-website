import { TestBed } from '@angular/core/testing';
import { Shell } from './shell';
import { appConfig } from '../app.config';

describe('Shell', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [Shell], providers: appConfig.providers }),
  );
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('renders the rail (with Settings), the thread, and a sticky composer bar on desktop', () => {
    window.matchMedia = ((q: string) => ({
      matches: false,
      media: q,
      addEventListener() {},
      removeEventListener() {},
    })) as any;
    const f = TestBed.createComponent(Shell);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('.rail')).toBeTruthy();
    expect(el.querySelector('.thread')).toBeTruthy();
    expect(el.querySelector('.composer-bar app-composer')).toBeTruthy();
    expect(el.querySelector('app-settings-panel')).toBeTruthy();
    expect(el.textContent).toContain('Settings');
  });

  it('collapses to one column with a rail drawer on mobile', () => {
    window.matchMedia = ((q: string) => ({
      matches: true,
      media: q,
      addEventListener() {},
      removeEventListener() {},
    })) as any;
    const f = TestBed.createComponent(Shell);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('.rail')).toBeNull();
    expect(el.querySelector('p-drawer')).toBeTruthy();
  });
});
