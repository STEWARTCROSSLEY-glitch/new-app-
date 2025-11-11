export type UserRole = 'parent' | 'child';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  profilePhoto?: string;
  phone?: string;
  createdAt: string;
  twoFactorEnabled: boolean;
}

export interface Child {
  id: string;
  parentId: string;
  name: string;
  age: number;
  birthday: string;
  profilePhoto?: string;
  deviceLinked: boolean;
  protectionLevel: 'low' | 'medium' | 'high';
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
}

export interface AuthSession {
  currentUser: User | null;
  children: Child[];
  authToken: string | null;
  sessionExpiry: number | null;
  rememberMe: boolean;
}

const AUTH_STORAGE_KEY = 'safeguard_auth_session';

export function getAuthSession(): AuthSession {
  const stored = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!stored) {
    return {
      currentUser: null,
      children: [],
      authToken: null,
      sessionExpiry: null,
      rememberMe: false,
    };
  }

  try {
    const session: AuthSession = JSON.parse(stored);

    if (session.sessionExpiry && Date.now() > session.sessionExpiry) {
      clearAuthSession();
      return {
        currentUser: null,
        children: [],
        authToken: null,
        sessionExpiry: null,
        rememberMe: false,
      };
    }

    return session;
  } catch (error) {
    console.error('Error parsing auth session:', error);
    return {
      currentUser: null,
      children: [],
      authToken: null,
      sessionExpiry: null,
      rememberMe: false,
    };
  }
}

export function setAuthSession(user: User, rememberMe: boolean = false): void {
  const daysToExpire = rememberMe ? 30 : 7;
  const sessionExpiry = Date.now() + daysToExpire * 24 * 60 * 60 * 1000;

  const session: AuthSession = {
    currentUser: user,
    children: [],
    authToken: `mock_jwt_token_${user.id}_${Date.now()}`,
    sessionExpiry,
    rememberMe,
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function updateAuthSession(updates: Partial<AuthSession>): void {
  const current = getAuthSession();
  const updated = { ...current, ...updates };
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
}

export function clearAuthSession(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function isAuthenticated(): boolean {
  const session = getAuthSession();
  return !!session.currentUser && !!session.authToken;
}

export function getCurrentUser(): User | null {
  const session = getAuthSession();
  return session.currentUser;
}

export function addChild(child: Child): void {
  const session = getAuthSession();
  session.children.push(child);
  updateAuthSession({ children: session.children });
}

export function updateChild(childId: string, updates: Partial<Child>): void {
  const session = getAuthSession();
  const childIndex = session.children.findIndex(c => c.id === childId);
  if (childIndex !== -1) {
    session.children[childIndex] = { ...session.children[childIndex], ...updates };
    updateAuthSession({ children: session.children });
  }
}

export function getChildren(): Child[] {
  const session = getAuthSession();
  return session.children;
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePassword(password: string): {
  isValid: boolean;
  strength: 'weak' | 'medium' | 'strong';
  feedback: string[];
} {
  const feedback: string[] = [];
  let strength: 'weak' | 'medium' | 'strong' = 'weak';

  if (password.length < 8) {
    feedback.push('Password must be at least 8 characters');
  }

  if (!/[A-Z]/.test(password)) {
    feedback.push('Add at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    feedback.push('Add at least one lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    feedback.push('Add at least one number');
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    feedback.push('Add at least one special character');
  }

  if (password.length >= 8 && feedback.length <= 2) {
    strength = 'medium';
  }

  if (password.length >= 12 && feedback.length === 0) {
    strength = 'strong';
  }

  return {
    isValid: feedback.length === 0,
    strength,
    feedback,
  };
}

export function mockLogin(email: string, password: string): Promise<User> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (password.length < 6) {
        reject(new Error('Invalid email or password'));
        return;
      }

      const user: User = {
        id: `user_${Date.now()}`,
        email,
        name: email.split('@')[0],
        role: 'parent',
        createdAt: new Date().toISOString(),
        twoFactorEnabled: false,
      };

      resolve(user);
    }, 1000);
  });
}

export function mockSignup(
  name: string,
  email: string,
  password: string,
  role: UserRole
): Promise<User> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!validateEmail(email)) {
        reject(new Error('Invalid email address'));
        return;
      }

      const validation = validatePassword(password);
      if (!validation.isValid) {
        reject(new Error('Password does not meet requirements'));
        return;
      }

      const user: User = {
        id: `user_${Date.now()}`,
        email,
        name,
        role,
        createdAt: new Date().toISOString(),
        twoFactorEnabled: false,
      };

      resolve(user);
    }, 1500);
  });
}
