import service from '@/requestConfig/request';
import { unwrap } from '@/api/helper';

export interface LoginResponse {
    token: string;
    tokenType: string;
    expiresIn: number;
    user: {
        id: number;
        username: string;
        nickname: string;
        role: 'ADMIN' | 'USER';
    };
}

export const authApi = {
    login: (username: string, password: string) =>
        unwrap<LoginResponse>(
            service.post<LoginResponse>('/auth/login', { username, password }),
        ),

    register: (payload: {
        username: string;
        password: string;
        nickname?: string;
        email?: string;
    }) =>
        unwrap<LoginResponse>(
            service.post<LoginResponse>('/auth/register', payload),
        ),
};