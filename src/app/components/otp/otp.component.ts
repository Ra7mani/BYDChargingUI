import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OtpService } from '../../services/otp.service';

@Component({
  selector: 'app-otp',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './otp.component.html',
  styleUrl: './otp.component.css'
})
export class OtpComponent implements OnInit, OnDestroy {
  @Input() identifier: string = ''; // email or phone number
  @Output() onValidate = new EventEmitter<string>();
  @Output() onBack = new EventEmitter<void>();

  phoneNumber: string = ''; // For manual phone input
  previousIdentifier: string = '';
  otpSent: boolean = false; // Track if OTP was sent
  otpDigits: string[] = ['', '', '', '', '', ''];
  timeRemaining: number = 272; // 4:32
  isValidating: boolean = false;
  isResending: boolean = false;
  isSending: boolean = false;
  error: string = '';
  timerInterval: any;

  constructor(private otpService: OtpService) {}

  ngOnInit() {
    // If identifier is passed from parent, open OTP view and send code immediately.
    if (this.identifier) {
      this.identifier = this.normalizeIdentifier(this.identifier);
      this.phoneNumber = this.identifier;
      this.otpSent = true;
      this.sendOtpToIdentifier(this.identifier);
    }
  }

  ngOnDestroy() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      if (this.timeRemaining > 0) {
        this.timeRemaining--;
      }
    }, 1000);
  }

  getTimeDisplay(): string {
    const minutes = Math.floor(this.timeRemaining / 60);
    const seconds = this.timeRemaining % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  sendOtp() {
    if (!this.phoneNumber) {
      this.error = 'Veuillez entrer un numéro de téléphone';
      return;
    }

    const normalizedIdentifier = this.normalizeIdentifier(this.phoneNumber);
    this.identifier = normalizedIdentifier;
    this.phoneNumber = normalizedIdentifier;
    this.otpSent = true;
    this.sendOtpToIdentifier(normalizedIdentifier);
  }

  onOtpInput(index: number, event: any) {
    const value = event.target.value;
    if (value && /^\d$/.test(value)) {
      this.otpDigits[index] = value;
      if (index < 5) {
        const nextInput = document.querySelector(`[data-index="${index + 1}"]`) as HTMLInputElement;
        if (nextInput) nextInput.focus();
      }
    } else if (value === '') {
      this.otpDigits[index] = '';
    }
  }

  onBackspace(index: number, event: any) {
    if (event.key === 'Backspace' && !this.otpDigits[index] && index > 0) {
      const prevInput = document.querySelector(`[data-index="${index - 1}"]`) as HTMLInputElement;
      if (prevInput) prevInput.focus();
    }
  }

  validateOtp() {
    const otp = this.otpDigits.join('');
    if (otp.length !== 6) {
      this.error = 'OTP doit être 6 chiffres';
      return;
    }

    this.isValidating = true;
    this.error = '';

    this.otpService.verifyOtp({
      identifier: this.normalizeIdentifier(this.identifier),
      otp
    }).subscribe({
      next: (response) => {
        if (this.isOtpApiSuccess(response)) {
          this.onValidate.emit(otp);
        } else {
          this.error = response.message || 'Vérification OTP échouée';
        }
        this.isValidating = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Erreur de vérification OTP';
        this.isValidating = false;
      }
    });
  }

  resendCode() {
    const targetIdentifier = this.resolveTargetIdentifier();
    if (!targetIdentifier) {
      this.error = 'Numéro introuvable. Veuillez cliquer sur Changer numéro.';
      return;
    }

    this.identifier = targetIdentifier;
    this.phoneNumber = targetIdentifier;
    this.isResending = true;
    this.error = '';

    this.otpService.sendOtp({
      identifier: targetIdentifier
    }).subscribe({
      next: (response) => {
        if (this.isOtpApiSuccess(response)) {
          this.otpDigits = ['', '', '', '', '', ''];
          this.timeRemaining = 272;
          if (this.timerInterval) clearInterval(this.timerInterval);
          this.startTimer();
        } else {
          this.error = response.message || 'Échec du renvoi du code';
        }
        this.isResending = false;
      },
      error: (err) => {
        this.error = this.extractErrorMessage(err?.error || err) || 'Erreur lors du renvoi du code';
        this.isResending = false;
      }
    });
  }

  changeNumber() {
    this.previousIdentifier = this.identifier;
    this.otpSent = false;
    this.identifier = '';
    this.phoneNumber = '';
    this.otpDigits = ['', '', '', '', '', ''];
    this.error = '';
    this.timeRemaining = 272;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  goBackFromPhoneInput() {
    if (this.previousIdentifier) {
      this.identifier = this.previousIdentifier;
      this.phoneNumber = this.previousIdentifier;
      this.previousIdentifier = '';
      this.error = '';
      this.otpSent = true;
      this.sendOtpToIdentifier(this.identifier);
      return;
    }

    this.goBack();
  }

  goBack() {
    this.onBack.emit();
  }

  private sendOtpToIdentifier(identifier: string) {
    this.isSending = true;
    this.error = '';

    this.otpService.sendOtp({ identifier }).subscribe({
      next: (response) => {
        if (this.isOtpApiSuccess(response)) {
          this.timeRemaining = 272;
          if (this.timerInterval) {
            clearInterval(this.timerInterval);
          }
          this.startTimer();
          this.error = '';
        } else {
          this.error = response.message || 'Erreur lors de l\'envoi du code';
        }
        this.isSending = false;
      },
      error: (err) => {
        this.error = this.extractErrorMessage(err?.error || err) || 'Erreur lors de l\'envoi du code';
        this.isSending = false;
      }
    });
  }

  private resolveTargetIdentifier(): string {
    const candidates = [this.identifier, this.phoneNumber, this.previousIdentifier];

    for (const candidate of candidates) {
      const normalized = this.normalizeIdentifier(candidate);
      if (normalized) {
        return normalized;
      }
    }

    return '';
  }

  private extractErrorMessage(errorLike: any): string {
    if (!errorLike) {
      return '';
    }

    if (typeof errorLike === 'string') {
      return errorLike;
    }

    const directMessage = errorLike.message || errorLike.Message || errorLike.error || errorLike.title;
    if (directMessage && typeof directMessage === 'string') {
      return directMessage;
    }

    if (Array.isArray(errorLike.errors) && errorLike.errors.length) {
      return String(errorLike.errors[0]);
    }

    if (errorLike.errors && typeof errorLike.errors === 'object') {
      const firstKey = Object.keys(errorLike.errors)[0];
      const firstError = firstKey ? errorLike.errors[firstKey] : null;
      if (Array.isArray(firstError) && firstError.length) {
        return String(firstError[0]);
      }
      if (typeof firstError === 'string') {
        return firstError;
      }
    }

    return '';
  }

  private normalizeIdentifier(value: string): string {
    const compact = (value || '').trim().replace(/\s+/g, '');

    if (!compact) {
      return '';
    }

    if (compact.includes('@')) {
      return compact;
    }

    if (compact.startsWith('00')) {
      return `+${compact.slice(2)}`;
    }

    if (compact.startsWith('+')) {
      return compact;
    }

    if (/^216\d{8}$/.test(compact)) {
      return `+${compact}`;
    }

    if (/^0\d{8}$/.test(compact)) {
      return `+216${compact.slice(1)}`;
    }

    if (/^\d{8}$/.test(compact)) {
      return `+216${compact}`;
    }

    return compact;
  }

  private isOtpApiSuccess(response: any): boolean {
    if (!response || typeof response !== 'object') {
      return false;
    }

    if (response.success === false || response.Success === false) {
      return false;
    }

    return true;
  }
}


