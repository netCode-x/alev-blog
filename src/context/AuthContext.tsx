import {
    createContext,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import { authApi, type LoginResponse } from '@/api/auth';

export interface AuthUser {
    id: number;
    username: string;
    nickname: string;
    role: 'ADMIN' | 'USER';
}

interface AuthContextValue {
    user: AuthUser | null;
    login: (username: string, password: string) => Promise<AuthUser>;
    register: (payload: {
        username: string;
        password: string;
        nickname?: string;
    }) => Promise<AuthUser>;
    logout: () => void;
}

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(() => {
        const raw = localStorage.getItem(USER_KEY);
        const token = localStorage.getItem(TOKEN_KEY);
        if (!raw || !token) return null;
        try {
            return JSON.parse(raw) as AuthUser;
        } catch {
            return null;
        }
    });

    const applyLogin = (res: LoginResponse) => {
        localStorage.setItem(TOKEN_KEY, res.token);
        localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        setUser(res.user);
        return res.user;
    };

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            login: async (username, password) =>
                applyLogin(await authApi.login(username, password)),
            register: async payload =>
                applyLogin(await authApi.register(payload)),
            logout: () => {
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(USER_KEY);
                setUser(null);
            },
        }),
        [user],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}