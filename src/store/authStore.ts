import { create } from 'zustand';
import { User, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

interface AuthState {
  user: User | null;
  isAuthReady: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  onAuthStateChanged(auth, (user) => {
    set({ user, isAuthReady: true });
  });

  return {
    user: null,
    isAuthReady: false,
    loginWithGoogle: async () => {
      try {
        await signInWithPopup(auth, googleProvider);
      } catch (error) {
        console.error('Login failed', error);
      }
    },
    logout: async () => {
      try {
        await signOut(auth);
      } catch (error) {
        console.error('Logout failed', error);
      }
    },
  };
});
