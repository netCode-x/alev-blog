import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, FocusEvent } from 'react';
import { Link } from 'react-router-dom';
import PostCard, { getPostCover } from '@/components/PostCard';
import { blogApi, type PostCardVO, type TagVO } from '@/api/blog';
import styles from '@/pages/Home.module.scss';

const PAGE_SIZE = 5;
const FULL_CODE = 'console.log("Hello, world !");';
const START_TEXT = 'console.log(';
const SITE_START_DATE = new Date('2019-01-15T00:00:00');

const CLOUD_SLIDES = [
    {
        badge: 'CLOUD BASE',
        shortLabel: '云计算底座',
        title: '中小企业的云计算底座',
        description:
            '主题云聚焦中小企业的数智化转型进程，以技术和数据为驱动，以产品和场景为载体，专注于打造云上业务服务能力，助力中小企业全面业务上云演化。',
    },
    {
        badge: 'DATA ENGINE',
        shortLabel: '数据驱动',
        title: '全链路数据驱动的业务中台',
        description:
            '打通多源业务数据，构建统一数据资产与实时分析能力，用可视化指标辅助团队决策，让每一次产品迭代都有数据支撑。',
    },
    {
        badge: 'SCENARIO',
        shortLabel: '场景体验',
        title: '面向场景的沉浸式云上体验',
        description:
            '从访问性能、交互细节到工程化交付，围绕真实业务场景持续打磨体验，兼顾稳定性、扩展性与视觉一致性。',
    },
];

const SOCIAL_LINKS = [
    {
        label: 'GitHub',
        href: 'https://github.com',
        icon: (
            <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
        ),
    },
    {
        label: 'Email',
        href: 'mailto:hello@example.com',
        icon: (
            <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
            </svg>
        ),
    },
    {
        label: 'Twitter',
        href: 'https://twitter.com',
        icon: (
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
        ),
    },
];

const MOCK_COMMENTS = [
    {
        id: 1,
        author: 'OKR',
        avatarBg: '#dbeafe',
        avatarIcon: '🧑🏻‍💻',
        content: 'QQ群里现在聊哪个模型性价比高，提示词怎么写，技术选型怎么落地。',
        time: '2026-12-26 14:30',
    },
    {
        id: 2,
        author: '南风知我意',
        avatarBg: '#ffedd5',
        avatarIcon: '🦊',
        content: 'AI太方便，方便到很多时候觉得他过于靠谱。',
        time: '2026-12-25 09:16',
    },
    {
        id: 3,
        author: 'CodeRunner',
        avatarBg: '#e0f2fe',
        avatarIcon: '🐼',
        content: '一件事太容易了反而会失去兴趣，就像游戏的关卡，不过保持热爱就好。',
        time: '2026-12-21 15:21',
    },
];

function getUptime(start: Date) {
    const now = new Date();
    const diffMs = Math.max(0, now.getTime() - start.getTime());
    const totalDays = Math.floor(diffMs / 86400000);

    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    let days = now.getDate() - start.getDate();

    if (days < 0) {
        months -= 1;
        const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
        days += prevMonthDays;
    }
    if (months < 0) {
        years -= 1;
        months += 12;
    }

    return { totalDays, years, months, days };
}

function LiveClock() {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 1000);
        return () => window.clearInterval(timer);
    }, []);

    const seconds = now.getSeconds();
    const minutes = now.getMinutes();
    const hours = now.getHours();

    const secondDeg = seconds * 6;
    const minuteDeg = minutes * 6 + seconds * 0.1;
    const hourDeg = (hours % 12) * 30 + minutes * 0.5;

    return (
        <div className={styles.uptimeClock} aria-label="实时时钟">
            <svg viewBox="0 0 64 64" width="48" height="48" fill="none" className={styles.liveClock} aria-hidden="true">
                <defs>
                    <radialGradient id="clockFace" cx="38%" cy="32%" r="72%">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="72%" stopColor="#f1f6ff" />
                        <stop offset="100%" stopColor="#dbeafe" />
                    </radialGradient>
                    <filter id="clockGlow" x="-30%" y="-30%" width="160%" height="160%">
                        <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#3b82f6" floodOpacity="0.24" />
                    </filter>
                </defs>
                <path d="M32 5v4" stroke="#60a5fa" strokeWidth="2.8" strokeLinecap="round" />
                <g className={styles.clockBellLeft}>
                    <path d="M16 12 C11 10, 8 14, 11 18" fill="#60a5fa" />
                    <ellipse cx="14" cy="12" rx="6" ry="3.2" transform="rotate(-24 14 12)" fill="#60a5fa" />
                </g>
                <g className={styles.clockBellRight}>
                    <ellipse cx="50" cy="12" rx="6" ry="3.2" transform="rotate(24 50 12)" fill="#60a5fa" />
                </g>
                <circle cx="32" cy="35" r="23" fill="#eff6ff" stroke="#93c5fd" strokeWidth="2.6" filter="url(#clockGlow)" />
                <circle cx="32" cy="35" r="19" fill="url(#clockFace)" stroke="#dbeafe" strokeWidth="1.2" />
                {Array.from({ length: 12 }).map((_, i) => {
                    const isMajor = i % 3 === 0;
                    return (
                        <line
                            key={i}
                            x1="32"
                            y1={isMajor ? 19.6 : 20.6}
                            x2="32"
                            y2={isMajor ? 22.8 : 21.8}
                            stroke={isMajor ? '#93c5fd' : '#cbd5e1'}
                            strokeWidth={isMajor ? 1.6 : 1}
                            strokeLinecap="round"
                            transform={`rotate(${i * 30} 32 35)`}
                        />
                    );
                })}
                <g className={styles.clockHandHour} style={{ transform: `rotate(${hourDeg}deg)` }}>
                    <line x1="32" y1="35" x2="32" y2="25" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" />
                </g>
                <g className={styles.clockHandMinute} style={{ transform: `rotate(${minuteDeg}deg)` }}>
                    <line x1="32" y1="35" x2="32" y2="21.5" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />
                </g>
                <g className={styles.clockHandSecond} style={{ transform: `rotate(${secondDeg}deg)` }}>
                    <line x1="32" y1="38" x2="32" y2="19.5" stroke="#f97316" strokeWidth="1.2" strokeLinecap="round" />
                    <circle cx="32" cy="38" r="1.8" fill="#f97316" />
                </g>
                <circle cx="32" cy="35" r="2.9" fill="#3b82f6" />
                <circle cx="32" cy="35" r="1.25" fill="#ffffff" />
            </svg>
        </div>
    );
}

function CosmicBackdrop() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let rafId = 0;
        let width = 0;
        let height = 0;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        const seeded = (seed: number) => {
            const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
            return x - Math.floor(x);
        };

        const draw = () => {
            const rect = canvas.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const bgGrad = ctx.createLinearGradient(0, 0, width, height);
            bgGrad.addColorStop(0, '#02050d');
            bgGrad.addColorStop(0.45, '#071224');
            bgGrad.addColorStop(0.75, '#0d203e');
            bgGrad.addColorStop(1, '#050b16');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, width, height);

            const nebulaSpots = [
                { x: width * 0.52, y: height * 0.44, r: width * 0.36, c: 'rgba(56, 132, 255, 0.16)' },
                { x: width * 0.68, y: height * 0.48, r: width * 0.28, c: 'rgba(120, 170, 255, 0.14)' },
                { x: width * 0.34, y: height * 0.58, r: width * 0.24, c: 'rgba(72, 190, 255, 0.12)' },
                { x: width * 0.82, y: height * 0.32, r: width * 0.22, c: 'rgba(88, 90, 220, 0.12)' },
            ];
            nebulaSpots.forEach(s => {
                const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
                g.addColorStop(0, s.c);
                g.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, width, height);
            });

            ctx.save();
            ctx.translate(width * 0.58, height * 0.46);
            ctx.rotate(-0.22);
            const bandGrad = ctx.createLinearGradient(-width * 0.55, 0, width * 0.55, 0);
            bandGrad.addColorStop(0, 'rgba(80, 160, 255, 0)');
            bandGrad.addColorStop(0.35, 'rgba(110, 180, 255, 0.13)');
            bandGrad.addColorStop(0.52, 'rgba(200, 232, 255, 0.22)');
            bandGrad.addColorStop(0.7, 'rgba(110, 160, 255, 0.12)');
            bandGrad.addColorStop(1, 'rgba(80, 160, 255, 0)');
            ctx.fillStyle = bandGrad;
            ctx.beginPath();
            ctx.ellipse(0, 0, width * 0.62, height * 0.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            for (let i = 0; i < 1600; i++) {
                const rx = seeded(i * 1.13 + 2);
                const ry = seeded(i * 2.37 + 5);
                const rz = seeded(i * 3.71 + 9);

                const x = rx * width;
                const y = ry * height;
                const bandDist = Math.abs((y - height * 0.46) + (x - width * 0.58) * 0.24);
                const inBand = bandDist < height * 0.24;

                if (!inBand && rz < 0.35) continue;

                const radius = rz < 0.86 ? 0.5 + rz * 0.7 : 1.2 + (rz - 0.86) * 6;
                const alpha = 0.18 + seeded(i * 5.7) * 0.72;

                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fillStyle =
                    i % 11 === 0
                        ? `rgba(255, 232, 190, ${alpha})`
                        : i % 7 === 0
                            ? `rgba(160, 215, 255, ${alpha})`
                            : `rgba(255, 255, 255, ${alpha})`;
                ctx.fill();
            }

            for (let i = 0; i < 42; i++) {
                const x = seeded(i * 9.1 + 1) * width;
                const y = seeded(i * 7.3 + 4) * height;
                const r = 1.1 + seeded(i * 4.9) * 1.4;

                ctx.save();
                ctx.translate(x, y);
                const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 7);
                glow.addColorStop(0, 'rgba(255,255,255,0.95)');
                glow.addColorStop(0.35, 'rgba(180,225,255,0.45)');
                glow.addColorStop(1, 'rgba(180,225,255,0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(0, 0, r * 7, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = 'rgba(255,255,255,0.55)';
                ctx.lineWidth = 0.7;
                ctx.beginPath();
                ctx.moveTo(-r * 4, 0);
                ctx.lineTo(r * 4, 0);
                ctx.moveTo(0, -r * 4);
                ctx.lineTo(0, r * 4);
                ctx.stroke();
                ctx.restore();
            }
        };

        draw();

        let resizeTimer: number | undefined;
        const onResize = () => {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(() => {
                cancelAnimationFrame(rafId);
                rafId = requestAnimationFrame(draw);
            }, 120);
        };

        window.addEventListener('resize', onResize);
        return () => {
            window.removeEventListener('resize', onResize);
            window.clearTimeout(resizeTimer);
            cancelAnimationFrame(rafId);
        };
    }, []);

    return <canvas ref={canvasRef} className={styles.cosmicCanvas} aria-hidden="true" />;
}

const METEORS = [
    { top: '9%', left: '72%', delay: '0s', duration: '3.6s', scale: 1.05 },
    { top: '24%', left: '88%', delay: '1.8s', duration: '3.1s', scale: 0.82 },
    { top: '15%', left: '46%', delay: '3.2s', duration: '4.0s', scale: 0.92 },
    { top: '36%', left: '94%', delay: '5.0s', duration: '3.4s', scale: 0.74 },
];

export default function Home() {
    const [keyword, setKeyword] = useState('');
    const [activeTag, setActiveTag] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);

    const [posts, setPosts] = useState<PostCardVO[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [tags, setTags] = useState<TagVO[]>([]);
    const [authorPicks, setAuthorPicks] = useState<PostCardVO[]>([]);
    const [randomPicks, setRandomPicks] = useState<PostCardVO[]>([]);

    const [typed, setTyped] = useState(START_TEXT);
    const [isScrolled, setIsScrolled] = useState(false);
    const [activeSlide, setActiveSlide] = useState(0);
    const [isCarouselPaused, setIsCarouselPaused] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const timer = window.setTimeout(async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await blogApi.posts({
                    keyword: keyword.trim(),
                    tag: activeTag ?? undefined,
                    page: currentPage,
                    pageSize: PAGE_SIZE,
                });
                if (!cancelled) {
                    setPosts(data.list);
                    setTotal(data.total);
                }
            } catch (e) {
                if (!cancelled) {
                    setError(e instanceof Error ? e.message : '文章加载失败');
                    setPosts([]);
                    setTotal(0);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, keyword.trim() ? 300 : 0);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [keyword, activeTag, currentPage]);

    useEffect(() => {
        blogApi.tags().then(setTags).catch(() => {});
        blogApi.authorPicks(4).then(setAuthorPicks).catch(() => {});
        blogApi.randomPicks(3).then(setRandomPicks).catch(() => {});
    }, []);

    useEffect(() => {
        if (CLOUD_SLIDES.length <= 1 || isCarouselPaused) return;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) return;

        const timer = window.setTimeout(() => {
            setActiveSlide(prev => (prev + 1) % CLOUD_SLIDES.length);
        }, 5000);
        return () => window.clearTimeout(timer);
    }, [activeSlide, isCarouselPaused]);

    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setTyped(FULL_CODE);
            return;
        }

        let index = START_TEXT.length;
        let forward = true;

        const timer = window.setInterval(() => {
            if (forward) {
                index++;
                if (index >= FULL_CODE.length) {
                    forward = false;
                    index = FULL_CODE.length;
                }
            } else {
                index--;
                if (index <= START_TEXT.length) {
                    forward = true;
                    index = START_TEXT.length;
                }
            }
            setTyped(FULL_CODE.slice(0, index));
        }, 130);

        return () => window.clearInterval(timer);
    }, []);

    const [uptime, setUptime] = useState(() => getUptime(SITE_START_DATE));

    useEffect(() => {
        const timer = window.setInterval(() => {
            setUptime(getUptime(SITE_START_DATE));
        }, 60_000);
        return () => window.clearInterval(timer);
    }, []);

    const allTags = tags.map(t => t.name);
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const isFiltering = Boolean(keyword.trim()) || activeTag !== null;

    const handleRefreshRandom = async () => {
        try {
            setRandomPicks(await blogApi.randomPicks(3));
        } catch {
            // 忽略
        }
    };

    const handleScrollDown = () => {
        window.scrollTo({
            top: window.innerHeight * 0.88,
            behavior: 'smooth',
        });
    };

    const handleCarouselBlur = (e: FocusEvent<HTMLDivElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsCarouselPaused(false);
        }
    };

    const rankColors = ['#ff477e', '#f59e0b', '#3b82f6', '#22c55e'];

    return (
        <>
            <section className={styles.hero}>
                <CosmicBackdrop />
                <svg className={styles.cosmosScene} viewBox="0 0 1920 960" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    {/* 原宇航员/地球 SVG 保留不变 */}
                </svg>
                <div className={styles.planetLayer} aria-hidden="true">
                    {/* 原星球 SVG 保留不变 */}
                </div>
                <div className={styles.meteorLayer} aria-hidden="true">
                    {METEORS.map((m, i) => (
                        <span
                            key={i}
                            className={styles.meteor}
                            style={{
                                top: m.top,
                                left: m.left,
                                animationDelay: m.delay,
                                animationDuration: m.duration,
                                '--m-scale': m.scale,
                            } as CSSProperties}
                        />
                    ))}
                </div>
                <div className={styles.heroOverlay} />
                <div className={styles.heroCenter}>
                    <div className={styles.consoleLine}>
                        <span>{typed}</span>
                        <span className={styles.cursor}>|</span>
                    </div>
                </div>
                <button
                    type="button"
                    className={`${styles.scrollIndicator} ${isScrolled ? styles.scrollIndicatorHidden : ''}`}
                    onClick={handleScrollDown}
                    aria-label="向下滑动查看更多内容"
                    aria-hidden={isScrolled}
                    tabIndex={isScrolled ? -1 : 0}
                >
                    <span className={styles.scrollMouse} aria-hidden="true">
                        <span className={styles.scrollWheel} />
                    </span>
                    <span className={styles.scrollArrow} aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M6 9l6 6 6-6" />
                        </svg>
                    </span>
                    <span className={styles.scrollText}>向下滑动</span>
                </button>
                <div className={styles.heroWaves} aria-hidden="true">
                    <svg className={`${styles.waveSvg} ${styles.waveBack}`} viewBox="0 0 2880 180" preserveAspectRatio="none">
                        <path d="M0,105 C260,55 520,155 780,105 C1040,55 1300,155 1560,105 C1820,55 2080,155 2340,105 C2600,55 2860,155 2880,105 L2880,180 L0,180 Z" fill="rgba(203, 213, 225, 0.34)" />
                    </svg>
                    <svg className={`${styles.waveSvg} ${styles.waveMid}`} viewBox="0 0 2880 180" preserveAspectRatio="none">
                        <path d="M0,120 C260,75 520,165 780,120 C1040,75 1300,165 1560,120 C1820,75 2080,165 2340,120 C2600,75 2860,165 2880,120 L2880,180 L0,180 Z" fill="rgba(241, 245, 249, 0.76)" />
                    </svg>
                    <svg className={`${styles.waveSvg} ${styles.waveFront}`} viewBox="0 0 2880 180" preserveAspectRatio="none">
                        <path d="M0,135 C260,95 520,170 780,135 C1040,95 1300,170 1560,135 C1820,95 2080,170 2340,135 C2600,95 2860,170 2880,135 L2880,180 L0,180 Z" fill="var(--bg)" />
                    </svg>
                </div>
            </section>

            <section className={styles.bentoGrid}>
                <section className={styles.homeToolbar} aria-label="文章搜索与标签筛选">
                    <div className={styles.toolbarTop}>
                        <div className={styles.homeSearchBox}>
                            <svg className={styles.searchIcon} viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <circle cx="11" cy="11" r="7" />
                                <path d="m20 20-3.5-3.5" />
                            </svg>
                            <input
                                className={styles.homeSearch}
                                type="search"
                                placeholder="搜索标题、摘要或标签…"
                                aria-label="搜索文章"
                                value={keyword}
                                onChange={e => {
                                    setKeyword(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                            {keyword && (
                                <button
                                    type="button"
                                    className={styles.clearSearchBtn}
                                    onClick={() => {
                                        setKeyword('');
                                        setCurrentPage(1);
                                    }}
                                    aria-label="清空搜索词"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                        <span className={styles.resultCount} aria-live="polite">
                            {isFiltering ? `筛选到 ${total} 篇` : `共 ${total} 篇文章`}
                        </span>
                    </div>

                    <div className={styles.homeTags} role="group" aria-label="按标签筛选">
                        <button
                            type="button"
                            aria-pressed={activeTag === null}
                            className={activeTag === null ? `${styles.homeTag} ${styles.isActive}` : styles.homeTag}
                            onClick={() => {
                                setActiveTag(null);
                                setCurrentPage(1);
                            }}
                        >
                            全部
                        </button>
                        {allTags.map(tag => (
                            <button
                                key={tag}
                                type="button"
                                aria-pressed={activeTag === tag}
                                className={activeTag === tag ? `${styles.homeTag} ${styles.isActive}` : styles.homeTag}
                                onClick={() => {
                                    setActiveTag(activeTag === tag ? null : tag);
                                    setCurrentPage(1);
                                }}
                            >
                                #{tag}
                            </button>
                        ))}
                    </div>
                </section>

                <div
                    className={styles.cloudCard}
                    role="region"
                    aria-roledescription="轮播"
                    aria-label="特色介绍轮播"
                    onMouseEnter={() => setIsCarouselPaused(true)}
                    onMouseLeave={() => setIsCarouselPaused(false)}
                    onFocusCapture={() => setIsCarouselPaused(true)}
                    onBlurCapture={handleCarouselBlur}
                >
                    <div className={styles.cloudViewport}>
                        <div
                            className={styles.cloudTrack}
                            style={{ transform: `translate3d(-${activeSlide * 100}%, 0, 0)` }}
                        >
                            {CLOUD_SLIDES.map((slide, index) => (
                                <div key={slide.title} className={styles.cloudSlide} aria-hidden={activeSlide !== index}>
                                    <div className={styles.cloudContent}>
                                        <span className={styles.cloudBadge}>{slide.badge}</span>
                                        <h2>{slide.title}</h2>
                                        <p>{slide.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={styles.cloudControls} role="tablist" aria-label="跳转到对应轮播页面">
                        {CLOUD_SLIDES.map((slide, index) => (
                            <button
                                key={slide.shortLabel}
                                type="button"
                                role="tab"
                                aria-selected={activeSlide === index}
                                aria-label={`跳转到第 ${index + 1} 页：${slide.title}`}
                                className={`${styles.slideNavBtn} ${activeSlide === index ? styles.slideNavBtnActive : ''}`}
                                onClick={() => setActiveSlide(index)}
                            >
                                <span className={styles.slideNavIndex}>0{index + 1}</span>
                                <span>{slide.shortLabel}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className={styles.profileCard}>
                    <div className={styles.profileCardInner}>
                        <div className={styles.profileAvatar}>🧑🏻‍💻</div>
                        <h3>Alex</h3>
                        <p>Alex 博客管理系统</p>
                        <div className={styles.socialDivider}>
                            <span>社交账号</span>
                        </div>
                        <div className={styles.socialLinks}>
                            {SOCIAL_LINKS.map(item => {
                                const isMail = item.href.startsWith('mailto:');
                                return (
                                    <a
                                        key={item.label}
                                        href={item.href}
                                        target={isMail ? undefined : '_blank'}
                                        rel={isMail ? undefined : 'noreferrer'}
                                        className={styles.socialLink}
                                        aria-label={item.label}
                                        title={item.label}
                                    >
                                        {item.icon}
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            <div className={styles.homeLayout}>
                <main className={styles.homeMain}>
                    <section className={styles.homeList} id="post-list">
                        {loading ? (
                            <p className={styles.homeEmpty}>文章加载中…</p>
                        ) : error ? (
                            <p className={styles.homeEmpty}>{error}</p>
                        ) : posts.length > 0 ? (
                            posts.map(post => <PostCard key={post.slug} post={post} />)
                        ) : (
                            <p className={styles.homeEmpty}>没有找到匹配的文章，换个关键词试试～</p>
                        )}
                    </section>

                    {totalPages > 1 && (
                        <div className={styles.pagination}>
                            <button
                                type="button"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(prev => prev - 1)}
                            >
                                上一页
                            </button>
                            {Array.from({ length: totalPages }).map((_, index) => (
                                <button
                                    type="button"
                                    key={index + 1}
                                    className={currentPage === index + 1 ? styles.activePage : ''}
                                    onClick={() => setCurrentPage(index + 1)}
                                >
                                    {index + 1}
                                </button>
                            ))}
                            <button
                                type="button"
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(prev => prev + 1)}
                            >
                                下一页
                            </button>
                        </div>
                    )}
                </main>

                <aside className={styles.sidebar} aria-label="站点侧边栏">
                    <section className={styles.sidebarCard}>
                        <div className={styles.sidebarHeaderCentered}>
                            <span className={styles.sidebarIcon} aria-hidden="true">⏳</span>
                            <h3 className={styles.sidebarCardTitle}>站点运行时间</h3>
                        </div>
                        <div className={styles.uptimeMain}>
                            <LiveClock />
                            <div className={styles.uptimeDays}>
                                <strong>{uptime.totalDays}</strong>
                                <span>天</span>
                            </div>
                        </div>
                        <div className={styles.uptimeGrid}>
                            <div className={styles.uptimeUnit}><strong>{uptime.years} 年</strong></div>
                            <span className={styles.uptimeSep} aria-hidden="true">|</span>
                            <div className={styles.uptimeUnit}><strong>{uptime.months} 月</strong></div>
                            <span className={styles.uptimeSep} aria-hidden="true">|</span>
                            <div className={styles.uptimeUnit}><strong>{uptime.days} 天</strong></div>
                        </div>
                    </section>

                    <section className={styles.sidebarCard}>
                        <div className={styles.sidebarHeaderCentered}>
                            <span className={styles.sidebarIcon} aria-hidden="true">🔥</span>
                            <h3 className={styles.sidebarCardTitle}>作者推荐</h3>
                        </div>
                        <div className={styles.coverCardList}>
                            {authorPicks.map((post, index) => (
                                <Link key={post.slug} to={`/post/${post.slug}`} className={styles.coverCard}>
                                    <img src={getPostCover(post)} alt={post.title} className={styles.coverCardImg} loading="lazy" />
                                    <span className={styles.rankBadge} style={{ background: rankColors[index % rankColors.length] }}>
                                        {index + 1}
                                    </span>
                                    <div className={styles.coverCardOverlay}>
                                        <span className={styles.coverCardTitle}>{post.title}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>

                    <section className={styles.sidebarCard}>
                        <div className={styles.sidebarHeaderCentered}>
                            <span className={styles.sidebarIcon} aria-hidden="true">📄</span>
                            <h3 className={styles.sidebarCardTitle}>随机推荐</h3>
                            <button type="button" className={styles.refreshBtn} onClick={handleRefreshRandom}>
                                换一批
                            </button>
                        </div>
                        <div className={styles.coverCardList}>
                            {randomPicks.map(post => (
                                <Link key={post.slug} to={`/post/${post.slug}`} className={styles.coverCard}>
                                    <img src={getPostCover(post)} alt={post.title} className={styles.coverCardImg} loading="lazy" />
                                    <div className={styles.coverCardOverlay}>
                                        <span className={styles.coverCardTitle}>{post.title}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>

                    <section className={styles.sidebarCard}>
                        <div className={styles.sidebarHeaderCentered}>
                            <span className={styles.sidebarIcon} aria-hidden="true">😊</span>
                            <h3 className={styles.sidebarCardTitle}>最新评论</h3>
                        </div>
                        <ul className={styles.commentList}>
                            {MOCK_COMMENTS.map((comment, idx) => {
                                const relatedPost = posts[idx % Math.max(1, posts.length)];
                                return (
                                    <li key={comment.id} className={`${styles.commentItem} ${idx === 0 ? styles.commentItemHighlight : ''}`}>
                                        <span className={styles.commentAvatar} style={{ background: comment.avatarBg }} aria-hidden="true">
                                            {comment.avatarIcon}
                                        </span>
                                        <div className={styles.commentBody}>
                                            <div className={styles.commentTopRow}>
                                                <span className={styles.commentAuthor}>{comment.author}</span>
                                                <span className={styles.commentTime}>{comment.time}</span>
                                            </div>
                                            <p className={styles.commentText}>{comment.content}</p>
                                            {relatedPost && (
                                                <Link to={`/post/${relatedPost.slug}`} className={styles.commentTarget}>
                                                    评论于《{relatedPost.title}》
                                                </Link>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                </aside>
            </div>
        </>
    );
}