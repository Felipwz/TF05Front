import axios from 'axios';
import { UserModel, LoginResponse, ApiListResponse, UploadResponse } from '../app.types';

const API_BASE = 'http://localhost:8080';

// Função para obter o token JWT dos cookies
function getJwtToken(): string | null {
    const value = document.cookie
        .split('; ')
        .find(row => row.startsWith('jwt='))
        ?.split('=')[1];
    return value ? decodeURIComponent(value) : null;
}

// Login
export async function loginUser(email: string, password: string): Promise<LoginResponse | { error: string }> {
    try {
        const body = new URLSearchParams({
            email,
            password
        });

        const { data } = await axios.post<LoginResponse>(`${API_BASE}/login`, body, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
        });

        return data;
    } catch (error: any) {
        return { error: error.response?.data?.error || 'Erro ao fazer login' };
    }
}

// Listar usuários
export async function getUsersList(offset: number = 0, limit: number = 10): Promise<ApiListResponse<UserModel> | { error: string }> {
    try {
        const jwt = getJwtToken();
        if (!jwt) throw new Error('Token não encontrado');

        const params = new URLSearchParams({
            offset: offset.toString(),
            limit: limit.toString(),
            orderBy: 'name,asc'
        });

        const { data } = await axios.get<ApiListResponse<UserModel>>(`${API_BASE}/api/users?${params}`, {
            headers: {
                'Authorization': `Bearer ${jwt}`
            }
        });

        return data;
    } catch (error: any) {
        return { error: error.response?.data?.error || 'Erro ao buscar usuários' };
    }
}

// Upload de imagem
export async function uploadUserImage(formData: FormData): Promise<UploadResponse | { error: string }> {
    try {
        const jwt = getJwtToken();
        if (!jwt) throw new Error('Token não encontrado');

        const { data } = await axios.post<UploadResponse>(`${API_BASE}/api/users/image`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${jwt}`
            }
        });

        return data;
    } catch (error: any) {
        return { error: error.response?.data?.error || 'Erro ao fazer upload' };
    }
}