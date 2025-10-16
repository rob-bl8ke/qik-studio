import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/',
    pathMatch: 'full'
  },
  {
    path: 'history',
    loadComponent: () => import('./components/execution-history/execution-history.component').then(m => m.ExecutionHistoryComponent)
  },
  {
    path: 'editor/new',
    loadComponent: () => import('./components/template-editor/template-editor.component').then(m => m.TemplateEditorComponent)
  },
  {
    path: 'editor/:id',
    loadComponent: () => import('./components/template-editor/template-editor.component').then(m => m.TemplateEditorComponent)
  }
];
