# Movie Project

[https://github.com/kakrona98765/Movie-Project.git](https://github.com/kakrona98765/Movie-Project.git)

## Project Overview

Movie Project is a mobile application built with Expo and React Native that lets users discover, search, and save movies. It integrates with The Movie Database (TMDb) API to fetch movie lists, details, cast, and reviews. The app supports user authentication flows, persistent watchlists, and polished navigation using React Navigation.

## Key Features

- Search for movies (live search with results).
- Browse movies by category: Now Playing, Upcoming, Top Rated, Popular.
- View movie details, cast, and reviews.
- Save/remove movies to a per-user watchlist (stored locally with AsyncStorage).
- Authentication helpers (register, login, logout, profile update, password reset).
- Smooth navigation with a bottom tab bar and stack navigation for details.
- Reusable UI components and a theme system for consistent styling.

## Tech Stack

- Framework: Expo (React Native)
- Language: TypeScript
- Navigation: React Navigation (bottom-tabs, native-stack)
- Data fetching: fetch API (tmdb integration) and AsyncStorage for persistence
- Libraries: @expo/vector-icons, @react-native-async-storage/async-storage, jwt-decode
- Build tooling: Expo CLI

Refer to `package.json` for full dependency details.

## Installation & Setup

1. Clone the repository:

   git clone https://github.com/kakrona98765/Movie-Project.git
   cd Movie-Project

2. Install dependencies:

   npm install

   or

   yarn install

3. Start the app with Expo:

   npm run start

   or

   expo start

4. Open on a simulator or a physical device using the Expo app.

Notes:
- The TMDb API key is currently defined in `src/api/tmdb.ts`. Replace it with your own key if needed.
- The project uses local storage (AsyncStorage) for session tokens and the watchlist; ensure device/emulator storage is available.

## Folder Structure

- `App.tsx` — App entry; sets up the SafeArea provider and navigation.
- `src/navigation/` — Navigation setup (main stack and tab navigator).
- `src/screens/` — Screen components (Home, Search, MovieDetails, Profile, Auth screens, Watchlist, etc.).
- `src/api/` — API wrappers and auth helpers (`tmdb.ts`, `auth.ts`, `config.ts`).
- `src/components/` — Reusable UI components (e.g., `MainButton`).
- `src/theme/` — Color palette and theming constants.
- `assets/` — Images and static assets.

## Technical Details

Data fetching
- All TMDb requests are centralized in `src/api/tmdb.ts`. Important exported helpers:
  - `getMoviesByCategory(category, page)` — fetches paginated lists (now_playing, upcoming, top_rated, popular).
  - `getMovieDetails(movieId)` — fetches full movie details.
  - `getMovieCredits(movieId)` — fetches cast/crew information.
  - `getMovieReviews(movieId)` — fetches reviews for a movie.
  - `searchMovies(query)` — performs movie search.

State management
- Screens use local React state (`useState`, `useEffect`) for UI state and lifecycle. Examples:
  - `HomeScreen` uses pagination state (`page`), loading flags, and `FlatList` to render paged movie grids.
  - `SearchScreen` performs live search on text change and shows results in a `FlatList`.
  - `MovieDetailsScreen` uses `Promise.all` to fetch details, credits, and reviews concurrently for faster load times.

Persistence & auth
- `src/api/auth.ts` encapsulates authentication flows and session persistence using `AsyncStorage`:
  - Stores `TOKEN_KEY` and `USER_KEY` locally using `AsyncStorage.multiSet`/`multiGet`.
  - Exposes `register`, `login`, `logout`, `getCurrentUser`, `validateStoredSession`, `updateProfile`, and `uploadProfilePhoto` helpers.
  - `normalizeUser()` converts backend responses to a consistent frontend `AppUser` shape.

Watchlist behavior
- Watchlist is saved per-user using a storage key pattern: `watchlist_{userId}`. Users must be logged in to save movies; the UI prompts for login when necessary.

Navigation
- The app uses a bottom tab navigator (`src/navigation/TabNavigator.tsx`) with tabs: Home, Search, Watchlist, Profile. Movie details are pushed via stack navigation from multiple entry points.

Styling & components
- Centralized color tokens are in `src/theme/colors.ts`. Reusable controls (e.g., `MainButton`) ensure consistent look-and-feel.

## Contribution Guidelines

Contributions are welcome. To contribute:

1. Fork the repository and create a feature branch.
2. Make changes and ensure they are small, focused, and well-tested on device/emulator.
3. Open a pull request with a clear description of the feature or fix.

Please open issues for bugs or feature requests first so we can discuss scope and design.

---

If you'd like, I can:
- Add a code-of-conduct and a CONTRIBUTING.md template.
- Extract the TMDb key to an `.env` and show how to load it safely.
- Generate a short getting-started screencast or GIF.

Created: `README.md`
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

1. **Install dependencies:**

   ```powershell
   npm install
   ```

2. **Start the development server:**

   ```powershell
   npx expo start
   ```

   Or to run on the web:

   ```powershell
   npx expo start --web
   ```

3. **TypeScript validation (optional):**

   To check for TypeScript errors:

   ```powershell
   npx tsc --noEmit
   ```

4. **Open the app:**

   - Scan the QR code with Expo Go app (iOS/Android)
   - Or press `w` to open in a web browser
   - Or press `i` for iOS simulator / `a` for Android emulator (requires setup)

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
