import { Outlet } from 'react-router-dom';

import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';

import './DefaultLayout.css';

export function DefaultLayout() {
    return (
        <div className="default-layout">
            <Header />

            <main className="default-layout__content">
                <Outlet />
            </main>

            <Footer />
        </div>
    );
}
