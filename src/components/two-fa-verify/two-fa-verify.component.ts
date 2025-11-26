
import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-two-fa-verify',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './two-fa-verify.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TwoFaVerifyComponent implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);

  token = signal('');
  error = signal<string | null>(null);
  isLoading = signal(false);

  ngOnInit() {
    // Logic to redirect if not in 2FA flow can be improved with guards,
    // but for now, we rely on AuthService state.
  }

  verify() {
    this.isLoading.set(true);
    this.error.set(null);

    this.authService.completeLoginWith2fa(this.token()).subscribe({
      next: (success) => {
        if (!success) {
          this.error.set('Invalid verification code. Please try again.');
        }
        // On success, authService handles navigation.
      },
      error: () => {
         this.error.set('An error occurred during verification.');
         this.isLoading.set(false);
      },
      complete: () => {
        this.isLoading.set(false);
      }
    });
  }
}
