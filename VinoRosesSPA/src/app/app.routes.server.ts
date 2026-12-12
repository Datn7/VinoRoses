import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  // Love pages are private and fetched in the browser.
  { path: 'love/:id', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
