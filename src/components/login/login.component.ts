
import { Component, ChangeDetectionStrategy, signal, inject, OnInit } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, FormsModule, CommonModule],
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);

  email = signal('wanzofc@example.com');
  password = signal('password');
  error = signal<string | null>(null);
  isLoading = signal(false);

  ngOnInit() {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/app/dashboard']);
    }
  }

  login() {
    this.isLoading.set(true);
    this.error.set(null);
    this.authService.login(this.email(), this.password()).subscribe({
      next: (response) => {
        if (!response.success) {
          this.error.set('Invalid credentials. Please try again.');
        }
        // Navigation is handled by AuthService
      },
      error: () => {
        this.error.set('An unexpected error occurred. Please try again.');
        this.isLoading.set(false);
      },
      complete: () => {
        this.isLoading.set(false);
      }
    });
  }
}
