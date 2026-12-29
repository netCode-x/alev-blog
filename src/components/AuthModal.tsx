import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import styles from '@/components/AuthModal.module.scss';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: Props) {
    const [isLoginTab, setIsLoginTab] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, register } = useAuth();

    useEffect(() => {
        if (!isOpen) {
            setError('');
            setUsername('');
            setPassword('');
            setIsLoginTab(true);
            setLoading(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const switchTab = (loginTab: boolean) => {
        if (loading) return;
        setIsLoginTab(loginTab);
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const name = username.trim();
        if (!name || !password) {
            setError('请输入用户名和密码');
            return;
        }

        setLoading(true);
        try {
            if (isLoginTab) {
                await login(name, password);
            } else {
                await register({ username: name, password });
            }
            setUsername('');
            setPassword('');
            setError('');
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : '操作失败，请稍后重试');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.overlay} onClick={() => !loading && onClose()}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <button
                    type="button"
                    className={styles.closeBtn}
                    onClick={onClose}
                    disabled={loading}
                    aria-label="关闭"
                >
                    ×
                </button>

                <div className={styles.tabs}>
                    <button
                        type="button"
                        className={isLoginTab ? styles.active : ''}
                        onClick={() => switchTab(true)}
                        disabled={loading}
                    >
                        登录
                    </button>
                    <button
                        type="button"
                        className={!isLoginTab ? styles.active : ''}
                        onClick={() => switchTab(false)}
                        disabled={loading}
                    >
                        注册
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    {error && <p className={styles.error}>{error}</p>}
                    <input
                        type="text"
                        placeholder="用户名"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        autoComplete="username"
                        disabled={loading}
                    />
                    <input
                        type="password"
                        placeholder="密码"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete={isLoginTab ? 'current-password' : 'new-password'}
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        className="btn"
                        style={{ marginTop: '16px', width: '100%' }}
                        disabled={loading}
                    >
                        {loading
                            ? isLoginTab
                                ? '登录中…'
                                : '注册中…'
                            : isLoginTab
                                ? '登 录'
                                : '注 册'}
                    </button>
                </form>
            </div>
        </div>
    );
}