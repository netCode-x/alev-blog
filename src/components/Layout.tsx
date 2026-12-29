import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import styles from '@/components/Layout.module.scss';

export default function Layout() {
    const { pathname } = useLocation();
    const isHome = pathname === '/';

    useEffect(() => {
        window.scrollTo({ top: 0 });
    }, [pathname]);

    return (
        <div className={styles.layout}>
            <Navbar />
            <main className={`${styles.layoutMain} ${!isHome ? styles.withNavOffset : ''}`}>
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}