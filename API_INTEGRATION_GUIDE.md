# BYD Charging UI - Backend API Integration Guide

## Overview
The Angular application is now fully integrated with the BYD Charging Gateway backend APIs running on `http://localhost:5025`.

## Backend API Specifications

### Authentication Endpoints

#### Login
**Endpoint:** `POST /api/auth/login`

**Request:**
```json
{
  "usernameOrEmail": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "success": boolean,
  "token": "string (JWT token)",
  "message": "string",
  "data": {}
}
```

#### Register
**Endpoint:** `POST /api/auth/register`

**Request:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "confirmPassword": "string"
}
```

**Response:**
```json
{
  "success": boolean,
  "token": "string (JWT token)",
  "message": "string",
  "data": {}
}
```

### OTP Endpoints

#### Send OTP
**Endpoint:** `POST /api/otp/send`

**Request:**
```json
{
  "identifier": "string (email or phone number)"
}
```

**Response:**
```json
{
  "success": boolean,
  "message": "string",
  "data": {}
}
```

#### Verify OTP
**Endpoint:** `POST /api/otp/verify`

**Request:**
```json
{
  "identifier": "string (email or phone number)",
  "otp": "string (6 digits)"
}
```

**Response:**
```json
{
  "success": boolean,
  "message": "string",
  "data": {}
}
```

### Vehicle CarteGrise OCR Endpoint

#### Extract Vehicle Information
**Endpoint:** `POST /api/carte-grise-ocr/extract`

**Request:** FormData
- `image`: File (registration card image)

**Response:**
```json
{
  "success": boolean,
  "message": "string",
  "data": {
    "immatriculation": "string",
    "marque": "string",
    "modele": "string",
    "numero_serie": "string",
    "date_premiere_immatriculation": "string",
    ...
  }
}
```

---

## Services Architecture

### 1. **AuthService** (`src/app/services/auth.service.ts`)
Handles user authentication and registration.

**Key Methods:**
- `login(credentials: LoginRequest): Observable<AuthResponse>` 
- `register(data: RegisterRequest): Observable<AuthResponse>` 
- `getToken(): string | null` 
- `setToken(token: string): void` 
- `isAuthenticated(): boolean` 
- `logout(): void` 

**Usage Example:**
```typescript
this.authService.login({ 
  usernameOrEmail: 'rahmani_2024', 
  password: 'password123' 
}).subscribe({
  next: (response) => {
    if (response.success) {
      this.authService.setToken(response.token);
      this.router.navigate(['/dashboard']);
    }
  }
});
```

### 2. **OtpService** (`src/app/services/otp.service.ts`)
Manages OTP (One-Time Password) verification.

**Key Methods:**
- `sendOtp(request: OtpSendRequest): Observable<OtpResponse>` 
- `verifyOtp(request: OtpVerifyRequest): Observable<OtpResponse>` 

**Usage Example:**
```typescript
this.otpService.verifyOtp({
  identifier: 'rahmani@email.com',
  otp: '123456'
}).subscribe({
  next: (response) => {
    if (response.success) {
      // OTP verified successfully
    }
  }
});
```

### 3. **CarteGriseService** (`src/app/services/carte-grise.service.ts`)
Extracts vehicle information from registration card images using OCR.

**Key Methods:**
- `extractCarteGrise(imageFile: File): Observable<CarteGriseOcrResponse>` 

**Usage Example:**
```typescript
this.carteGriseService.extractCarteGrise(file).subscribe({
  next: (response) => {
    if (response.success) {
      console.log('Vehicle Info:', response.data);
    }
  }
});
```

---

## Component Integration

### Login Component
- **Route:** `/login`
- **Integrated API:** `POST /api/auth/login`
- **Flow:** 
  1. User enters username/email and password
  2. Calls `AuthService.login()`
  3. On success, stores token and navigates to dashboard
  4. Displays error message on failure

### Signup Component - 3-Step Process

#### Step 1: Personal Information
- **Fields:** `username`, `email`, `password`, `confirmPassword`
- **Validation:** Form validation with password strength indicator
- **Action:** Proceed to Step 2

#### Step 2: Vehicle Information
- **Component:** `VehicleComponent`
- **Options:** 
  - Manual entry (text input)
  - OCR scanning (upload registration card image)
- **API Call:** `POST /api/carte-grise-ocr/extract` (when image is uploaded)
- **Action:** Proceed to Step 3

#### Step 3: OTP Verification
- **Component:** `OtpComponent`
- **API Calls:**
  - `POST /api/otp/send` (on component load and resend)
  - `POST /api/otp/verify` (when user submits 6-digit code)
- **Final Action:** Submit registration via `AuthService.register()`

### Vehicle Component
- **Integrated API:** `POST /api/carte-grise-ocr/extract`
- **Features:**
  - Manual vehicle data entry
  - Automatic OCR extraction from image
  - Vehicle verification simulation
  - Data passed to next step

### OTP Component
- **Integrated APIs:**
  - `POST /api/otp/send` - Resend OTP code
  - `POST /api/otp/verify` - Verify OTP code
- **Features:**
  - 6-digit input with auto-focus
  - Countdown timer (4:32)
  - Resend functionality
  - Error handling and validation

---

## Configuration

### Environment Files

**Development** (`src/environments/environment.ts`):
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5025'
};
```

**Production** (`src/environments/environment.prod.ts`):
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.bydcharging.com'
};
```

### HTTP Interceptor
The auth interceptor (`src/app/interceptors/auth.interceptor.ts`) automatically adds JWT token to all requests:

```
Authorization: Bearer <token>
```

### App Configuration
In `src/app/app.config.ts`, HTTP client is configured with the auth interceptor:

```typescript
provideHttpClient(withInterceptors([authInterceptor]))
```

---

## Type Definitions

### AuthService Types
```typescript
interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface AuthResponse {
  token?: string;
  message: string;
  success: boolean;
  data?: any;
}
```

### OtpService Types
```typescript
interface OtpSendRequest {
  identifier: string; // email or phone number
}

interface OtpVerifyRequest {
  identifier: string;
  otp: string;
}

interface OtpResponse {
  message: string;
  success: boolean;
  data?: any;
}
```

### CarteGriseService Types
```typescript
interface CarteGriseOcrResponse {
  success: boolean;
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
```

---

## Token Management

### Storage
Tokens are stored in `localStorage` with key `token`:
```typescript
localStorage.setItem('token', response.token);
```

### Automatic Injection
The HTTP interceptor automatically includes the token in all API requests:
```
Authorization: Bearer <token>
```

### Retrieval & Validation
```typescript
const token = this.authService.getToken(); // Get stored token
const isAuth = this.authService.isAuthenticated(); // Check if authenticated
```

---

## Error Handling

All services include comprehensive error handling:

```typescript
this.authService.login(credentials).subscribe({
  next: (response) => { 
    // Success handling
  },
  error: (err) => {
    this.error = err.error?.message || 'Error occurred';
    console.error('Login error:', err);
  }
});
```

### Common Error Scenarios
- Invalid credentials
- Network errors
- Server errors (500+)
- Validation errors (400)
- Unauthorized (401)

---

## Route Protection

Use the auth guard to protect routes that require authentication:

```typescript
const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuardFn] },
];
```

---

## Running the Application

### Prerequisites
- Backend running: `http://localhost:5025`
- Node.js and npm installed

### Start Dev Server
```bash
npm start
```

Application available at: `http://localhost:4200`

### Build for Production
```bash
npm run build
```

---

## Testing the Integration

### Using Swagger UI
- Navigate to: `http://localhost:5025/swagger/index.html`
- Test endpoints directly from the UI

### From Angular App
1. **Registration:** Navigate to `/signup`
2. **Login:** Navigate to `/login`
3. **Vehicle OCR:** Upload registration card image in Step 2
4. **OTP Verification:** Enter 6-digit code in Step 3

---

## Troubleshooting

### CORS Issues
If you encounter CORS errors, ensure backend has proper CORS configuration for `http://localhost:4200`

### Token Not Working
1. Check token is stored: `localStorage.getItem('token')`
2. Verify token format in Network tab (should have `Bearer ` prefix)
3. Check token expiration

### API Timeouts
- Increase timeout in interceptor if needed
- Check backend is running and accessible

---

## Next Steps

1. **Create Dashboard Component** - Post-login landing page
2. **Implement Route Guards** - Protect authenticated routes using `authGuardFn`
3. **Add Global Error Handler** - Centralized error handling interceptor
4. **Implement Refresh Token Flow** - For better security
5. **Add Loading Indicators** - Visual feedback during API calls
6. **Setup User Profile** - Save user data in app state/service

