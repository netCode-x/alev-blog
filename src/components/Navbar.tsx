import {
    useState,
    useRef,
    useEffect,
    useCallback,
    useMemo,
    type CSSProperties,
    type KeyboardEvent as ReactKeyboardEvent,
    type ReactNode,
} from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import ThemeTransition from '@/components/ThemeTransition';
import AuthModal from '@/components/AuthModal';
import {
    blogApi,
    type CategoryVO,
    type PostCardVO,
    type TagVO,
} from '@/api/blog';
import styles from '@/components/Navbar.module.scss';

interface NavChild {
    label: string;
    to: string;
}

interface NavItem {
    to: string;
    label: string;
    icon: string;
    end?: boolean;
    children?: NavChild[];
}

function highlightText(text: string | undefined, query: string): ReactNode {
    if (!text) return '';
    const trimmed = query.trim();
    if (!trimmed) return text;

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) =>
        index % 2 === 1 ? (
            <mark key={index} className={styles.searchHighlight}>
                {part}
            </mark>
        ) : (
            part
        )
    );
}

export default function Navbar() {
    const { theme, toggleTheme } = useTheme();
    const { user, logout } = useAuth();
    const { pathname } = useLocation();
    const navigate = useNavigate();

    const [isOverHero, setIsOverHero] = useState(false);
    const [openNavMenu, setOpenNavMenu] = useState<string | null>(null);
    const [transitionMode, setTransitionMode] = useState<'to-dark' | 'to-light' | null>(null);
    const [authOpen, setAuthOpen] = useState(false);

    const [categories, setCategories] = useState<CategoryVO[]>([]);

    useEffect(() => {
        blogApi.categories().then(setCategories).catch(() => {});
    }, []);

    const links = useMemo<NavItem[]>(
        () => [
            { to: '/', label: '首页', icon: '💎', end: true },
            {
                to: '/categories',
                label: '分类',
                icon: '📁',
                children: categories.map(c => ({
                    label: c.name,
                    to: `/categories/${c.slug}`,
                })),
            },
            { to: '/milestones', label: '里程碑', icon: '🏆' },
            { to: '/city', label: '心中之城', icon: '📷' },
            { to: '/footprints', label: '足迹', icon: '⛳' },
            {
                to: '/explore',
                label: '探索',
                icon: '🧩',
                children: [
                    { label: '开源项目', to: '/explore/projects' },
                    { label: '友情链接', to: '/explore/links' },
                    { label: '关于本站', to: '/about' },
                ],
            },
        ],
        [categories]
    );

    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);

    const [hotPosts, setHotPosts] = useState<PostCardVO[]>([]);
    const [hotTags, setHotTags] = useState<TagVO[]>([]);
    const [searchPosts, setSearchPosts] = useState<PostCardVO[]>([]);
    const [searchLoading, setSearchLoading] = useState(false);

    const navRef = useRef<HTMLDivElement>(null);
    const closeTimerRef = useRef<number | null>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const resultListRef = useRef<HTMLDivElement>(null);

    const clearCloseTimer = useCallback(() => {
        if (closeTimerRef.current !== null) {
            window.clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
    }, []);

    const handleItemEnter = useCallback(
        (to: string) => {
            clearCloseTimer();
            setOpenNavMenu(to);
        },
        [clearCloseTimer]
    );

    const handleItemLeave = useCallback(() => {
        clearCloseTimer();
        closeTimerRef.current = window.setTimeout(() => {
            setOpenNavMenu(null);
        }, 160);
    }, [clearCloseTimer]);

    const closeSearch = useCallback(() => {
        setSearchOpen(false);
        setQuery('');
        setSearchPosts([]);
        setActiveIndex(0);
    }, []);

    const handleSearchToggle = useCallback(() => {
        setSearchOpen(prev => {
            if (!prev) {
                setQuery('');
                setActiveIndex(0);
            }
            return !prev;
        });
    }, []);

    /* ===== 深色 Hero / 深色整页时，导航栏透明白字 ===== */
    useEffect(() => {
        const updateNavState = () => {
            const y = window.scrollY;

            if (pathname === '/') {
                setIsOverHero(y <= 40);
                return;
            }

            // 里程碑整页为深色背景，始终透明
            if (pathname === '/milestones') {
                setIsOverHero(true);
                return;
            }

            if (pathname === '/about') {
                const hero = document.getElementById('about-hero');
                if (hero) {
                    const rect = hero.getBoundingClientRect();
                    setIsOverHero(rect.top <= 80 && rect.bottom > 64);
                } else {
                    setIsOverHero(true);
                }
                return;
            }

            setIsOverHero(false);
        };

        updateNavState();
        const rafId = window.requestAnimationFrame(updateNavState);

        window.addEventListener('scroll', updateNavState, { passive: true });
        window.addEventListener('resize', updateNavState, { passive: true });
        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', updateNavState);
            window.removeEventListener('resize', updateNavState);
        };
    }, [pathname]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (navRef.current && !navRef.current.contains(target)) {
                setOpenNavMenu(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        clearCloseTimer();
        setOpenNavMenu(null);
        setSearchOpen(false);
    }, [pathname, clearCloseTimer]);

    useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

    useEffect(() => {
        if (!searchOpen) return;
        const raf = window.requestAnimationFrame(() => {
            searchInputRef.current?.focus();
        });
        return () => window.cancelAnimationFrame(raf);
    }, [searchOpen]);

    useEffect(() => {
        if (!searchOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                closeSearch();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [searchOpen, closeSearch]);

    useEffect(() => {
        if (!searchOpen) return;

        if (hotPosts.length === 0) {
            blogApi
                .posts({ page: 1, pageSize: 4 })
                .then(data => setHotPosts(data.list))
                .catch(() => {});
        }
        if (hotTags.length === 0) {
            blogApi.tags().then(setHotTags).catch(() => {});
        }
    }, [searchOpen, hotPosts.length, hotTags.length]);

    const normalizedQuery = query.trim().toLowerCase();

    useEffect(() => {
        if (!searchOpen) return;

        const q = query.trim();
        if (!q) {
            setSearchPosts([]);
            setSearchLoading(false);
            return;
        }

        setSearchLoading(true);
        const timer = window.setTimeout(() => {
            blogApi
                .search(q, 20)
                .then(list => {
                    setSearchPosts(Array.isArray(list) ? list : []);
                    setActiveIndex(0);
                })
                .catch(() => setSearchPosts([]))
                .finally(() => setSearchLoading(false));
        }, 250);

        return () => window.clearTimeout(timer);
    }, [query, searchOpen]);

    const searchResults = normalizedQuery ? searchPosts : hotPosts;
    const allTags = hotTags.map(t => t.name);

    useEffect(() => {
        setActiveIndex(0);
    }, [normalizedQuery, searchOpen]);

    useEffect(() => {
        if (!searchOpen) return;
        const activeEl = resultListRef.current?.querySelector<HTMLElement>(
            `[data-search-index="${activeIndex}"]`
        );
        activeEl?.scrollIntoView({ block: 'nearest' });
    }, [activeIndex, searchOpen, searchResults.length]);

    const handleSearchKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (searchResults.length > 0) {
                setActiveIndex(prev => (prev + 1) % searchResults.length);
            }
            return;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (searchResults.length > 0) {
                setActiveIndex(
                    prev => (prev - 1 + searchResults.length) % searchResults.length
                );
            }
            return;
        }

        if (event.key === 'Enter') {
            const target = searchResults[activeIndex];
            if (target) {
                event.preventDefault();
                closeSearch();
                navigate(`/post/${target.slug}`);
            }
        }
    };

    const handleThemeToggle = () => {
        setTransitionMode(prev => {
            if (prev) return prev;
            return theme === 'light' ? 'to-dark' : 'to-light';
        });
    };

    const handleSwapTheme = useCallback(() => toggleTheme(), [toggleTheme]);
    const handleFinishTransition = useCallback(() => setTransitionMode(null), []);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const isTransparent = isOverHero;

    return (
        <>
            <header className={`${styles.navbar} ${isTransparent ? styles.transparent : ''}`}>
                <nav className={`container ${styles.navbarInner}`}>
                    <NavLink to="/" className={styles.navbarLogo}>
                        <span className={styles.logoBadge}>A</span>
                        <span className={styles.logoText}>ALEX.DEV</span>
                    </NavLink>

                    <div className={styles.navbarLinks} ref={navRef}>
                        {links.map(link => {
                            const hasChildren = !!link.children?.length;
                            const isMenuOpen = openNavMenu === link.to;

                            return (
                                <div
                                    key={link.to}
                                    className={styles.navItemWrap}
                                    onMouseEnter={() =>
                                        hasChildren && handleItemEnter(link.to)
                                    }
                                    onMouseLeave={() =>
                                        hasChildren && handleItemLeave()
                                    }
                                >
                                    <NavLink
                                        to={link.to}
                                        end={link.end}
                                        aria-haspopup={hasChildren ? 'menu' : undefined}
                                        aria-expanded={hasChildren ? isMenuOpen : undefined}
                                        className={({ isActive }) =>
                                            isActive
                                                ? `${styles.navbarLink} ${styles.active}`
                                                : styles.navbarLink
                                        }
                                        onClick={e => {
                                            if (hasChildren) {
                                                clearCloseTimer();
                                                setOpenNavMenu(null);
                                                if (pathname === link.to) {
                                                    e.preventDefault();
                                                }
                                            }
                                        }}
                                    >
                                        <span className={styles.navIcon} aria-hidden="true">
                                            {link.icon}
                                        </span>
                                        <span>{link.label}</span>
                                        {hasChildren && (
                                            <span
                                                className={`${styles.chevron} ${
                                                    isMenuOpen ? styles.chevronOpen : ''
                                                }`}
                                                aria-hidden="true"
                                            >
                                                ▾
                                            </span>
                                        )}
                                    </NavLink>

                                    {hasChildren && isMenuOpen && (
                                        <div
                                            className={styles.navDropdown}
                                            role="menu"
                                            onMouseEnter={() => handleItemEnter(link.to)}
                                            onMouseLeave={handleItemLeave}
                                        >
                                            {link.children!.map(child => (
                                                <NavLink
                                                    key={child.to}
                                                    to={child.to}
                                                    role="menuitem"
                                                    className={({ isActive }) =>
                                                        isActive
                                                            ? `${styles.navDropdownItem} ${styles.active}`
                                                            : styles.navDropdownItem
                                                    }
                                                    onClick={() => {
                                                        clearCloseTimer();
                                                        setOpenNavMenu(null);
                                                    }}
                                                >
                                                    {child.label}
                                                </NavLink>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className={styles.navbarActions}>
                        <button
                            type="button"
                            className={`${styles.iconBtn} ${
                                searchOpen ? styles.iconBtnActive : ''
                            }`}
                            aria-label={searchOpen ? '关闭搜索' : '打开搜索'}
                            aria-expanded={searchOpen}
                            aria-controls="navbar-search-panel"
                            title={searchOpen ? '关闭搜索' : '搜索'}
                            onClick={handleSearchToggle}
                        >
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <circle cx="11" cy="11" r="7" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                        </button>

                        <button
                            type="button"
                            className={`${styles.themeSwitch} ${
                                theme === 'dark' ? styles.dark : ''
                            }`}
                            onClick={handleThemeToggle}
                            aria-label="切换主题"
                            aria-pressed={theme === 'dark'}
                        >
                            <span className={styles.themeKnob}>
                                <svg
                                    width="13"
                                    height="13"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <circle cx="12" cy="12" r="3" />
                                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                </svg>
                            </span>
                        </button>

                        <div className={styles.userArea}>
                            {user ? (
                                <>
                                    <NavLink to="/admin" className={styles.userBtn}>
                                        管理
                                    </NavLink>
                                    <button
                                        type="button"
                                        className={styles.userBtn}
                                        onClick={handleLogout}
                                    >
                                        退出
                                    </button>
                                </>
                            ) : (
                                <button
                                    type="button"
                                    className={styles.loginBtn}
                                    onClick={() => setAuthOpen(true)}
                                >
                                    登录
                                </button>
                            )}
                        </div>
                    </div>
                </nav>
            </header>

            {searchOpen && (
                <div
                    className={styles.searchOverlay}
                    onMouseDown={e => {
                        if (e.target === e.currentTarget) closeSearch();
                    }}
                >
                    <div
                        id="navbar-search-panel"
                        className={styles.searchPanel}
                        role="dialog"
                        aria-modal="true"
                        aria-label="站内搜索"
                    >
                        <div className={styles.searchInputRow}>
                            <svg
                                className={styles.searchInputIcon}
                                width="19"
                                height="19"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <circle cx="11" cy="11" r="7" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>

                            <input
                                ref={searchInputRef}
                                className={styles.searchInput}
                                type="search"
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                onKeyDown={handleSearchKeyDown}
                                placeholder="搜索文章标题、摘要、标签…"
                                aria-label="搜索文章"
                                aria-controls="navbar-search-results"
                                aria-activedescendant={
                                    searchResults.length > 0
                                        ? `navbar-search-item-${activeIndex}`
                                        : undefined
                                }
                                autoComplete="off"
                                spellCheck={false}
                            />

                            {query && (
                                <button
                                    type="button"
                                    className={styles.searchClearBtn}
                                    onClick={() => {
                                        setQuery('');
                                        searchInputRef.current?.focus();
                                    }}
                                    aria-label="清空搜索词"
                                >
                                    ×
                                </button>
                            )}

                            <button
                                type="button"
                                className={styles.searchEscHint}
                                onClick={closeSearch}
                                aria-label="关闭搜索"
                            >
                                ESC
                            </button>
                        </div>

                        <div className={styles.searchBody}>
                            {!normalizedQuery ? (
                                <>
                                    {allTags.length > 0 && (
                                        <div className={styles.searchSection}>
                                            <div className={styles.searchSectionTitle}>
                                                <span
                                                    className={styles.sectionSparkle}
                                                    aria-hidden="true"
                                                >
                                                    ✦
                                                </span>
                                                热门标签
                                            </div>
                                            <div className={styles.searchQuickTags}>
                                                {allTags.slice(0, 8).map((tag, tagIdx) => (
                                                    <button
                                                        key={tag}
                                                        type="button"
                                                        className={styles.searchQuickTag}
                                                        style={
                                                            {
                                                                '--tag-index': tagIdx,
                                                            } as CSSProperties
                                                        }
                                                        onClick={() => {
                                                            setQuery(tag);
                                                            searchInputRef.current?.focus();
                                                        }}
                                                    >
                                                        #{tag}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className={styles.searchSection}>
                                        <div className={styles.searchSectionTitle}>
                                            <span
                                                className={styles.sectionSparkle}
                                                aria-hidden="true"
                                            >
                                                ✦
                                            </span>
                                            最近文章
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className={styles.searchResultHeader}>
                                    <span>
                                        {searchLoading
                                            ? '搜索中…'
                                            : searchResults.length > 0
                                                ? `找到 ${searchResults.length} 篇相关文章`
                                                : '未找到匹配文章'}
                                    </span>
                                </div>
                            )}

                            {!searchLoading && searchResults.length > 0 && (
                                <div
                                    ref={resultListRef}
                                    id="navbar-search-results"
                                    className={styles.searchResultList}
                                    role="listbox"
                                    aria-label="搜索结果"
                                >
                                    {searchResults.map((post, idx) => (
                                        <Link
                                            key={post.slug}
                                            id={`navbar-search-item-${idx}`}
                                            to={`/post/${post.slug}`}
                                            role="option"
                                            aria-selected={idx === activeIndex}
                                            data-search-index={idx}
                                            style={
                                                {
                                                    '--result-index': idx,
                                                } as CSSProperties
                                            }
                                            className={`${styles.searchResultItem} ${
                                                idx === activeIndex
                                                    ? styles.searchResultItemActive
                                                    : ''
                                            }`}
                                            onMouseEnter={() => setActiveIndex(idx)}
                                            onClick={closeSearch}
                                        >
                                            <div className={styles.searchResultMain}>
                                                <div className={styles.searchResultTitleRow}>
                                                    <span className={styles.searchResultTitle}>
                                                        {highlightText(post.title, query)}
                                                    </span>
                                                    <span className={styles.searchResultMeta}>
                                                        约 {post.readingTime} 分钟
                                                    </span>
                                                </div>

                                                <p className={styles.searchResultSummary}>
                                                    {highlightText(post.summary, query)}
                                                </p>

                                                {post.tags?.length > 0 && (
                                                    <div className={styles.searchResultTags}>
                                                        {post.tags.map(tag => (
                                                            <span
                                                                key={tag}
                                                                className={styles.searchResultTag}
                                                            >
                                                                #{highlightText(tag, query)}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <span className={styles.searchResultArrow} aria-hidden="true">
                                                ↵
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            )}

                            {!searchLoading &&
                                normalizedQuery &&
                                searchResults.length === 0 && (
                                    <div className={styles.searchEmpty}>
                                        <span className={styles.searchEmptyIcon} aria-hidden="true">
                                            🔍
                                        </span>
                                        <p>没有找到与「{query.trim()}」相关的文章</p>
                                        <button
                                            type="button"
                                            className={styles.searchEmptyReset}
                                            onClick={() => {
                                                setQuery('');
                                                searchInputRef.current?.focus();
                                            }}
                                        >
                                            清空关键词
                                        </button>
                                    </div>
                                )}
                        </div>

                        <div className={styles.searchFooter}>
                            <span className={styles.searchFooterHint}>
                                <kbd>↑</kbd>
                                <kbd>↓</kbd>
                                选择
                            </span>
                            <span className={styles.searchFooterHint}>
                                <kbd>↵</kbd>
                                打开
                            </span>
                            <span className={styles.searchFooterHint}>
                                <kbd>ESC</kbd>
                                关闭
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {transitionMode && (
                <ThemeTransition
                    mode={transitionMode}
                    onSwapTheme={handleSwapTheme}
                    onFinish={handleFinishTransition}
                />
            )}

            <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
        </>
    );
}