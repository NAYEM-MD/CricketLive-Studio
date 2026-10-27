import React, { useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';
import { formatAuthError } from '../utils/authErrors';
import { AuthContext } from './authContextInstance';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // onAuthStateChanged manages session restoration from browserLocalPersistence
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setCurrentUser(user);
        setLoading(false);
      },
      (error) => {
        console.error('Firebase Auth state listener error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    if (!isFirebaseConfigured) {
      throw new Error(
        'Firebase is not configured. Please supply VITE_FIREBASE_* environment variables in .env.local.'
      );
    }
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const register = async (email: string, pass: string) => {
    if (!isFirebaseConfigured) {
      throw new Error(
        'Firebase is not configured. Please supply VITE_FIREBASE_* environment variables in .env.local.'
      );
    }
    await createUserWithEmailAndPassword(auth, email, pass);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const resetPassword = async (email: string) => {
    if (!isFirebaseConfigured) {
      throw new Error(
        'Firebase is not configured. Please supply VITE_FIREBASE_* environment variables in .env.local.'
      );
    }
    await sendPasswordResetEmail(auth, email);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        isConfigured: isFirebaseConfigured,
        login,
        register,
        logout,
        resetPassword,
        formatAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
