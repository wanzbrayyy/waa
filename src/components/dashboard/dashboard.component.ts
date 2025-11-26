import { Component, ChangeDetectionStrategy, inject, signal, computed, viewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Session } from '../../models/user.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  // FIX: Corrected the invalid `Change.OnPush` to `ChangeDetectionStrategy.OnPush`.
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  authService = inject(AuthService);

  currentUser = this.authService.currentUser;
  sessions = computed(() => this.currentUser()?.sessions || []);
  
  // Modals state
  isAddBotModalOpen = signal(false);
  isPairingCodeModalOpen = signal(false);
  isConfigModalOpen = signal(false);
  isCodeModalOpen = signal(false);
  
  // Data for modals
  newBotPhoneNumber = signal('');
  pairingCode = signal('');
  selectedSession = signal<Session | null>(null);
  sessionConfigData = signal<any>({});
  sessionCodeData = signal('');

  // Code Editor Elements
  codeEditorEl = viewChild<ElementRef<HTMLTextAreaElement>>('codeEditorEl');
  lineNumbersEl = viewChild<ElementRef<HTMLTextAreaElement>>('lineNumbersEl');

  lineNumbers = computed(() => {
    const code = this.sessionCodeData();
    if (!code) return '1';
    const lines = code.split('\n').length;
    return Array.from({ length: lines }, (_, i) => i + 1).join('\n');
  });

  syncScroll() {
    const editor = this.codeEditorEl()?.nativeElement;
    const lines = this.lineNumbersEl()?.nativeElement;
    if (editor && lines) {
      lines.scrollTop = editor.scrollTop;
    }
    // Also trigger re-computation of line numbers on input
    this.sessionCodeData.set(editor?.value || '');
  }


  requestPairing() {
    this.isAddBotModalOpen.set(false);
    this.pairingCode.set('ABCD-EFGH'); // Mock code
    this.isPairingCodeModalOpen.set(true);

    // Simulate adding the session after "pairing"
    setTimeout(() => {
        const newSession: Session = {
            sessionId: 'sess_' + Date.now(),
            phoneNumber: this.newBotPhoneNumber(),
            status: 'connecting',
            config: {},
        };
        this.authService.addSession(newSession);
        
        // Simulate connection status update
        setTimeout(() => {
            newSession.status = 'connected';
            this.authService.updateSession(newSession);
        }, 3000);

    }, 1000);
  }

  deleteSession(sessionId: string) {
    this.authService.deleteSession(sessionId);
  }

  openConfigModal(session: Session) {
    this.selectedSession.set(session);
    this.sessionConfigData.set({ ...session.config });
    this.isConfigModalOpen.set(true);
  }
  
  saveConfig() {
    const session = this.selectedSession();
    if (session) {
      session.config = this.sessionConfigData();
      this.authService.updateSession(session);
    }
    this.isConfigModalOpen.set(false);
  }

  openCodeModal(session: Session) {
    this.selectedSession.set(session);
    this.sessionCodeData.set(session.customCode || '');
    this.isCodeModalOpen.set(true);
  }

  saveCode() {
    const session = this.selectedSession();
    if (session) {
      session.customCode = this.sessionCodeData();
      this.authService.updateSession(session);
    }
    this.isCodeModalOpen.set(false);
  }
}