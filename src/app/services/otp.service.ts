import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface OtpSendRequest {
  identifier: string; // email or phone number
}

export interface OtpVerifyRequest {
  identifier: string; // email or phone number
  otp: string;
}

export interface OtpResponse {
  message: string;
  success: boolean;
  data?: any;
}

@Injectable({
  providedIn: 'root'
})
export class OtpService {
  private apiUrl = `${environment.apiUrl}/api/otp`;

  constructor(private http: HttpClient) { }

  sendOtp(request: OtpSendRequest): Observable<OtpResponse> {
    const identifier = (request.identifier || '').trim();

    return this.http.post<OtpResponse>(`${this.apiUrl}/send`, { identifier }).pipe(
      catchError(() =>
        this.http.post<OtpResponse>(`${this.apiUrl}/send`, { phoneNumber: identifier }).pipe(
          catchError(() =>
            this.http.post<OtpResponse>(`${this.apiUrl}/send`, { phone: identifier })
          )
        )
      )
    );
  }

  verifyOtp(request: OtpVerifyRequest): Observable<OtpResponse> {
    const identifier = (request.identifier || '').trim();
    const otp = (request.otp || '').trim();

    return this.http.post<OtpResponse>(`${this.apiUrl}/verify`, { identifier, otp }).pipe(
      catchError(() =>
        this.http.post<OtpResponse>(`${this.apiUrl}/verify`, { phoneNumber: identifier, otp }).pipe(
          catchError(() =>
            this.http.post<OtpResponse>(`${this.apiUrl}/verify`, { identifier, code: otp })
          )
        )
      )
    );
  }
}
