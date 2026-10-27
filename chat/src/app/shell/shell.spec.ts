import { TestBed } from '@angular/core/testing';
import { Shell } from './shell';
import { appConfig } from '../app.config';

describe('Shell', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => TestBed.configureTestingModule({ imports: [Shell], providers: appConfig.providers }));
  afterEach(() => { window.matchMedia = originalMatchMedia; });

  it('renders rail, thread and panel on desktop', () => {
    window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as any;
    const f = TestBed.createComponent(Shell); f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('.rail')).toBeTruthy();
    expect(el.querySelector('.thread')).toBeTruthy();
    expect(el.querySelector('.panel')).toBeTruthy();
  });
  it('collapses to one column with drawers on mobile', () => {
    window.matchMedia = ((q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} })) as any;
    const f = TestBed.createComponent(Shell); f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('.rail')).toBeNull();
    expect(el.querySelector('.panel')).toBeNull();
    expect(el.querySelector('p-drawer')).toBeTruthy();
  });
  it('renders preview strip when in preview mode', () => {
    window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as any;
    const f = TestBed.createComponent(Shell);
    f.componentRef.setInput('preview', true);
    f.detectChanges();
    expect(f.nativeElement.querySelector('.preview-strip')).toBeTruthy();
  });
  it('hides preview strip when on live /chat/', () => {
    window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as any;
    const f = TestBed.createComponent(Shell);
    f.componentRef.setInput('preview', false);
    f.detectChanges();
    expect(f.nativeElement.querySelector('.preview-strip')).toBeNull();
  });
});
