import { createContext } from 'react';
import { User } from 'firebase/auth';

export interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  isConfigured: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  formatAuthError: (error: unknown) => string;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
