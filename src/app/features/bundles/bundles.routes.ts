import { Routes } from '@angular/router';

export const BUNDLES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/bundle-list/bundle-list.component')
      .then(m => m.BundleListComponent)
  },
  {
    path: 'edit/:id',
    redirectTo: 'edit/:id/overview',
    pathMatch: 'full'
  },
  {
    path: 'edit/:id/:section',
    loadComponent: () => import('./pages/bundle-editor/bundle-editor.component')
      .then(m => m.BundleEditorComponent)
  },
  {
    path: 'edit/:id/:section/:action',
    loadComponent: () => import('./pages/bundle-editor/bundle-editor.component')
      .then(m => m.BundleEditorComponent)
  },
  {
    path: 'edit/:id/:section/:action/:itemId',
    loadComponent: () => import('./pages/bundle-editor/bundle-editor.component')
      .then(m => m.BundleEditorComponent)
  }
];
