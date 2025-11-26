import { Component, ChangeDetectionStrategy, signal, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './landing.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingComponent implements OnInit, OnDestroy {
  authService = inject(AuthService);
  router = inject(Router);

  typedText = signal('');
  private words = ['SECARA OTOMATIS', 'TANPA BANNED', 'DENGAN MUDAH', 'JARAK JAUH'];
  private wordIndex = 0;
  private charIndex = 0;
  private isDeleting = false;
  private typingInterval: any;

  donateAmount = signal(10000);
  isDonateModalOpen = signal(false);
  currentYear = new Date().getFullYear();

  ngOnInit() {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/app/dashboard']);
    }
    this.typingInterval = setInterval(() => this.type(), 150);
  }

  ngOnDestroy() {
    clearInterval(this.typingInterval);
  }

  type() {
    const currentWord = this.words[this.wordIndex];
    let displayText = '';

    if (this.isDeleting) {
      displayText = currentWord.substring(0, this.charIndex - 1);
      this.charIndex--;
    } else {
      displayText = currentWord.substring(0, this.charIndex + 1);
      this.charIndex++;
    }

    this.typedText.set(displayText);

    if (!this.isDeleting && this.charIndex === currentWord.length) {
      this.isDeleting = true;
      // Pause at end of word
      setTimeout(() => {}, 1000);
    } else if (this.isDeleting && this.charIndex === 0) {
      this.isDeleting = false;
      this.wordIndex = (this.wordIndex + 1) % this.words.length;
    }
  }

  features = [
    { icon: 'fa-link', title: 'PAIRING CODE MD', description: 'Koneksi mudah tanpa kamera hp kedua. Cukup masukkan nomor, dapatkan kode, dan tempel di whatsapp anda.' },
    { icon: 'fa-bug', title: 'MENU BUG & WAR', description: 'Akses eksklusif ke fitur bug seperti crash, lag, catalog bug, dan bulldozer attack untuk pengujian keamanan.' },
    { icon: 'fa-server', title: 'CLOUD SERVER 24/7', description: 'Bot berjalan di server kami. Hp mati, kuota habis, bot tetap on melayani pesan masuk.' },
    { icon: 'fa-code', title: 'CUSTOM INJECTOR', description: 'Fitur revolusioner. Tambahkan script custom anda sendiri ke dalam sesi bot langsung dari dashboard.' },
    { icon: 'fa-wallet', title: 'DONASI OTOMATIS', description: 'Sistem pembayaran qris terintegrasi. Upgrade akun atau donasi saldo diproses secara instan.' },
    { icon: 'fa-shield-alt', title: 'ANTI BANNED', description: 'Dilengkapi algoritma pintar untuk meminimalisir resiko banned saat melakukan broadcast massal.' }
  ];
}