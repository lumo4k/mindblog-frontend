import { apiRequest } from '../api';

export interface DashboardMetrics {
    articleCount: number;
    engagementCount: number;
    likeCount: number;
    averageReadingTimeMinutes: number;
}

export interface DashboardArticleCategory {
    id: number;
    name: string;
}

export interface DashboardArticle {
    id: number;
    title: string;
    summary: string;
    viewCount: number;
    likeCount: number;
    commentCount: number;
    coverImageUrl: string;
    category: DashboardArticleCategory;
    createdAt: string;
    updatedAt: string;
}

export interface DashboardActivityUser {
    id: number;
    fullName: string;
    profileImageUrl: string | null;
}

export interface DashboardActivityArticle {
    id: number;
    title: string;
}

export interface DashboardActivity {
    commentId: number;
    content: string;
    createdAt: string;
    user: DashboardActivityUser;
    article: DashboardActivityArticle;
}

export interface DashboardData {
    metrics: DashboardMetrics;
    articles: DashboardArticle[];
    activities: DashboardActivity[];
}

interface DashboardMetricsResponse {
    metrics: DashboardMetrics;
}

interface DashboardArticlesResponse {
    articles: DashboardArticle[];
}

interface DashboardActivitiesResponse {
    activities: DashboardActivity[];
}

function normalizePositiveId(value: number, entityName: string): number {
    const normalizedValue = Math.trunc(value);

    if (!Number.isInteger(normalizedValue) || normalizedValue <= 0) {
        throw new Error(`${entityName} inválido`);
    }

    return normalizedValue;
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
    const response = await apiRequest<DashboardMetricsResponse>('/users/me/dashboard');

    return response.metrics;
}

export async function getMyArticles(): Promise<DashboardArticle[]> {
    const response = await apiRequest<DashboardArticlesResponse>('/users/me/articles');

    return response.articles;
}

export async function getRecentActivity(): Promise<DashboardActivity[]> {
    const response = await apiRequest<DashboardActivitiesResponse>('/users/me/recent-activity');

    return response.activities;
}

export async function getDashboardData(): Promise<DashboardData> {
    const [metrics, articles, activities] = await Promise.all([
        getDashboardMetrics(),
        getMyArticles(),
        getRecentActivity(),
    ]);

    return {
        metrics,
        articles,
        activities,
    };
}

export async function deleteMyArticle(articleId: number): Promise<void> {
    const normalizedArticleId = normalizePositiveId(articleId, 'Artigo');

    await apiRequest<void>(`/articles/${normalizedArticleId}`, {
        method: 'DELETE',
    });
}
