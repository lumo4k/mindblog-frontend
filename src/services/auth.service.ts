import { apiRequest } from '../api';

export interface AuthUser {
    id: number;
    fullName: string;
    email: string;
    bio: string | null;
    profileImageUrl?: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface RegisterInput {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
}

interface LoginResponse {
    message: string;
    user: AuthUser;
}

interface RegisterResponse {
    message: string;
    user: AuthUser;
}

interface CurrentUserResponse {
    user: AuthUser;
}

interface LogoutResponse {
    message: string;
}

export async function login(input: LoginInput): Promise<LoginResponse> {
    return apiRequest<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(input),
    });
}

export async function register(input: RegisterInput): Promise<RegisterResponse> {
    return apiRequest<RegisterResponse>('/users', {
        method: 'POST',
        body: JSON.stringify(input),
    });
}

export async function getCurrentUser(): Promise<AuthUser> {
    const response = await apiRequest<CurrentUserResponse>('/auth/me');

    return response.user;
}

export async function logout(): Promise<void> {
    await apiRequest<LogoutResponse>('/auth/logout', {
        method: 'POST',
    });
}

export interface UpdateProfileInput {
    fullName: string;
    bio: string;
    profileImage?: File | null;
}

interface UpdateProfileResponse {
    message: string;
    user: AuthUser;
}

export async function updateProfile(input: UpdateProfileInput): Promise<AuthUser> {
    const formData = new FormData();

    formData.append('fullName', input.fullName);
    formData.append('bio', input.bio);

    if (input.profileImage) {
        formData.append('profileImage', input.profileImage);
    }

    const response = await apiRequest<UpdateProfileResponse>('/users/profile', {
        method: 'PATCH',
        body: formData,
    });

    return response.user;
}
