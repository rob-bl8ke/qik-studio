import { Routes } from '@angular/router';

// Placeholder for bundle routes
// Will be implemented in Phase 6
export const BUNDLES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/bundle-list/bundle-list.component')
      .then(m => m.BundleListComponent)
  },
  {
    path: ':id',
    loadComponent: () => import('./pages/bundle-editor/bundle-editor.component')
      .then(m => m.BundleEditorComponent)
  }
];
