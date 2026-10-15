import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CarteGriseService } from '../../services/carte-grise.service';

type AnyRecord = Record<string, any>;

@Component({
  selector: 'app-vehicle',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vehicle.component.html',
  styleUrls: ['./vehicle.component.css']
})
export class VehicleComponent {
  @Output() onContinue = new EventEmitter<any>();
  @Output() onBack = new EventEmitter<void>();

  isVerifying: boolean = false;
  isVerified: boolean = false;
  isProcessing: boolean = false;
  error: string = '';

  vehicleData = {
    numeroImmatriculation: '',
    marqueVehicule: '',
    numeroVIN: '',
    numeroSerie: '',
    datePremiereImmatriculation: '',
    nomProprietaire: '',
    adresse: '',
    numeroCIN: '',
    typeConstructeur: ''
  };

  verificationResult = {
    isValid: false,
    message: '',
    numeroVIN: ''
  };

  constructor(private carteGriseService: CarteGriseService) {}

  verifyVehicle() {
    if (!this.vehicleData.numeroImmatriculation || !this.vehicleData.numeroVIN) {
      this.error = 'Veuillez remplir tous les champs du véhicule';
      return;
    }

    this.isVerifying = true;
    this.error = '';

    // Simulate verification delay
    setTimeout(() => {
      this.isVerifying = false;
      this.isVerified = true;
      this.verificationResult = {
        isValid: true,
        message: 'Véhicule BYD Authentifié',
        numeroVIN: this.vehicleData.numeroVIN
      };
    }, 1500);
  }

  importImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (file) {
        this.processCarteGrise(file);
      }
    };
    input.click();
  }

  processCarteGrise(file: File) {
    this.isProcessing = true;
    this.error = '';

    this.carteGriseService.extractCarteGrise(file).subscribe({
      next: (response) => {
        const extractedData = this.extractPayloadData(response as AnyRecord);

        if (extractedData) {
          this.vehicleData = {
            numeroImmatriculation: this.getField(extractedData, ['numeroImmatriculation', 'immatriculation']) || '',
            marqueVehicule: this.getField(extractedData, ['marqueVehicule', 'marque']) || '',
            numeroVIN: this.getField(extractedData, ['numeroVIN', 'numeroSerie', 'numero_serie']) || '',
            numeroSerie: this.getField(extractedData, ['numeroSerie', 'numeroVIN', 'numero_serie']) || '',
            datePremiereImmatriculation: this.normalizeDateValue(
              this.getField(extractedData, ['datePremiereImmatriculation', 'date_premiere_immatriculation']) || ''
            ),
            nomProprietaire: this.getField(extractedData, ['nomProprietaire', 'rawNomComplet']) || '',
            adresse: this.getField(extractedData, ['adresse']) || '',
            numeroCIN: this.getField(extractedData, ['numeroCIN']) || '',
            typeConstructeur: this.getField(extractedData, ['typeConstructeur']) || ''
          };

          this.isVerified = false;
          this.verificationResult = {
            isValid: false,
            message: '',
            numeroVIN: ''
          };

          if (!this.vehicleData.numeroImmatriculation && !this.vehicleData.numeroVIN) {
            this.error = 'Extraction OCR effectuée, mais aucun champ exploitable n\'a été trouvé.';
          }
        } else {
          this.error = this.getErrorMessage(response) || 'Échec de l\'extraction des données du véhicule';
        }
        this.isProcessing = false;
      },
      error: (err) => {
        this.error = this.getErrorMessage(err?.error || err) || 'Erreur lors du traitement de l\'image';
        this.isProcessing = false;
      }
    });
  }

  private extractPayloadData(response: AnyRecord | undefined): AnyRecord | null {
    if (!response || typeof response !== 'object') {
      return null;
    }

    if (response['data'] && typeof response['data'] === 'object') {
      return response['data'] as AnyRecord;
    }

    if (response['Data'] && typeof response['Data'] === 'object') {
      return response['Data'] as AnyRecord;
    }

    return response;
  }

  private getField(source: AnyRecord, keys: string[]): string | null {
    for (const key of keys) {
      if (source[key] !== undefined && source[key] !== null && source[key] !== '') {
        return String(source[key]);
      }

      const pascalKey = key.charAt(0).toUpperCase() + key.slice(1);
      if (source[pascalKey] !== undefined && source[pascalKey] !== null && source[pascalKey] !== '') {
        return String(source[pascalKey]);
      }
    }

    return null;
  }

  private getErrorMessage(errorLike: any): string {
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

  private normalizeDateValue(rawDate: string): string {
    if (!rawDate) {
      return '';
    }

    const isoMatch = rawDate.match(/^\d{4}-\d{2}-\d{2}/);
    if (isoMatch) {
      return isoMatch[0];
    }

    const slashMatch = rawDate.match(/^(\d{4})\/(\d{2})\/(\d{2})$/);
    if (slashMatch) {
      return `${slashMatch[1]}-${slashMatch[2]}-${slashMatch[3]}`;
    }

    return '';
  }

  continueToOtp() {
    if (!this.isVerified) {
      this.error = 'Veuillez vérifier votre véhicule d\'abord';
      return;
    }
    this.onContinue.emit(this.vehicleData);
  }

  goBack() {
    this.onBack.emit();
  }
}
