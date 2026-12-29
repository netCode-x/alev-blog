import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await login(username.trim(), password);
            navigate('/admin');
        } catch (err) {
            setError(err instanceof Error ? err.message : '登录失败');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: 420, margin: '80px auto' }}>
            <h1>后台登录</h1>
            <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
                <input
                    placeholder="用户名"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="密码"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                />
                {error && <p style={{ color: 'crimson' }}>{error}</p>}
                <button className="btn" type="submit" disabled={loading}>
                    {loading ? '登录中…' : '登录'}
                </button>
            </form>
        </div>
    );
}