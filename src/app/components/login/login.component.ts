import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  usernameOrEmail: string = '';
  password: string = '';
  rememberMe: boolean = false;
  loading: boolean = false;
  error: string = '';
  successMessage: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin() {
    if (!this.usernameOrEmail || !this.password) {
      this.error = 'Username/Email and password are required';
      return;
    }

    this.loading = true;
    this.error = '';
    this.successMessage = '';

    this.authService.login({ usernameOrEmail: this.usernameOrEmail, password: this.password }).subscribe({
      next: (_response) => {
        this.loading = false;
        this.successMessage = 'Login successfully!';
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 1800);
      },
      error: (err) => {
        this.error = err.error?.message || 'Identifiants incorrects. Veuillez réessayer.';
        this.loading = false;
      }
    });
  }

  onGoogleLogin() {
    console.log('Google login');
  }

  onAppleLogin() {
    console.log('Apple login');
  }
}
