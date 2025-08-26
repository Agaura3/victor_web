import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpService } from '../../common/http.service';
import { NotificationService } from '../../common/notification.service';
import { Router } from '@angular/router';
import { AuthService } from '../../common/auth.service';
import { BottomNavigationComponent } from '../../common/bottom-navigation';

interface WifiSettingsDto {
  ssid: string;
  password: string;
}

@Component({
  selector: 'app-setting',
  standalone: true,
  imports: [CommonModule, FormsModule, BottomNavigationComponent],
  templateUrl: './setting.html',
  styleUrl: './setting.scss'
})
export class SettingComponent {
  private http = inject(HttpService);
  private notify = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private auth = inject(AuthService);

  loading = false;
  saving = false;

  // Header state
  greeting = 'GOOD MORNING!';
  dateTime = '';
  firstName = '';

  // Form state
  ssid = '';
  password = '';

  ngOnInit() {
    const now = new Date();
    const hours = now.getHours();
    if (hours < 12) this.greeting = 'GOOD MORNING!';
    else if (hours < 18) this.greeting = 'GOOD AFTERNOON!';
    else this.greeting = 'GOOD EVENING!';
    this.dateTime = now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: '2-digit' }) +
      ' | ' + now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true });
    this.firstName = this.auth.getFirstName() ?? '';

    this.fetchWifiSettings();
  }

  private getErrorMessage(error: any, fallback: string): string {
    try {
      if (error) {
        if (typeof error === 'string') return error;
        if (error.error) {
          if (typeof error.error === 'string' && error.error.trim() !== '') return error.error;
          if (typeof error.error === 'object' && error.error.message) return String(error.error.message);
        }
        if (error.message) return String(error.message);
        if (error.statusText) return String(error.statusText);
      }
    } catch {}
    return fallback;
  }

  fetchWifiSettings() {
    this.loading = true;
    this.http.get<WifiSettingsDto>('/Settings/wifi').subscribe({
      next: (res) => {
        this.ssid = res?.ssid ?? '';
        this.password = res?.password ?? '';
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.notify.error(this.getErrorMessage(err, 'Failed to load WiFi settings'));
        this.cdr.detectChanges();
      }
    });
  }

  saveWifiSettings() {
    const body: WifiSettingsDto = {
      ssid: (this.ssid || '').trim(),
      password: this.password || ''
    };

    if (!body.ssid || !body.password) {
      this.notify.warning('Please provide both SSID and password');
      return;
    }

    this.saving = true;
    this.http.put<any>('/Settings/wifi', body).subscribe({
      next: () => {
        this.saving = false;
        this.notify.success('WiFi settings updated');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.saving = false;
        this.notify.error(this.getErrorMessage(err, 'Failed to update WiFi settings'));
        this.cdr.detectChanges();
      }
    });
  }

  onLogout() {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }
}


