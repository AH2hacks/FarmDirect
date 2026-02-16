import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
    auth,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    signInWithPopup,
    googleProvider,
    updateProfile,
} from '../config/firebase';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);              // Backend user profile
    const [firebaseUser, setFirebaseUser] = useState(null); // Firebase auth user
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);         // Initial auth check
    const [error, setError] = useState(null);

    // ── Listen to Firebase auth state changes ──
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
            setFirebaseUser(fbUser);

            if (fbUser) {
                // Firebase user exists — try to load backend profile
                try {
                    const res = await authAPI.login();
                    const backendUser = res.data?.data?.user;
                    setUser(backendUser);
                    setIsAuthenticated(true);
                    localStorage.setItem('farmdirect_user', JSON.stringify(backendUser));
                } catch (err) {
                    // User may not be registered in backend yet
                    if (err.status === 404 || err.data?.data?.needs_registration) {
                        // Authenticated in Firebase but not registered in backend
                        setUser(null);
                        setIsAuthenticated(false);
                    } else {
                        console.warn('Backend profile fetch failed:', err.message);
                        // Fallback: use cached data
                        const cached = localStorage.getItem('farmdirect_user');
                        if (cached) {
                            setUser(JSON.parse(cached));
                            setIsAuthenticated(true);
                        }
                    }
                }
            } else {
                setUser(null);
                setIsAuthenticated(false);
                localStorage.removeItem('farmdirect_user');
            }

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // ── Register (Firebase + Backend) ──
    const register = useCallback(async ({ email, password, role, name, phone, region, address }) => {
        setError(null);
        try {
            // 1. Create Firebase account
            const credential = await createUserWithEmailAndPassword(auth, email, password);

            // 2. Update Firebase display name
            if (name) {
                await updateProfile(credential.user, { displayName: name });
            }

            // 3. Register in backend
            const res = await authAPI.register({
                role,
                name: name || email.split('@')[0],
                phone,
                region,
                address,
            });

            const backendUser = res.data?.data?.user;
            setUser(backendUser);
            setIsAuthenticated(true);
            localStorage.setItem('farmdirect_user', JSON.stringify(backendUser));

            return backendUser;
        } catch (err) {
            const msg = err.message || err.data?.message || 'Registration failed';
            setError(msg);
            throw new Error(msg);
        }
    }, []);

    // ── Login with email + password ──
    const login = useCallback(async ({ email, password, role }) => {
        setError(null);
        try {
            // 1. Sign in with Firebase
            await signInWithEmailAndPassword(auth, email, password);

            // 2. Verify with backend (optionally pass role to validate)
            const res = await authAPI.login(role ? { role } : {});
            const backendUser = res.data?.data?.user;

            setUser(backendUser);
            setIsAuthenticated(true);
            localStorage.setItem('farmdirect_user', JSON.stringify(backendUser));

            return backendUser;
        } catch (err) {
            const msg = err.message || err.data?.message || 'Login failed';
            setError(msg);
            throw new Error(msg);
        }
    }, []);

    // ── Login with Google ──
    const loginWithGoogle = useCallback(async (role) => {
        setError(null);
        try {
            await signInWithPopup(auth, googleProvider);

            // Try to get backend profile
            try {
                const res = await authAPI.login(role ? { role } : {});
                const backendUser = res.data?.data?.user;
                setUser(backendUser);
                setIsAuthenticated(true);
                localStorage.setItem('farmdirect_user', JSON.stringify(backendUser));
                return { user: backendUser, needsRegistration: false };
            } catch (err) {
                if (err.status === 404 || err.data?.data?.needs_registration) {
                    return { user: null, needsRegistration: true };
                }
                throw err;
            }
        } catch (err) {
            const msg = err.message || 'Google login failed';
            setError(msg);
            throw new Error(msg);
        }
    }, []);

    // ── Logout ──
    const logout = useCallback(async () => {
        try {
            await signOut(auth);
        } catch (err) {
            console.error('Sign out error:', err);
        }
        setUser(null);
        setFirebaseUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('farmdirect_user');
    }, []);

    // ── Update profile ──
    const updateUserProfile = useCallback(async (data) => {
        try {
            const res = await authAPI.updateProfile(data);
            const updatedUser = res.data?.data?.user;
            setUser(updatedUser);
            localStorage.setItem('farmdirect_user', JSON.stringify(updatedUser));
            return updatedUser;
        } catch (err) {
            throw new Error(err.message || 'Profile update failed');
        }
    }, []);

    const value = {
        user,
        firebaseUser,
        isAuthenticated,
        loading,
        error,
        login,
        loginWithGoogle,
        register,
        logout,
        updateUserProfile,
        setError,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
