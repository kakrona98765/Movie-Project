import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from './config';

export const TOKEN_KEY = 'userToken';
export const USER_KEY = 'userData';

export type AppUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  photoURL?: string;
};

type AuthResponse = {
  token?: string;
  Token?: string;
  access_token?: string;
  is_verify?: boolean;
  user?: Record<string, unknown>;
  message?: string;
  errors?: Record<string, string[]>;
};

// 🌟 FIX 1: Moved normalizeUser up here so register/login can use it without initialization errors
export function normalizeUser(raw: Record<string, unknown>): AppUser {
  return {
    id: Number(raw.id || 0),
    firstName: String(raw.first_name ?? raw.firstName ?? ''),
    lastName: String(raw.last_name ?? raw.lastName ?? ''),
    email: String(raw.email ?? ''),
    // Correctly maps backend snake_case key to frontend camelCase key
    photoURL: raw.photo_url || raw.photoURL ? String(raw.photo_url ?? raw.photoURL) : undefined,
  };
}

function authHeaders(token?: string | null, body?: unknown): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  // Skip locking content-type if the body stream is active binary FormData
  if (!(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function getTokenFromResponse(data: AuthResponse): string | undefined {
  return data.token ?? data.Token ?? data.access_token;
}

export function getApiError(data: AuthResponse): string {
  if (data.errors) {
    const first = Object.values(data.errors)[0];
    if (Array.isArray(first) && first[0]) {
      return first[0];
    }
  }
  return data.message || 'Request failed';
}

async function apiFetch<T extends AuthResponse>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<{ response: Response; data: T }> {
  const { token, ...init } = options;
  
  const combinedHeaders = {
    ...authHeaders(token, init.body),
    ...(init.headers as Record<string, string> | undefined),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: combinedHeaders,
  });

  let data = {} as T;
  try {
    data = (await response.json()) as T;
  } catch {
    // catch-all fallback block for empty bodies
  }

  return { response, data };
}

export async function getStoredToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function saveSession(token: string, user: AppUser): Promise<void> {
  await AsyncStorage.multiSet([
    [TOKEN_KEY, token],
    [USER_KEY, JSON.stringify(user)],
  ]);
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}

export async function register(params: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: AppUser }> {
  const { response, data } = await apiFetch<AuthResponse>('/register', {
    method: 'POST',
    body: JSON.stringify({
      first_name: params.firstName,
      last_name: params.lastName,
      email: params.email,
      password: params.password,
      password_confirmation: params.password,
    }),
  });

  const token = getTokenFromResponse(data);

  if (!response.ok || !token) {
    throw new Error(getApiError(data));
  }

  const user = data.user
    ? normalizeUser(data.user)
    : normalizeUser({ email: params.email, first_name: params.firstName, last_name: params.lastName });

  await saveSession(token, user);
  return { token, user };
}

export async function login(
  email: string,
  password: string
): Promise<{ token: string; user: AppUser; isVerify: boolean }> {
  const { response, data } = await apiFetch<AuthResponse>('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  const token = getTokenFromResponse(data);

  if (token) {
    // 🌟 FIX: Pass data.user directly to normalizeUser so it extracts the image immediately on login
    const tempUser = data.user 
      ? normalizeUser(data.user) 
      : { id: 0, firstName: '', lastName: '', email, photoURL: undefined };
    await saveSession(token, tempUser);
  }

  if (!response.ok) {
    const errorMessage = getApiError(data);
    const isVerificationError = errorMessage.toLowerCase().includes('verify') || 
                                errorMessage.toLowerCase().includes('verification');

    if (isVerificationError && token) {
      return { token, user: normalizeUser(data.user ?? { email }), isVerify: false };
    }

    throw new Error(errorMessage);
  }

  if (!token) {
    throw new Error('Token missing from server response');
  }

  let user: AppUser;
  if (data.user) {
    user = normalizeUser(data.user);
  } else {
    user = await getCurrentUser(token);
  }

  await saveSession(token, user);
  return { token, user, isVerify: data.is_verify !== false };
}

export async function logout(): Promise<void> {
  const token = await getStoredToken();
  if (token) {
    try {
      await apiFetch('/logout', { method: 'POST', token });
    } catch {
      // still clean local session
    }
  }
  await clearSession();
}

export async function getCurrentUser(token?: string | null): Promise<AppUser> {
  const authToken = token ?? (await getStoredToken());
  if (!authToken) {
    throw new Error('Not authenticated');
  }

  const { response, data } = await apiFetch<AuthResponse & Record<string, unknown>>('/user', {
    method: 'GET',
    token: authToken,
  });

  if (!response.ok) {
    throw new Error(getApiError(data));
  }

  const user = normalizeUser(data as Record<string, unknown>);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function sendEmailVerificationCode(): Promise<{ debug_code?: string }> {
  const token = await getStoredToken();
  const { response, data } = await apiFetch<{ debug_code?: string; message?: string }>(
    '/email/verify/send',
    {
      method: 'POST',
      token,
    }
  );

  if (!response.ok) {
    throw new Error(getApiError(data));
  }

  return { debug_code: data.debug_code };
}

export async function checkEmailVerificationCode(code: string): Promise<void> {
  const token = await getStoredToken();
  const { response, data } = await apiFetch('/email/verify/check', {
    method: 'POST',
    token,
    body: JSON.stringify({ code }),
  });

  if (!response.ok) {
    throw new Error(getApiError(data));
  }
}

export async function sendPasswordResetCode(
  email: string
): Promise<{ debug_code?: string }> {
  const { response, data } = await apiFetch<{ debug_code?: string; message?: string }>(
    '/forgot-password/send-code',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    }
  );

  if (!response.ok) {
    throw new Error(getApiError(data));
  }

  return { debug_code: data.debug_code };
}

export async function resetPassword(params: {
  email: string;
  code: string;
  password: string;
}): Promise<void> {
  const { response, data } = await apiFetch('/forgot-password/reset', {
    method: 'POST',
    body: JSON.stringify({
      email: params.email,
      code: params.code,
      password: params.password,
      password_confirmation: params.password,
    }),
  });

  if (!response.ok) {
    throw new Error(getApiError(data));
  }
}

// 🌟 FIX 2: Re-added missing standard JSON profile update endpoint
export async function updateProfile(params: {
  firstName: string;
  lastName: string;
  email: string;
}): Promise<AppUser> {
  const token = await getStoredToken();
  const { response, data } = await apiFetch<AuthResponse & Record<string, unknown>>(
    '/user/profile',
    {
      method: 'PUT',
      token,
      body: JSON.stringify({
        first_name: params.firstName,
        last_name: params.lastName,
        email: params.email,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(getApiError(data));
  }

  const user = data.user
    ? normalizeUser(data.user)
    : normalizeUser({ first_name: params.firstName, last_name: params.lastName, email: params.email });

  if (token) {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  }
  return user;
}

export async function uploadProfilePhoto(localUri: string): Promise<AppUser> {
  const token = await getStoredToken();
  const formData = new FormData();

  const filename = localUri.split('/').pop() || 'profile.png';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : `image/png`;

  // 🌟 THE FIX: Change 'photo' to 'image' to match your backend's validation requirement
  formData.append('image', {
    uri: localUri,
    name: filename,
    type: type,
  } as any);

  const { response, data } = await apiFetch<AuthResponse & Record<string, unknown>>(
    '/user/profile-photo',
    {
      method: 'POST',
      token,
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(getApiError(data));
  }

  const user = normalizeUser(data.user || data);
  if (token) {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  }
  return user;
}

export async function updatePassword(params: {
  currentPassword: string;
  password: string;
}): Promise<void> {
  const token = await getStoredToken();
  const { response, data } = await apiFetch('/user/password', {
    method: 'PUT',
    token,
    body: JSON.stringify({
      current_password: params.currentPassword,
      password: params.password,
      password_confirmation: params.password,
    }),
  });

  if (!response.ok) {
    throw new Error(getApiError(data));
  }
}

export async function validateStoredSession(): Promise<AppUser | null> {
  const token = await getStoredToken();
  if (!token) {
    return null;
  }

  try {
    return await getCurrentUser(token);
  } catch {
    await clearSession();
    return null;
  }
}