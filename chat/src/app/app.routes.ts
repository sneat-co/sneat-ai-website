import { Routes } from '@angular/router';
import { Shell } from './shell/shell';

export const routes: Routes = [
  { path: '', component: Shell, data: { preview: false } },
  { path: 'preview', component: Shell, data: { preview: true } },
  { path: 'chat', component: Shell, data: { preview: false } },
  { path: 'chat/preview', component: Shell, data: { preview: true } },
  { path: '**', redirectTo: '' },
];
