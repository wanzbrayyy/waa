
import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import { effect } from '@angular/core';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent {
  authService = inject(AuthService);
  currentUser = this.authService.currentUser;
  
  username = signal('');
  email = signal('');
  
  isEditing = signal(false);

  private originalUsername = '';
  private originalEmail = '';
  
  constructor() {
    effect(() => {
        const user = this.currentUser();
        if (user) {
            this.username.set(user.username);
            this.email.set(user.email);
            this.originalUsername = user.username;
            this.originalEmail = user.email;
        }
    });
  }

  editProfile(): void {
    this.isEditing.set(true);
  }

  cancelEdit(): void {
    this.username.set(this.originalUsername);
    this.email.set(this.originalEmail);
    this.isEditing.set(false);
  }

  saveProfile(): void {
    if (!this.isEditing()) return;

    this.authService.updateUser({
      username: this.username(),
      email: this.email()
    }).subscribe(updatedUser => {
      if (updatedUser) {
        this.originalUsername = updatedUser.username;
        this.originalEmail = updatedUser.email;
        this.isEditing.set(false);
      } else {
        // Handle error, maybe show a toast message
      }
    });
  }
}
