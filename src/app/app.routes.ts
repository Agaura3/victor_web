import { Routes } from '@angular/router';
import { WelcomeComponent } from './pages/welcome/welcome';
import { RegisterComponent } from './pages/register/register';
import { LoginComponent } from './pages/login/login';
import { ForgotPasswordComponent } from './pages/forgot-password';
import { BookSlotComponent } from './pages/book-slot/book-slot';
import { CheckInComponent } from './pages/check-in/check-in';
import { CheckOutComponent } from './pages/check-out/check-out';
import { authGuard } from './common/auth.guard';
import { roleGuard } from './common/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'welcome', component: WelcomeComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', loadComponent: () => import('./pages/reset-password').then(m => m.ResetPasswordComponent) },
  { path: 'book-slot', component: BookSlotComponent },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'user',
    loadComponent: () => import('./pages/user/user').then(m => m.UserComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: [3] }
  },
  {
    path: 'reports',
    loadComponent: () => import('./pages/reports/reports').then(m => m.ReportsComponent),
    canActivate: [authGuard]
  },
  {
    path: 'audit-logs',
    loadComponent: () => import('./pages/audit-logs/audit-logs').then(m => m.AuditLogsComponent),
    canActivate: [authGuard]
  },
  {
    path: 'setting',
    loadComponent: () => import('./pages/setting/setting').then(m => m.SettingComponent),
    canActivate: [authGuard]
  },
  {
    path: 'load-qr/:visitId',
    loadComponent: () => import('./pages/load-qr/load-qr').then(m => m.LoadQrComponent)
  },
  {
    path: 'qr-code/:visitId',
    loadComponent: () => import('./pages/qr-code/qr-code').then(m => m.QrCodeComponent)
  },
  {
    path: 'check-in/:visitId',
    component: CheckInComponent,
    canActivate: [authGuard]
  },
  {
    path: 'check-out/:visitId',
    component: CheckOutComponent,
    canActivate: [authGuard]
  },
];
