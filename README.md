# Movie Project

This is a React Native movie app for the final project. The UI uses a red movie theme, and the app uses two APIs:

- Teacher authentication API for register, login, verify email, forgot password, profile, logout, and change password.
- TMDB API for movie list, search, movie details, poster images, and cast.

No custom database is needed in React Native. The authentication data is handled by the teacher API, and movie data comes from TMDB.

## What Was Fixed

## Before And After

### API URL

Before:

```text
The app tried to use local Laravel API like 127.0.0.1:8000.
```

Problem:

```text
The teacher said we do not need to create our own backend.
The app should use the API endpoint teacher provided.
If Laravel is not running on the computer, login/register will fail.
```

After:

```text
The app now uses teacher hosted API:
https://laravel-auth-api-opal.vercel.app/api
```

Why:

```text
Everyone in class can test the app without running Laravel or database locally.
```

### Register

Before:

```text
Register saved the token and opened Verification,
but the flow was not clear about what screen should open after verify.
```

After:

```text
Register
→ save token
→ go Verification
→ verify code with token
→ go Login
```

Why:

```text
Teacher auth flow says register returns token.
That token is needed for /email/verify/check.
After successful register verification, user should login.
```

### Login

Before:

```text
Login always went to Home after getting token.
```

Problem:

```text
If user registered before but did not verify email,
the app still opened Home.
```

After:

```text
Login checks is_verify.

If is_verify = true:
→ go Home

If is_verify = false:
→ send verification code
→ go Verification
→ verify code
→ go Home
```

Why:

```text
Teacher API returns is_verify to tell us if the account email is verified.
We must use that value before opening Home.
```

### Verification Screen

Before:

```text
Verification screen always sent a new code when opening.
Resend could be clicked many times.
Code paste only worked like normal input.
It only worked for account verification, not forgot password flow.
```

Problem:

```text
Register API already sends code.
Sending again automatically can spam the email.
Resend without timer can send too many emails.
Forgot password code should use forgot-password API, not email verify API.
```

After:

```text
Verification supports two modes:

type = "verify"
→ verify account code

type = "reset"
→ collect forgot-password code and go Create New Password
```

Also added:

```text
6 code boxes
auto move to next box
paste full code support
1 minute resend timer
disable resend while counting
disable resend while sending request
```

Why:

```text
It matches the teacher flow and gives better user experience.
It also prevents user double-clicking resend and sending many emails.
```

### Forgot Password

Before:

```text
Reset Password screen sent code and opened Create New Password directly.
Create New Password had code input, password input, confirm password input.
```

After:

```text
Reset Password
→ send code to email
→ Verification screen
→ enter code
→ Create New Password
→ enter new password and confirm password
→ reset password
→ Login
```

Why:

```text
This matches the mobile UI flow more clearly.
The code is checked/collected on Verification screen,
then Create New Password only focuses on password fields.
```

### Change Password

Before:

```text
Profile had Change Password row, but it did not open any real screen.
```

After:

```text
Profile
→ Change Password
→ current password
→ new password
→ confirm password
→ call /user/password with token
```

Why:

```text
Change password is a protected API.
Only logged-in users can use it, so token is required.
```

### Local Backend Folders

Before:

```text
The project had backend and laravel-api folders.
```

Problem:

```text
These folders can make the project look like it needs its own database/backend.
But teacher said no custom backend is needed.
```

After:

```text
The React Native app code now uses teacher hosted authentication API.
The local backend folders are not needed for running this mobile app.
```

Why:

```text
Final project should focus on React Native UI, auth API flow, and TMDB movie API.
```

### 1. Authentication API URL

File:

```text
src/api/config.ts
```

The app was using a local Laravel API before. It was changed to the teacher hosted API:

```text
https://laravel-auth-api-opal.vercel.app/api
```

This means the app does not need to run local Laravel.

### 2. Auth Service

File:

```text
src/api/auth.ts
```

The auth service was updated to match the teacher API flow:

- Register
- Login
- Logout
- Get current user
- Send email verification code
- Check email verification code
- Send forgot password code
- Reset password
- Update profile
- Change password

The token is saved in AsyncStorage after register or login.

### 3. Register Flow

File:

```text
src/screens/SignUpScreen.tsx
```

Flow:

```text
Sign Up
→ call /register
→ API sends code to email
→ save token
→ go to Verification screen
→ user enters 6 digit code
→ call /email/verify/check with token
→ go to Login screen
```

Register API does not need token, but verify code needs token.

### 4. Login Flow

File:

```text
src/screens/LoginScreen.tsx
```

Flow:

```text
Login
→ call /login
→ save token
→ check is_verify
```

If `is_verify` is true:

```text
go to Home
```

If `is_verify` is false:

```text
send verification code
→ go to Verification screen
→ user enters code
→ go to Home
```

### 5. Verification Flow

File:

```text
src/screens/VerificationScreen.tsx
```

This screen now supports two types:

```text
type: "verify"
type: "reset"
```

For account verification:

```text
call /email/verify/check
```

For forgot password:

```text
collect code
→ go to Create New Password screen
```

The code input has:

- 6 boxes
- auto move to next box
- backspace to previous box
- paste full code support
- 1 minute resend timer
- resend button disabled while counting
- resend blocked while request is sending, so double click cannot send many codes

### 6. Forgot Password Flow

Files:

```text
src/screens/ResetPasswordScreen.tsx
src/screens/CreateNewPasswordScreen.tsx
```

Flow:

```text
Forgot Password
→ enter email
→ call /forgot-password/send-code
→ go to Verification screen
→ enter 6 digit code
→ go to Create New Password
→ enter new password and confirm password
→ call /forgot-password/reset
→ go to Login
```

Forgot password does not need token because the user is not logged in.

### 7. Change Password

Files:

```text
src/screens/ChangePasswordScreen.tsx
src/screens/ProfileScreen.tsx
```

The Change Password row in Profile now opens a real screen.

Flow:

```text
Profile
→ Change Password
→ enter current password
→ enter new password
→ confirm password
→ call /user/password with token
```

Change password needs token because it is only for a logged-in user.

### 8. Navigation

File:

```text
src/navigation/MainNavigation.tsx
```

Navigation was updated for:

- Verification screen params
- Create New Password params
- Change Password screen

## Movie API

File:

```text
src/api/tmdb.ts
```

TMDB is used for:

- Now playing movies
- Upcoming movies
- Top rated movies
- Popular movies
- Search movies
- Movie details
- Movie cast

## Important Token Rules

```text
Register: no token needed
Verify account: token needed
Login: no token needed
Send verify email: token needed
Forgot password send code: no token needed
Reset forgot password: no token needed
Profile: token needed
Change password: token needed
Logout: token needed
```

## How To Run

Open PowerShell:

```powershell
cd "D:\Term3 IT STEP\REACT NATIVE\Movie Project"
npx expo start --web --port 8083
```

If you want to check TypeScript:

```powershell
npx tsc --noEmit
```

## Testing Notes

If register says:

```text
The email has already been taken.
```

It means that email already exists in the teacher API database. Use a new email for testing, or use Login with the existing account.

Example new email:

```text
yourname+test1@gmail.com
```

## Summary

This project keeps its own red UI style, but the authentication flow now follows the teacher API correctly.
