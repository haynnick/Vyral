import { UserProfile, UserAccount, UserRole, AuthResult } from '../types';
import { submitWaitlistEntry } from './sheetService';

const ACCOUNTS_STORAGE_KEY = 'vyral_accounts_db_v2';
const CURRENT_USER_KEY = 'vyral_current_user_v2';

// Seed initial authentic accounts with passwords
const INITIAL_DEMO_ACCOUNTS: UserAccount[] = [
  {
    id: 'user_brand_demo',
    email: 'brand@voltx.com',
    passwordHash: 'password123',
    name: 'VoltX Team',
    role: 'brand',
    handle: '@voltxenergy',
    bio: 'Performance nootropic clean energy drink brand.',
    createdAt: '2026-08-01T10:00:00Z',
  },
  {
    id: 'user_clipper_demo',
    email: 'clipper.pro@gmail.com',
    passwordHash: 'password123',
    name: 'Alex Rivera',
    role: 'clipper',
    handle: '@AlexClips',
    bio: 'Full-time short-form video editor on TikTok & Reels. 25M+ views generated.',
    payoutMethod: 'PayPal (alex.clips@gmail.com)',
    createdAt: '2026-08-10T12:00:00Z',
  },
  {
    id: 'user_silkluxe_brand',
    email: 'contact@silkluxe.com',
    passwordHash: 'password123',
    name: 'SilkLuxe Haircare Labs',
    role: 'brand',
    handle: '@silkluxehair',
    bio: 'Premium organic Moroccan argan hair care brand.',
    createdAt: '2026-08-02T11:00:00Z',
  },
  {
    id: 'user_zack_creator',
    email: 'zack@reacts.com',
    passwordHash: 'password123',
    name: 'Zack Reacts',
    role: 'creator',
    handle: '@ZackReacts',
    bio: 'Gaming & streaming highlights content creator with 1.8M subscribers.',
    createdAt: '2026-08-05T14:30:00Z',
  },
  {
    id: 'user_aetheria_studio',
    email: 'partnerships@aetheriagame.com',
    passwordHash: 'password123',
    name: 'Aetheria Game Studios',
    role: 'brand',
    handle: '@AetheriaGame',
    bio: 'Indie video game development studio behind Neon Cyberpunk RPG.',
    createdAt: '2026-08-12T09:15:00Z',
  },
  {
    id: 'user_gripmaster_brand',
    email: 'team@gripmaster.com',
    passwordHash: 'password123',
    name: 'GripMaster Gear',
    role: 'brand',
    handle: '@GripMasterPro',
    bio: 'Athletic grip strength trainers and forearm fitness equipment.',
    createdAt: '2026-08-14T16:45:00Z',
  },
];

/**
 * Strips sensitive password data before returning to application state
 */
export function sanitizeUser(account: UserAccount): UserProfile {
  const { passwordHash, ...profile } = account;
  return profile;
}

/**
 * Retrieve all registered accounts from the database
 */
export function getAllAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_ACCOUNTS));
      return INITIAL_DEMO_ACCOUNTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Ensure seed accounts exist in database
      let updated = false;
      const accounts: UserAccount[] = [...parsed];
      INITIAL_DEMO_ACCOUNTS.forEach((seed) => {
        const found = accounts.some((a) => a.email.toLowerCase() === seed.email.toLowerCase());
        if (!found) {
          accounts.push(seed);
          updated = true;
        }
      });
      if (updated) {
        localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
      }
      return accounts;
    }
    return INITIAL_DEMO_ACCOUNTS;
  } catch (err) {
    console.error('Failed reading accounts database from store', err);
    return INITIAL_DEMO_ACCOUNTS;
  }
}

/**
 * Get sanitized list of all public user profiles
 */
export function getAllUsers(): UserProfile[] {
  return getAllAccounts().map(sanitizeUser);
}

/**
 * Get the currently logged-in user profile
 */
export function getCurrentUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
}

/**
 * Set the current active user session
 */
export function setCurrentUser(user: UserProfile | null): void {
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  } catch (err) {
    console.error('Failed updating current user session', err);
  }
}

/**
 * Register a new user account with password
 */
export function signUpUser(params: {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  handle?: string;
  bio?: string;
}): AuthResult {
  const normalizedEmail = params.email.trim().toLowerCase();

  // 1. Validation
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return { success: false, error: 'Please provide a valid email address.' };
  }

  if (!params.password || params.password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' };
  }

  if (!params.name || !params.name.trim()) {
    return { success: false, error: 'Please enter your name or company brand name.' };
  }

  const accounts = getAllAccounts();

  // 2. Strict Check: Does account already exist?
  const existing = accounts.find((a) => a.email.toLowerCase() === normalizedEmail);
  if (existing) {
    return {
      success: false,
      error: 'An account with this email already exists. Please sign in with your password instead.',
    };
  }

  // 3. Create new account record
  const newAccount: UserAccount = {
    id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    email: normalizedEmail,
    passwordHash: params.password,
    name: params.name.trim(),
    role: params.role,
    handle: params.handle?.trim() || `@${params.name.trim().replace(/\s+/g, '').toLowerCase()}`,
    bio: params.bio?.trim() || '',
    createdAt: new Date().toISOString(),
  };

  const updatedAccounts = [newAccount, ...accounts];
  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(updatedAccounts));

  const sanitized = sanitizeUser(newAccount);
  setCurrentUser(sanitized);

  // Sync to Google Sheet lead collector in background
  submitWaitlistEntry({
    name: newAccount.name,
    email: newAccount.email,
    role: newAccount.role,
    source: `Registered Account (${newAccount.role.toUpperCase()})`,
  }).catch((e) => console.warn('Account sheet sync error:', e));

  return { success: true, user: sanitized };
}

/**
 * Sign in to an existing account with email and password
 */
export function signInUser(email: string, password: string): AuthResult {
  const normalized = email.trim().toLowerCase();

  if (!normalized || !normalized.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  if (!password) {
    return { success: false, error: 'Please enter your account password.' };
  }

  const accounts = getAllAccounts();
  const account = accounts.find((a) => a.email.toLowerCase() === normalized);

  // 1. Account not found
  if (!account) {
    return {
      success: false,
      error: 'No account found with this email address. Please check for typos or click "Create Account" to register.',
    };
  }

  // 2. Password verification
  if (account.passwordHash !== password) {
    return {
      success: false,
      error: 'Incorrect password. Please verify your password and try again.',
    };
  }

  // 3. Successful authentication
  const sanitized = sanitizeUser(account);
  setCurrentUser(sanitized);
  return { success: true, user: sanitized };
}

/**
 * Update user password
 */
export function changePassword(userId: string, currentPass: string, newPass: string): { success: boolean; error?: string } {
  if (!newPass || newPass.length < 6) {
    return { success: false, error: 'New password must be at least 6 characters long.' };
  }

  const accounts = getAllAccounts();
  const account = accounts.find((a) => a.id === userId);

  if (!account) {
    return { success: false, error: 'Account not found.' };
  }

  if (account.passwordHash !== currentPass) {
    return { success: false, error: 'Current password does not match.' };
  }

  const updatedAccounts = accounts.map((a) => (a.id === userId ? { ...a, passwordHash: newPass } : a));
  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(updatedAccounts));

  return { success: true };
}

/**
 * Update user profile details
 */
export function updateUserProfile(id: string, updates: Partial<UserProfile>): UserProfile | null {
  const accounts = getAllAccounts();
  let updatedAccount: UserAccount | null = null;

  const updatedAccounts = accounts.map((a) => {
    if (a.id === id) {
      updatedAccount = { ...a, ...updates };
      return updatedAccount;
    }
    return a;
  });

  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(updatedAccounts));

  if (updatedAccount) {
    const sanitized = sanitizeUser(updatedAccount);
    const current = getCurrentUser();
    if (current && current.id === id) {
      setCurrentUser(sanitized);
    }
    return sanitized;
  }

  return null;
}

/**
 * Sign out of current user session
 */
export function signOutUser(): void {
  setCurrentUser(null);
}
