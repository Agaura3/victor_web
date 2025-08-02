import { Routes } from '@angular/router';
import { WelcomeComponent } from './pages/welcome/welcome';
import { RegisterComponent } from './pages/register/register';
import { LoginComponent } from './pages/login/login';
import { BookSlotComponent } from './pages/book-slot/book-slot';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'welcome', component: WelcomeComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'book-slot', component: BookSlotComponent },
  {
    path: 'load-qr/:visitId',
    loadComponent: () => import('./pages/load-qr/load-qr').then(m => m.LoadQrComponent)
  },
];
