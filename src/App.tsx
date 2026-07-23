import { Route, Routes } from 'react-router-dom';

import { DefaultLayout } from './layouts/DefaultLayout';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

function TemporaryPage({ title }: { title: string }) {
    return (
        <section
            style={{
                width: '100%',
                maxWidth: '1360px',
                minHeight: '500px',
                margin: '0 auto',
                padding: '64px 40px',
            }}
        >
            <h1>{title}</h1>
        </section>
    );
}

export default function App() {
    return (
        <Routes>
            <Route element={<DefaultLayout />}>
                <Route path="/" element={<HomePage />} />

                <Route
                    path="/articles"
                    element={<ArticlesPage />}
                />

                <Route
                    path="/articles/new"
                    element={
                        <TemporaryPage title="Novo Artigo" />
                    }
                />

                <Route
                    path="/articles/:articleId"
                    element={<ArticleDetailPage />}
                />

                <Route
                    path="/login"
                    element={<LoginPage />}
                />

                <Route
                    path="/register"
                    element={<RegisterPage />}
                />

                <Route
                    path="/dashboard"
                    element={
                        <TemporaryPage title="Dashboard" />
                    }
                />

                <Route
                    path="/settings"
                    element={
                        <TemporaryPage title="Configurações" />
                    }
                />
            </Route>
        </Routes>
    );
}