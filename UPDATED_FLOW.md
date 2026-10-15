# BYD Charging UI - Updated API Flow

## 🎯 Complete Signup Flow

### **STEP 1: Personal Information (→ Creates Account)**
User fills in and **registers immediately**:
- ✅ Username
- ✅ Email  
- ✅ **Telephone** (NEW)
- ✅ Password + Confirm
- ✅ Accept Terms

**Action:** `POST /api/auth/register` is called
- Account is **created immediately**
- Token is stored
- OTP is **automatically sent** to email
- Proceed to Step 2

---

### **STEP 2: Vehicle Information**
Two options for vehicle data entry:

#### Option A: OCR Scanner
1. User uploads registration card image
2. **API Call:** `POST /api/carte-grise-ocr/extract`
3. Extracts and displays:
   - numeroImmatriculation (e.g., "4135 تونس 1159")
   - marqueVehicule (e.g., "RENAULT")
   - numeroVIN (e.g., "VF1BZAP0547197859")
   - numeroCIN
   - nomProprietaire
   - adresse
   - datePremiereImmatriculation
   - typeConstructeur
   - numeroSerie

#### Option B: Manual Entry
- User manually fills in all vehicle fields
- Can verify via ERP BYD simulation

**Action:** Click "Suivant → Vérification OTP"

---

### **STEP 3: OTP Verification**
User enters 6-digit OTP code sent to email:

**Flow:**
1. OTP already sent (Step 1)
2. User enters 6 digits (auto-focus between fields)
3. Click "Valider mon compte →"
4. **API Call:** `POST /api/otp/verify`
   - identifier: user's email
   - otp: 6-digit code

**On Success:**
- ✅ Display: **"Compte créé avec succès! ✓"**
- Auto-redirect to login after 2 seconds

**Resend OTP:**
- Click "Renvoyer" button
- **API Call:** `POST /api/otp/send`
- Fresh OTP sent to email

---

## 📊 Updated Components

### **SignupComponent** (`signup.component.ts`)
```typescript
// Step 1 - Register Account
registerAccount() {
  // POST /api/auth/register
  // Stores token
  // Calls sendOtpCode()
  // Moves to Step 2
}

// Auto-send OTP
sendOtpCode() {
  // POST /api/otp/send
}

// Step 2 - Vehicle
onVehicleContinue(vehicleData) {
  // Moves to Step 3
}

// Step 3 - OTP
onOtpValidate(otp) {
  // Shows success message
  // Redirects to login in 2s
}
```

### **VehicleComponent** (`vehicle.component.ts`)
```typescript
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
}

processCarteGrise(file) {
  // POST /api/carte-grise-ocr/extract
  // Maps response to vehicleData
}
```

### **OtpComponent** (`otp.component.ts`)
```typescript
validateOtp() {
  // POST /api/otp/verify
  // { identifier, otp }
}

resendCode() {
  // POST /api/otp/send
  // { identifier }
}
```

---

## 🔄 API Calls Summary

| Step | Action | Endpoint | Method |
|------|--------|----------|--------|
| 1 | Register Account | `/api/auth/register` | POST |
| 1 | Send OTP | `/api/otp/send` | POST |
| 2 | Extract Vehicle OCR | `/api/carte-grise-ocr/extract` | POST |
| 3 | Verify OTP | `/api/otp/verify` | POST |

---

## 📝 Request/Response Examples

### Register (Step 1)
```json
// Request
{
  "username": "rahmani_2024",
  "email": "rahmani@email.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!"
}

// Response
{
  "success": true,
  "token": "eyJhbGc...",
  "message": "Registration successful"
}
```

### Send OTP
```json
// Request
{ "identifier": "rahmani@email.com" }

// Response
{
  "success": true,
  "message": "OTP sent successfully"
}
```

### Extract CarteGrise (Step 2)
```json
// Request: FormData with image file

// Response
{
  "success": true,
  "data": {
    "numeroImmatriculation": "4135 تونس 1159",
    "marqueVehicule": "RENAULT",
    "numeroVIN": "VF1BZAP0547197859",
    "nomProprietaire": "أمال بن حسن",
    "numeroCIN": "2945344",
    "adresse": "نهج اليمن...",
    "datePremiereImmatriculation": "2012-06-15T00:00:00",
    "typeConstructeur": "BZAP05",
    "confidenceScore": 100
  }
}
```

### Verify OTP (Step 3)
```json
// Request
{
  "identifier": "rahmani@email.com",
  "otp": "123456"
}

// Response
{
  "success": true,
  "message": "OTP verified successfully"
}
```

---

## 🎨 UI Updates

### Success Message
- Displays: **"Compte créé avec succès! ✓"**
- Green teal gradient box with pulse animation
- Auto-redirects to login in 2 seconds

### Error Handling
- All fields validate before API calls
- Error messages displayed with red styling
- Loading states on buttons during API calls

### Form Fields (Step 1)
- Username
- Email
- **Telephone** (added)
- Password
- Confirm Password
- Accept Terms checkbox

### Vehicle Fields (Step 2)
- Numéro Immatriculation
- Marque Véhicule
- Numéro VIN
- Numéro CIN
- Nom Propriétaire
- Adresse
- Date Première Immatriculation
- Type Constructeur

---

## ✅ Status

✅ All TypeScript types updated
✅ All API calls integrated
✅ All templates updated
✅ Error handling implemented
✅ Success message styled
✅ Loading states added
✅ Zero compilation errors

---

## 🚀 User Journey

```
1. Visit /signup
   ↓
2. Fill Personal Info (username, email, telephone, password)
   ↓
3. Click "Suivant → Véhicule BYD"
   → API: POST /api/auth/register (account created!)
   → API: POST /api/otp/send (OTP sent!)
   ↓
4. Upload/Enter Vehicle Info (Carte Grise or manual)
   → API: POST /api/carte-grise-ocr/extract (if OCR)
   ↓
5. Click "Suivant → Vérification OTP"
   ↓
6. Enter 6-digit OTP code
   ↓
7. Click "Valider mon compte →"
   → API: POST /api/otp/verify
   ↓
8. See: "Compte créé avec succès! ✓"
   ↓
9. Auto-redirect to /login (2 seconds)
```

---

## 🔐 Token Management

- **Storage:** localStorage with key `token`
- **Auto-injection:** All requests include `Authorization: Bearer <token>`
- **Retrieved:** From register response immediately after Step 1
- **Used:** For OCR and OTP API calls

