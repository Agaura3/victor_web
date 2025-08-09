import { Routes } from '@angular/router';
import { WelcomeComponent } from './pages/welcome/welcome';
import { RegisterComponent } from './pages/register/register';
import { LoginComponent } from './pages/login/login';
import { BookSlotComponent } from './pages/book-slot/book-slot';
import { authGuard } from './common/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'welcome', component: WelcomeComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'book-slot', component: BookSlotComponent },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'load-qr/:visitId',
    loadComponent: () => import('./pages/load-qr/load-qr').then(m => m.LoadQrComponent)
  },
];
