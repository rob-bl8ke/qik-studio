import { Routes } from '@angular/router';
import { ShellComponent } from './core/layout/shell/shell.component';
import { LoginComponent } from './features/auth/login/login.component';

export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      {
        path: '',
        redirectTo: 'bundles',
        pathMatch: 'full'
      },
      {
        path: 'login',
        component: LoginComponent
      },
      {
        path: 'bundles',
        loadChildren: () => import('./features/bundles/bundles.routes').then(m => m.BUNDLES_ROUTES)
      }
    ]
  }
];
