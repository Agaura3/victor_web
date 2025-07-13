import { Routes } from '@angular/router';
import { RegisterComponent } from './pages/register/register';
import { RegisterDetailComponent } from './pages/register-detail/register-detail';

export const routes: Routes = [
  { path: 'register', component: RegisterComponent },
  { path: 'register-detail', component: RegisterDetailComponent },
];
