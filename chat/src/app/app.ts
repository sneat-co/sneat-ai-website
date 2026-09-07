import { Component, inject } from '@angular/core';
import { Shell } from './shell/shell';
import { ChatStore } from './chat-store';

@Component({
  selector: 'app-root',
  imports: [Shell],
  template: '<app-shell />',
})
export class App {
  /** A session persisted by a previous visit is only read back if something
   * asks Firebase for it. Nothing else does before the user clicks Sign in,
   * so without this every reload looked signed out. */
  constructor() {
    void inject(ChatStore).restore();
  }
}
