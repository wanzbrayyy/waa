
import { Component, ChangeDetectionStrategy, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  authService = inject(AuthService);
  activeTab = signal<'password' | '2fa'>('password');

  // Password change signals
  currentPassword = signal('');
  newPassword = signal('');
  confirmPassword = signal('');

  // 2FA signals
  is2faEnabled = computed(() => this.authService.currentUser()?.twoFactorEnabled ?? false);
  qrCodeUrl = signal('');
  secret = signal('');
  otpCode = signal('');
  isGeneratingQrCode = signal(false);
  verificationError = signal<string | null>(null);

  changePassword() {
    // Implement HTTP call to backend
    console.log('Password change requested');
  }

  generate2faQrCode() {
    this.isGeneratingQrCode.set(true);
    this.qrCodeUrl.set('');
    this.secret.set('');
    this.authService.generate2faSecret().subscribe(result => {
      if (result) {
        this.qrCodeUrl.set(result.qrCodeUrl);
        this.secret.set(result.secret);
      }
      this.isGeneratingQrCode.set(false);
    });
  }

  enable2fa() {
    this.verificationError.set(null);
    this.authService.enable2fa(this.otpCode(), this.secret()).subscribe(success => {
      if (!success) {
        this.verificationError.set('Invalid OTP code. Please try again.');
      } else {
        this.otpCode.set('');
        this.secret.set('');
        this.qrCodeUrl.set('');
      }
    });
  }
  
  disable2fa() {
    this.authService.disable2fa().subscribe();
  }
}
