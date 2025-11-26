
import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterModule, FormsModule, CommonModule],
  templateUrl: './register.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  authService = inject(AuthService);
  router = inject(Router);

  username = signal('');
  email = signal('');
  password = signal('');
  isLoading = signal(false);

  ngOnInit() {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/app/dashboard']);
    }
  }

  register() {
    this.isLoading.set(true);
    this.authService.register(this.username(), this.email(), this.password()).subscribe({
      next: (success) => {
        if (!success) {
          // Handle registration failure, e.g., show an error message
        }
        // Navigation is handled by auth service
      },
      error: () => this.isLoading.set(false),
      complete: () => this.isLoading.set(false)
    });
  }
}
