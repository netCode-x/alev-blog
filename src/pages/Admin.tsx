import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { adminApi, type PostSaveRequest } from '@/api/admin';
import {
    blogApi,
    type CategoryVO,
    type PostCardVO,
    type PostDetailVO,
    type TagVO,
} from '@/api/blog';
import styles from '@/pages/Admin.module.scss';

const PAGE_SIZE = 10;

function createSlug(title: string) {
    const base = title
        .trim()
        .toLowerCase()
        .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
        .replace(/^-+|-+$/g, '');

    return base || `post-${Date.now()}`;
}

const EMPTY_FORM: PostSaveRequest = {
    slug: '',
    title: '',
    summary: '',
    content: '',
    coverUrl: '',
    readingTime: 5,
    status: 'PUBLISHED',
    featured: false,
    pinned: false,
    categoryId: null,
    tagIds: [],
};

type PostCardWithFlags = PostCardVO & {
    featured?: boolean;
    pinned?: boolean;
};

export default function Admin() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [view, setView] = useState<'list' | 'edit'>('list');
    const [posts, setPosts] = useState<PostCardVO[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [keyword, setKeyword] = useState('');
    const [debouncedKeyword, setDebouncedKeyword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [categories, setCategories] = useState<CategoryVO[]>([]);
    const [tags, setTags] = useState<TagVO[]>([]);

    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<PostSaveRequest>(EMPTY_FORM);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!user) navigate('/login', { replace: true });
    }, [user, navigate]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedKeyword(keyword.trim());
        }, 300);
        return () => window.clearTimeout(timer);
    }, [keyword]);

    const loadList = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await adminApi.list({
                keyword: debouncedKeyword,
                page,
                pageSize: PAGE_SIZE,
            });
            setPosts(data.list);
            setTotal(data.total);

            const maxPage = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
            if (page > maxPage) {
                setPage(maxPage);
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : '加载失败');
        } finally {
            setLoading(false);
        }
    }, [debouncedKeyword, page]);

    useEffect(() => {
        if (!user || view !== 'list') return;
        loadList();
    }, [user, view, loadList]);

    useEffect(() => {
        if (!user) return;
        blogApi.categories().then(setCategories).catch(() => {});
        blogApi.tags().then(setTags).catch(() => {});
    }, [user]);

    if (!user) return null;

    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    const openNewForm = () => {
        setEditingId(null);
        setForm({ ...EMPTY_FORM });
        setView('edit');
    };

    const openEditForm = async (post: PostCardVO) => {
        try {
            const detail: PostDetailVO = await adminApi.detail(post.id);

            let currentTags = tags;
            if (currentTags.length === 0) {
                currentTags = await blogApi.tags().catch(() => []);
                if (currentTags.length > 0) setTags(currentTags);
            }
            let currentCategories = categories;
            if (currentCategories.length === 0) {
                currentCategories = await blogApi.categories().catch(() => []);
                if (currentCategories.length > 0) setCategories(currentCategories);
            }

            const tagIds =
                detail.tagIds ??
                (detail.tags ?? [])
                    .map(name => currentTags.find(t => t.name === name)?.id)
                    .filter((id): id is number => typeof id === 'number');

            const categoryId =
                detail.categoryId ??
                (detail.category
                    ? currentCategories.find(c => c.name === detail.category)?.id ?? null
                    : null);

            const postFlags = post as PostCardWithFlags;
            const featured =
                typeof detail.featured === 'boolean'
                    ? detail.featured
                    : typeof postFlags.featured === 'boolean'
                        ? postFlags.featured
                        : false;
            const pinned =
                typeof detail.pinned === 'boolean'
                    ? detail.pinned
                    : typeof postFlags.pinned === 'boolean'
                        ? postFlags.pinned
                        : false;

            setEditingId(detail.id);
            setForm({
                slug: detail.slug,
                title: detail.title,
                summary: detail.summary,
                content: detail.content,
                coverUrl: detail.cover ?? '',
                readingTime: detail.readingTime,
                status: (detail.status as PostSaveRequest['status']) ?? 'PUBLISHED',
                featured,
                pinned,
                categoryId,
                tagIds,
            });
            setView('edit');
        } catch (e) {
            alert(e instanceof Error ? e.message : '加载详情失败');
        }
    };

    const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload: PostSaveRequest = {
                ...form,
                slug: form.slug.trim() || createSlug(form.title),
                coverUrl: form.coverUrl?.trim() || undefined,
                categoryId: form.categoryId ?? null,
                tagIds: form.tagIds ?? [],
            };

            if (editingId != null) {
                await adminApi.update(editingId, payload);
            } else {
                await adminApi.create(payload);
            }

            setView('list');
            setEditingId(null);
        } catch (err) {
            alert(err instanceof Error ? err.message : '保存失败');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number, title: string) => {
        if (!window.confirm(`确定要删除文章《${title}》吗？`)) return;
        try {
            await adminApi.remove(id);

            const nextTotal = Math.max(0, total - 1);
            const nextTotalPages = Math.max(1, Math.ceil(nextTotal / PAGE_SIZE));
            if (page > nextTotalPages) {
                setPage(nextTotalPages);
            } else {
                await loadList();
            }
        } catch (e) {
            alert(e instanceof Error ? e.message : '删除失败');
        }
    };

    const toggleTag = (tagId: number) => {
        setForm(prev => ({
            ...prev,
            tagIds: prev.tagIds?.includes(tagId)
                ? prev.tagIds.filter(id => id !== tagId)
                : [...(prev.tagIds ?? []), tagId],
        }));
    };

    if (view === 'list') {
        return (
            <div className={`container ${styles.admin}`}>
                <div className={styles.header}>
                    <h1>📊 文章管理</h1>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <input
                            placeholder="搜索标题/摘要"
                            value={keyword}
                            onChange={e => {
                                setKeyword(e.target.value);
                                setPage(1);
                            }}
                        />
                        <button type="button" className="btn" onClick={openNewForm}>
                            ➕ 新建文章
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                logout();
                                navigate('/');
                            }}
                        >
                            退出登录
                        </button>
                    </div>
                </div>

                <p style={{ color: '#666', marginTop: 0 }}>
                    当前账号：{user.nickname || user.username}
                    （{user.role === 'ADMIN'
                    ? '管理员，可管理全部文章'
                    : '作者，仅可管理自己的文章'}）
                </p>

                {error && <p style={{ color: 'crimson' }}>{error}</p>}

                {loading ? (
                    <p>加载中…</p>
                ) : (
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                            <tr>
                                <th>标题</th>
                                <th>状态</th>
                                <th>作者</th>
                                <th>发布时间</th>
                                <th>标签</th>
                                <th>浏览</th>
                                <th>操作</th>
                            </tr>
                            </thead>
                            <tbody>
                            {posts.map(post => (
                                <tr key={post.id}>
                                    <td className={styles.titleCell}>{post.title}</td>
                                    <td>
                                        {post.status === 'DRAFT'
                                            ? '草稿'
                                            : post.status === 'ARCHIVED'
                                                ? '归档'
                                                : '已发布'}
                                    </td>
                                    <td>{post.authorName || '-'}</td>
                                    <td>{post.date}</td>
                                    <td>
                                        {post.tags?.map(t => `#${t}`).join(' ')}
                                    </td>
                                    <td>{post.views}</td>
                                    <td>
                                        <div className={styles.actions}>
                                            <button
                                                type="button"
                                                onClick={() => openEditForm(post)}
                                            >
                                                编辑
                                            </button>
                                            <button
                                                type="button"
                                                className={styles.deleteBtn}
                                                onClick={() => handleDelete(post.id, post.title)}
                                            >
                                                删除
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {posts.length === 0 && (
                                <tr>
                                    <td colSpan={7}>暂无文章</td>
                                </tr>
                            )}
                            </tbody>
                        </table>

                        {totalPages > 1 && (
                            <div className={styles.pagination}>
                                <button
                                    type="button"
                                    disabled={page <= 1}
                                    onClick={() => setPage(p => p - 1)}
                                >
                                    上一页
                                </button>
                                <span>
                                    {page} / {totalPages}
                                </span>
                                <button
                                    type="button"
                                    disabled={page >= totalPages}
                                    onClick={() => setPage(p => p + 1)}
                                >
                                    下一页
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className={`container ${styles.admin}`}>
            <div className={styles.header}>
                <h1>{editingId != null ? '✏️ 编辑文章' : '📝 新建文章'}</h1>
                <button
                    type="button"
                    className={styles.cancelBtn}
                    onClick={() => setView('list')}
                >
                    返回列表
                </button>
            </div>

            <form onSubmit={handleSave} className={styles.editForm}>
                <div className={styles.formGroup}>
                    <label htmlFor="post-title">标题</label>
                    <input
                        id="post-title"
                        required
                        value={form.title}
                        onChange={e => setForm({ ...form, title: e.target.value })}
                    />
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="post-slug">Slug（留空自动生成）</label>
                    <input
                        id="post-slug"
                        value={form.slug}
                        onChange={e => setForm({ ...form, slug: e.target.value })}
                    />
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="post-summary">摘要</label>
                    <input
                        id="post-summary"
                        required
                        value={form.summary}
                        onChange={e => setForm({ ...form, summary: e.target.value })}
                    />
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="post-cover">封面图片 URL</label>
                    <input
                        id="post-cover"
                        type="url"
                        value={form.coverUrl ?? ''}
                        onChange={e => setForm({ ...form, coverUrl: e.target.value })}
                    />
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="post-category">分类</label>
                    <select
                        id="post-category"
                        value={form.categoryId ?? ''}
                        onChange={e =>
                            setForm({
                                ...form,
                                categoryId: e.target.value
                                    ? Number(e.target.value)
                                    : null,
                            })
                        }
                    >
                        <option value="">无分类</option>
                        {categories.map(c => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.formGroup}>
                    <label>标签（多选）</label>
                    <div className={styles.tagOptions}>
                        {tags.map(t => (
                            <label key={t.id}>
                                <input
                                    type="checkbox"
                                    checked={form.tagIds?.includes(t.id) ?? false}
                                    onChange={() => toggleTag(t.id)}
                                />
                                #{t.name}
                            </label>
                        ))}
                        {tags.length === 0 && <span>暂无标签</span>}
                    </div>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="post-status">状态</label>
                    <select
                        id="post-status"
                        value={form.status}
                        onChange={e =>
                            setForm({
                                ...form,
                                status: e.target.value as PostSaveRequest['status'],
                            })
                        }
                    >
                        <option value="PUBLISHED">发布</option>
                        <option value="DRAFT">草稿</option>
                        <option value="ARCHIVED">归档</option>
                    </select>
                </div>

                <div className={styles.checkboxRow}>
                    <label>
                        <input
                            type="checkbox"
                            checked={!!form.featured}
                            onChange={e =>
                                setForm({ ...form, featured: e.target.checked })
                            }
                        />
                        作者推荐
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            checked={!!form.pinned}
                            onChange={e =>
                                setForm({ ...form, pinned: e.target.checked })
                            }
                        />
                        置顶
                    </label>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="post-reading-time">阅读时长 (分钟)</label>
                    <input
                        id="post-reading-time"
                        type="number"
                        min={1}
                        value={form.readingTime ?? 5}
                        onChange={e =>
                            setForm({
                                ...form,
                                readingTime: Number(e.target.value),
                            })
                        }
                    />
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="post-content">正文内容 (Markdown)</label>
                    <textarea
                        id="post-content"
                        rows={15}
                        required
                        value={form.content}
                        onChange={e => setForm({ ...form, content: e.target.value })}
                    />
                </div>

                <div className={styles.formActions}>
                    <button type="submit" className="btn" disabled={saving}>
                        {saving ? '保存中…' : '保存文章'}
                    </button>
                </div>
            </form>
        </div>
    );
}