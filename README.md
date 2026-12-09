# Medadock App Shop — recovery workspace

This is a separate project for rebuilding the Medadock app. It does not use or modify any existing Medadock service or repository.

## Project structure
- `src/`: React + TypeScript + Vite starter interface.
- `backend/`: Express API starter and PostgreSQL schema.
- `ORIGINAL_APK_NOTES.md`: inspection notes for the supplied January 2023 APK.

## Current status and limitations
- This is a starter project, not a completed reconstruction of the original Android app.
- The frontend is a home-screen foundation; sign-in, catalogue, cart, checkout, prescription upload and payments are not yet connected.
- The backend routes are incomplete for production. Payment, OTP/password reset, order creation, file storage, delivery serviceability, admin, wallet, offers and notifications are not implemented.
- No Android Studio project or installable APK/AAB has been built yet.
- The exact API contract of the old APK still needs to be recovered and mapped.
- Existing Medadock services and DNS have not been changed.

## Run frontend
```bash
npm install
npm run dev
```

## Run backend
```bash
cd backend
npm install
cp .env.example .env
# Set DATABASE_URL and a strong JWT_SECRET in .env
npm start
```

Apply `backend/schema.sql` to the new PostgreSQL database before starting the API. Set secrets as environment variables; never commit them.
