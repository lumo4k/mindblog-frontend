const DEFAULT_API_URL = '/api';

export const API_URL = (
    import.meta.env.VITE_API_URL ?? DEFAULT_API_URL
).replace(/\/$/, '');

interface ApiErrorResponse {
    message?: string;
}

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const headers = new Headers(options.headers);

    headers.set('Accept', 'application/json');

    if (
        options.body &&
        !(options.body instanceof FormData) &&
        !headers.has('Content-Type')
    ) {
        headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
        credentials: 'include',
    });

    if (!response.ok) {
        let message = 'Não foi possível concluir a requisição';

        try {
            const error =
                (await response.json()) as ApiErrorResponse;

            if (error.message) {
                message = error.message;
            }
        } catch {
            // A resposta de erro não possui JSON.
        }

        throw new Error(message);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}