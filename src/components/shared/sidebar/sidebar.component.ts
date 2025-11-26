
import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  isOpen = input.required<boolean>();
  closeSidebar = output();
  
  constructor(public authService: AuthService) {}

  navLinks = [
    { path: '/app/dashboard', icon: 'fa-tachometer-alt', name: 'Dashboard' },
    { path: '/app/profile', icon: 'fa-user', name: 'Profile' },
    { path: '/app/settings', icon: 'fa-cog', name: 'Settings' },
  ];
}
