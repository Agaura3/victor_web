import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpService } from '../../common/http.service';
import { NotificationService } from '../../common/notification.service';
import { Router } from '@angular/router';
import { AuthService } from '../../common/auth.service';
import { BottomNavigationComponent } from '../../common/bottom-navigation';

interface UserDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: number;
  isActive: boolean;
}

interface UsersResponse {
  users: UserDto[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [CommonModule, FormsModule, BottomNavigationComponent],
  templateUrl: './user.html',
  styleUrl: './user.scss'
})
export class UserComponent {
  private http = inject(HttpService);
  private notify = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private auth = inject(AuthService);

  users: UserDto[] = [];
  loading = false;
  isCreateModalOpen = false;
  isEditModalOpen = false;
  isChangePasswordModalOpen = false;

  greeting = 'GOOD MORNING!';
  dateTime = '';
  firstName = '';
  searchTerm = '';

  // Change password state
  changePasswordUserId: string | null = null;
  changeNewPassword = '';
  changeConfirmPassword = '';

  // Create form
  newFirstName = '';
  newLastName = '';
  newEmail = '';
  newPassword = '';
  newRole: number = 1;

  // Edit state
  editingUserId: string | null = null;
  editFirstName = '';
  editLastName = '';
  editRole: number = 1;

  ngOnInit() {
    this.fetchUsers();
    const now = new Date();
    const hours = now.getHours();
    if (hours < 12) this.greeting = 'GOOD MORNING!';
    else if (hours < 18) this.greeting = 'GOOD AFTERNOON!';
    else this.greeting = 'GOOD EVENING!';
    this.dateTime = now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: '2-digit' }) +
      ' | ' + now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true });
    this.firstName = this.auth.getFirstName() ?? '';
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

  fetchUsers() {
    this.loading = true;
    this.http.get<UsersResponse>('/user?PageSize=10000').subscribe({
      next: (res) => {
        this.users = (res?.users ?? []).map(u => ({
          id: u.id,
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
          role: Number(u.role),
          isActive: !!u.isActive
        }));
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.notify.error('Failed to load users');
        this.cdr.detectChanges();
      }
    });
  }

  openEditModal(user: UserDto) {
    this.editingUserId = user.id;
    this.editFirstName = user.firstName;
    this.editLastName = user.lastName;
    this.editRole = Number(user.role);
    this.isEditModalOpen = true;
  }

  cancelEdit() {
    this.editingUserId = null;
    this.editFirstName = '';
    this.editLastName = '';
    this.editRole = 1;
    this.isEditModalOpen = false;
  }

  saveEdit(userId: string) {
    const body = {
      firstName: this.editFirstName?.trim(),
      lastName: this.editLastName?.trim(),
      role: Number(this.editRole)
    };
    this.http.put<any>(`/User/${userId}`, body as any).subscribe({
      next: () => {
        this.notify.success('User updated');
        
        // Update the user in the local array instead of refetching
        const userIndex = this.users.findIndex(user => user.id === userId);
        if (userIndex !== -1) {
          this.users[userIndex] = {
            ...this.users[userIndex],
            firstName: body.firstName,
            lastName: body.lastName,
            role: body.role
          };
        }
        
        this.cancelEdit();
        this.cdr.detectChanges();
      },
      error: (err) => this.notify.error(this.getErrorMessage(err, 'Failed to update user'))
    });
  }

  createUser() {
    const body = {
      firstName: this.newFirstName?.trim(),
      lastName: this.newLastName?.trim(),
      email: this.newEmail?.trim(),
      password: this.newPassword,
      role: Number(this.newRole)
    };
    if (!body.firstName || !body.lastName || !body.email || !body.password) {
      this.notify.warning('Please fill all fields');
      return;
    }
    this.http.post<any>('/User', body).subscribe({
      next: (res) => {
        this.notify.success('User created');
        
        // Add the new user to the local array instead of refetching
        if (res && res.id) {
          const newUser: UserDto = {
            id: res.id,
            firstName: body.firstName,
            lastName: body.lastName,
            email: body.email,
            role: body.role,
            isActive: true
          };
          this.users = [...this.users, newUser];
        }
        
        // Reset form and close modal
        this.newFirstName = '';
        this.newLastName = '';
        this.newEmail = '';
        this.newPassword = '';
        this.newRole = 1;
        this.isCreateModalOpen = false;
        
        this.cdr.detectChanges();
      },
      error: (err) => this.notify.error(this.getErrorMessage(err, 'Failed to create user'))
    });
  }

  deleteUser(userId: string) {
    this.http.delete<any>(`/User/${userId}`).subscribe({
      next: () => {
        this.notify.success('User deleted');
        // Remove user from local array instead of refetching
        this.users = this.users.filter(user => user.id !== userId);
        this.cdr.detectChanges();
      },
      error: (err) => this.notify.error(this.getErrorMessage(err, 'Failed to delete user'))
    });
  }

  openCreateModal() {
    this.isCreateModalOpen = true;
  }

  closeCreateModal() {
    this.isCreateModalOpen = false;
  }

  closeEditModal() {
    this.isEditModalOpen = false;
  }

  onLogout() {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }

  get filteredUsers(): UserDto[] {
    const term = (this.searchTerm || '').trim().toLowerCase();
    if (!term) return this.users;
    return this.users.filter(u =>
      (u.firstName || '').toLowerCase().includes(term) ||
      (u.lastName || '').toLowerCase().includes(term) ||
      (u.email || '').toLowerCase().includes(term)
    );
  }

  // Change Password Modal handlers
  openChangePasswordModal(user: UserDto) {
    this.changePasswordUserId = user.id;
    this.changeNewPassword = '';
    this.changeConfirmPassword = '';
    this.isChangePasswordModalOpen = true;
  }

  closeChangePasswordModal() {
    this.isChangePasswordModalOpen = false;
    this.changePasswordUserId = null;
    this.changeNewPassword = '';
    this.changeConfirmPassword = '';
  }

  submitChangePassword() {
    const userId = this.changePasswordUserId;
    if (!userId) return;
    const newPwd = (this.changeNewPassword || '').trim();
    const confirmPwd = (this.changeConfirmPassword || '').trim();
    if (!newPwd || !confirmPwd) {
      this.notify.warning('Please enter password in both fields');
      return;
    }
    if (newPwd !== confirmPwd) {
      this.notify.warning('Passwords do not match');
      return;
    }
    const body = { newPassword: newPwd, confirmPassword: confirmPwd };
    this.http.post<any>(`/User/${userId}/change-password`, body).subscribe({
      next: () => {
        this.notify.success('Password changed successfully');
        this.closeChangePasswordModal();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.notify.error(this.getErrorMessage(err, 'Failed to change password'));
      }
    });
  }
}


