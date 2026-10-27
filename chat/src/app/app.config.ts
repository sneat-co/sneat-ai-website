import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import { primeUILicense } from './primeui-license.local';
import { routes } from './app.routes';

// PrimeNG Aura's default primary is emerald (#10b981); white label text on
// that background is 2.53:1, below WCAG AA for normal text. Swap the primary
// ramp for the Sneat teal so the button resolves against the 500/600 steps
// (white on #0f766e is 5.4:1) while staying in styled mode with the Aura
// preset (never unstyled).
const SneatPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#effaf8',
      100: '#d9f0ec',
      200: '#b3e1da',
      300: '#7fcbc0',
      400: '#3fa79a',
      500: '#0f766e',
      600: '#0b5c56',
      700: '#0a4a45',
      800: '#083b37',
      900: '#062f2c',
      950: '#031a18',
    },
  },
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    providePrimeNG({
      theme: { preset: SneatPreset, options: { darkModeSelector: '.sneat-dark' } },
      license: primeUILicense,
    }),
  ],
};
