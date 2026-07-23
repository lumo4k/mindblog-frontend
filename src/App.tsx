import { Route, Routes } from 'react-router-dom';

import { DefaultLayout } from './layouts/DefaultLayout';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';
import { DashboardPage } from './pages/DashboardPage';
import { ArticleFormPage } from './pages/ArticleFormPage';

export default function App() {
    return (
        <Routes>
            <Route element={<DefaultLayout />}>
                <Route path="/" element={<HomePage />} />

                <Route path="/articles" element={<ArticlesPage />} />

                <Route path="/articles/new" element={<ArticleFormPage />} />

                <Route path="/articles/:articleId/edit" element={<ArticleFormPage />} />

                <Route path="/articles/:articleId" element={<ArticleDetailPage />} />

                <Route path="/login" element={<LoginPage />} />

                <Route path="/register" element={<RegisterPage />} />

                <Route path="/dashboard" element={<DashboardPage />} />

                <Route path="/settings" element={<SettingsPage />} />
            </Route>
        </Routes>
    );
}
