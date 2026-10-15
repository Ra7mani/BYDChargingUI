import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface CarteGriseOcrResponse {
  success?: boolean;
  data?: {
    immatriculation?: string;
    marque?: string;
    modele?: string;
    numero_serie?: string;
    date_premiere_immatriculation?: string;
    [key: string]: any;
  };
  message: string;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CarteGriseService {
  private apiUrl = `${environment.apiUrl}/api/carte-grise-ocr`;

  constructor(private http: HttpClient) { }

  extractCarteGrise(imageFile: File): Observable<CarteGriseOcrResponse> {
    const imageFormData = new FormData();
    imageFormData.append('image', imageFile, imageFile.name);

    return this.http.post<CarteGriseOcrResponse>(`${this.apiUrl}/extract`, imageFormData).pipe(
      catchError(() => {
        const fileFormData = new FormData();
        fileFormData.append('file', imageFile, imageFile.name);
        return this.http.post<CarteGriseOcrResponse>(`${this.apiUrl}/extract`, fileFormData);
      })
    );
  }
}
