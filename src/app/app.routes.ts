import { Routes } from '@angular/router';
import { WelcomeComponent } from './pages/welcome/welcome';
import { RegisterDetailComponent } from './pages/register-detail/register-detail';
import { LoginComponent } from './pages/login/login';

export const routes: Routes = [
  { path: 'welcome', component: WelcomeComponent },
  { path: 'register-detail', component: RegisterDetailComponent },
  { path: 'login', component: LoginComponent },
];
