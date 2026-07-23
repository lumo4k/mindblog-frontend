import { Navigate, Route, Routes } from 'react-router-dom';

import { DefaultLayout } from './layouts/DefaultLayout';
import { HomePage } from './pages/HomePage';
import { ArticlesPage } from './pages/ArticlesPage';

function TemporaryPage({ title }: { title: string }) {
    return (
        <section
            style={{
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

export function App() {
    return (
        <Routes>
            <Route element={<DefaultLayout />}>
                <Route index element={<HomePage />} />

                <Route path="/articles" element={<ArticlesPage />} />

                <Route path="/articles/new" element={<TemporaryPage title="Novo Artigo" />} />

                <Route
                    path="/articles/:articleId"
                    element={<TemporaryPage title="Detalhes do Artigo" />}
                />

                <Route path="/dashboard" element={<TemporaryPage title="Dashboard" />} />

                <Route path="/settings" element={<TemporaryPage title="Configurações" />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
