import { Routes } from '@angular/router';

export const BUNDLES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/bundle-list/bundle-list.component')
      .then(m => m.BundleListComponent)
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./pages/bundle-editor/bundle-editor.component')
      .then(m => m.BundleEditorComponent)
  }
];
