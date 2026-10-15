import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { OtpComponent } from '../otp/otp.component';
import { VehicleComponent } from '../vehicle/vehicle.component';
import { AuthService } from '../../services/auth.service';
import { OtpService } from '../../services/otp.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, OtpComponent, VehicleComponent],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent implements OnInit {
  currentStep: number = 1;
  loading: boolean = false;
  error: string = '';
  successMessage: string = '';

  // Step 1 - Personal Info
  formData = {
    username: '',
    email: '',
    telephone: '',
    password: '',
    confirmPassword: '',
    acceptConditions: false,
    receiveOffers: false
  };

  // Step 2 - Vehicle Data
  vehicleData: any = null;

  passwordStrength: number = 0;
  passwordStrengthLabel: string = '';
  passwordStrengthColor: string = '';

  constructor(
    private authService: AuthService,
    private otpService: OtpService,
    private router: Router
  ) {
    
  }

  ngOnInit() {
    console.log('🚀 SignupComponent initialized');
  }

  onPasswordChange() {
    const password = this.formData.password;
    let strength = 0;

    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    this.passwordStrength = (strength / 4) * 100;

    if (strength <= 1) {
      this.passwordStrengthLabel = 'Mot de passe faible';
      this.passwordStrengthColor = 'weak';
    } else if (strength <= 2) {
      this.passwordStrengthLabel = 'Mot de passe moyen';
      this.passwordStrengthColor = 'medium';
    } else {
      this.passwordStrengthLabel = 'Mot de passe fort';
      this.passwordStrengthColor = 'strong';
    }
  }

  // Step 1: Register Account
  registerAccount() {
    console.log('🎯 registerAccount() called!');
    console.log('Form data:', this.formData);

    if (!this.validatePersonalInfo()) {
      console.log('❌ Validation failed');
      return;
    }

    this.loading = true;
    this.error = '';

    const registerData = {
      username: this.formData.username,
      email: this.formData.email,
      password: this.formData.password,
      confirmPassword: this.formData.confirmPassword
    };

    console.log('📤 Sending register request:', registerData);

    this.authService.register(registerData).subscribe({
      next: (response) => {
        console.log('✅ Registration next handler called');
        console.log('📥 Full Response:', response);
        console.log('✅ Registration success, user:', response.user?.username);
        this.loading = false;
        console.log('🔄 Setting currentStep to 2');
        this.currentStep = 2;
        console.log('✨ currentStep is now:', this.currentStep);
      },
      error: (err) => {
        console.error('❌ Registration error handler called');
        console.error('Error status:', err.status);
        console.error('Error body:', err.error);
        console.error('Full error:', err);
        this.loading = false;
        this.error = err.error?.message || 'Erreur lors de la création du compte. Veuillez réessayer.';
        console.log('❌ Error displayed:', this.error);
      }
    });
  }

  sendOtpCode() {
    console.log('📱 Sending OTP to phone:', this.formData.telephone);
    this.otpService.sendOtp({ identifier: this.formData.telephone }).subscribe({
      next: (response) => {
        console.log('✅ OTP sent successfully to phone:', response);
      },
      error: (err) => {
        console.error('⚠️ Failed to send OTP:', err);
        console.log('⚠️ User can resend OTP from Step 3');
        // Don't block - user can resend from OTP step
      }
    });
  }

  onVehicleContinue(vehicleData: any) {
    this.vehicleData = vehicleData;
    this.error = '';

    if (!this.formData.telephone) {
      this.error = 'Numéro de téléphone introuvable. Veuillez revenir à l\'étape 1.';
      return;
    }

    this.currentStep = 3;
  }

  onVehicleBack() {
    this.error = '';
    this.currentStep = 1;
  }

  onOtpValidate(otp: string) {
    console.log('OTP validated:', otp);
    // Show success message
    this.successMessage = 'Compte créé avec succès! ✓';
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 2000);
  }

  onOtpBack() {
    this.error = '';
    this.currentStep = 2;
  }

  validatePersonalInfo(): boolean {
    if (!this.formData.username || !this.formData.email || !this.formData.telephone || !this.formData.password) {
      this.error = 'Tous les champs sont obligatoires';
      return false;
    }

    if (this.formData.password !== this.formData.confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas';
      return false;
    }

    if (!this.formData.acceptConditions) {
      this.error = 'Veuillez accepter les conditions d\'utilisation';
      return false;
    }

    return true;
  }

  getStepLabel(step: number): string {
    switch (step) {
      case 1:
        return 'Infos personnelles';
      case 2:
        return 'Véhicule BYD';
      case 3:
        return 'Vérification OTP';
      default:
        return '';
    }
  }
}
