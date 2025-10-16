import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/',
    pathMatch: 'full'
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
