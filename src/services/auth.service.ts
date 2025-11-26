
import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { User } from '../models/user.model';
import { Observable, of } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private router = inject(Router);
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api'; // Ganti jika backend Anda berjalan di port lain

  currentUser = signal<User | null>(null);
  isLoggedIn = computed(() => !!this.currentUser());
  
  private tempUserIdFor2fa = signal<string | null>(null);

  constructor() {
    this.checkAuthStatus().subscribe();
  }

  checkAuthStatus(): Observable<User | null> {
    return this.http.get<User>(`${this.apiUrl}/auth/status`).pipe(
      tap(user => {
        if (user) {
          this.currentUser.set(user);
        }
      }),
      catchError(() => {
        this.currentUser.set(null);
        return of(null);
      })
    );
  }

  login(email: string, password: string): Observable<{ success: boolean; twoFactorEnabled: boolean }> {
    return this.http.post<{ message: string, twoFactorEnabled: boolean, userId: string }>(`${this.apiUrl}/auth/login`, { email, password }).pipe(
      map(response => {
        if (response.twoFactorEnabled) {
          this.tempUserIdFor2fa.set(response.userId);
          this.router.navigate(['/2fa-verify']);
        } else {
          // Fetch user data to set currentUser
          this.checkAuthStatus().subscribe(() => {
             this.router.navigate(['/app/dashboard']);
          });
        }
        return { success: true, twoFactorEnabled: response.twoFactorEnabled };
      }),
      catchError(() => of({ success: false, twoFactorEnabled: false }))
    );
  }

  completeLoginWith2fa(token: string): Observable<boolean> {
     return this.http.post<User>(`${this.apiUrl}/auth/verify-2fa`, { token }).pipe(
      tap(user => {
        this.currentUser.set(user);
        this.tempUserIdFor2fa.set(null);
        this.router.navigate(['/app/dashboard']);
      }),
      map(() => true),
      catchError(() => of(false))
    );
  }

  register(username: string, email: string, password: string): Observable<boolean> {
     return this.http.post(`${this.apiUrl}/auth/register`, { username, email, password }).pipe(
       tap(() => this.router.navigate(['/login'])),
       map(() => true),
       catchError(() => of(false))
     );
  }

  logout() {
    this.http.post(`${this.apiUrl}/auth/logout`, {}).subscribe(() => {
      this.currentUser.set(null);
      this.tempUserIdFor2fa.set(null);
      this.router.navigate(['/landing']);
    });
  }

  updateUser(data: Partial<User>): Observable<User | null> {
      return this.http.put<User>(`${this.apiUrl}/user/profile`, data).pipe(
          tap(updatedUser => {
              this.currentUser.set(updatedUser);
          }),
          catchError(() => of(null))
      );
  }

  generate2faSecret(): Observable<{ secret: string; qrCodeUrl: string } | null> {
      return this.http.post<{ secret: string; qrCodeUrl: string }>(`${this.apiUrl}/user/2fa/generate`, {}).pipe(
          catchError(() => of(null))
      );
  }

  enable2fa(token: string, secret: string): Observable<boolean> {
     return this.http.post<{ success: boolean }>(`${this.apiUrl}/user/2fa/enable`, { token, secret }).pipe(
         tap(response => {
             if (response.success) {
                 this.currentUser.update(user => user ? { ...user, twoFactorEnabled: true } : null);
             }
         }),
         map(response => response.success),
         catchError(() => of(false))
     );
  }

  disable2fa(): Observable<boolean> {
      return this.http.post<{ success: boolean }>(`${this.apiUrl}/user/2fa/disable`, {}).pipe(
          tap(response => {
              if (response.success) {
                   this.currentUser.update(user => user ? { ...user, twoFactorEnabled: false, twoFactorSecret: null } : null);
              }
          }),
          map(response => response.success),
          catchError(() => of(false))
      );
  }

  // Session management methods would also be converted to HTTP calls
  // For now, these are left as placeholders
  addSession(session: any) { console.log('HTTP call to add session'); }
  deleteSession(sessionId: string) { console.log('HTTP call to delete session'); }
  updateSession(session: any) { console.log('HTTP call to update session'); }
}
