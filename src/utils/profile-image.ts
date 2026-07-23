import { API_URL } from '../api';

interface ProfileImageUser {
    id: number;
    updatedAt?: string;
    profileImageUrl?: string | null;
}

export function getUserProfileImageUrl(user: ProfileImageUser, version?: string | number): string {
    const baseUrl = user.profileImageUrl?.trim() || `${API_URL}/users/${user.id}/profile-image`;

    const cacheVersion = version ?? user.updatedAt;

    if (!cacheVersion) {
        return baseUrl;
    }

    const separator = baseUrl.includes('?') ? '&' : '?';

    return `${baseUrl}${separator}v=${encodeURIComponent(String(cacheVersion))}`;
}
