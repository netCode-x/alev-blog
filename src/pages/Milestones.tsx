import { useMemo, useRef, useState } from 'react';
import styles from '@/pages/Milestones.module.scss';

export interface MilestoneItem {
    id: number | string;
    date: string;
    year: string;
    title: string;
    description: string;
    cover?: string;
    tags?: string[];
}

const DEFAULT_MILESTONES: MilestoneItem[] = [
    {
        id: 1,
        date: '2020.08.15',
        year: '2020',
        title: '第一台电脑',
        description: '人生中第一台电脑：联想小新 14',
        cover: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
        tags: ['数码', '起点'],
    },
    {
        id: 2,
        date: '2020.09.13',
        year: '2020',
        title: '江苏和兴汽车科技有限公司',
        description: '17 岁背井离乡来到了离家 500 公里的江苏淮安打工',
        cover: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80',
        tags: ['打工', '电子厂'],
    },
    {
        id: 3,
        date: '2020.10.28',
        year: '2020',
        title: '域名 liuyuyang.net 备案成功',
        description: '终于有了属于自己的顶级域名',
        cover: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=80',
        tags: ['域名', '备案'],
    },
    {
        id: 4,
        date: '2021.06.18',
        year: '2021',
        title: '第一个个人博客上线',
        description: '从零开始搭建属于自己的站点，记录学习与折腾过程',
        cover: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
        tags: ['博客', '上线'],
    },
    {
        id: 5,
        date: '2023.03.09',
        year: '2023',
        title: '进入全栈开发阶段',
        description: '系统学习 React、TypeScript、Spring Boot 与工程化实践',
        cover: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
        tags: ['全栈', '成长'],
    },
    {
        id: 6,
        date: '2026.01.01',
        year: '2026',
        title: 'ALEX.DEV 重构完成',
        description: '完成深空主题、沉浸式交互与全新内容管理后台升级',
        cover: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
        tags: ['重构', '新版本'],
    },
];

const PAGE_SIZE = 3;

const FALLBACK_COVER =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#1e293b"/>
                    <stop offset="50%" stop-color="#0f172a"/>
                    <stop offset="100%" stop-color="#1d4ed8"/>
                </linearGradient>
            </defs>
            <rect width="640" height="360" fill="url(#g)"/>
            <circle cx="520" cy="90" r="120" fill="rgba(96,165,250,0.18)"/>
            <circle cx="120" cy="280" r="140" fill="rgba(139,92,246,0.14)"/>
        </svg>`
    );

export default function Milestones() {
    const [pageIndex, setPageIndex] = useState(0);
    const stageRef = useRef<HTMLDivElement>(null);

    const totalPages = Math.max(1, Math.ceil(DEFAULT_MILESTONES.length / PAGE_SIZE));

    const currentItems = useMemo(() => {
        const start = pageIndex * PAGE_SIZE;
        return DEFAULT_MILESTONES.slice(start, start + PAGE_SIZE);
    }, [pageIndex]);

    const activeYear = currentItems[0]?.year || '2020';

    const handleScrollTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleNextGroup = () => {
        setPageIndex(prev => (prev + 1) % totalPages);
        stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    return (
        <div className={styles.page}>
            {/* 背景光晕 */}
            <div className={styles.bgGlowLeft} aria-hidden="true" />
            <div className={styles.bgGlowRight} aria-hidden="true" />
            <div className={styles.bgStars} aria-hidden="true" />

            <div className={styles.container}>
                {/* 顶部标题 */}
                <header className={styles.header}>
                    <span className={styles.trophy} aria-hidden="true">
                        🏆
                    </span>
                    <h1 className={styles.title}>里程碑</h1>
                </header>

                {/* 时间轴主舞台 */}
                <section
                    ref={stageRef}
                    className={styles.stage}
                    aria-label="成长里程碑时间轴"
                >
                    {/* 背景大年份水印 */}
                    <div className={styles.watermarks} aria-hidden="true">
                        <span className={`${styles.watermark} ${styles.watermarkLeft}`}>
                            {activeYear}
                        </span>
                        <span className={`${styles.watermark} ${styles.watermarkCenter}`}>
                            {activeYear}
                        </span>
                        <span className={`${styles.watermark} ${styles.watermarkRight}`}>
                            {activeYear}
                        </span>
                    </div>

                    {/* 金色发光波浪时间轴 SVG */}
                    <svg
                        className={styles.waveSvg}
                        viewBox="0 0 1200 420"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        <defs>
                            <filter
                                id="goldGlow"
                                x="-20%"
                                y="-40%"
                                width="140%"
                                height="180%"
                            >
                                <feGaussianBlur stdDeviation="8" result="blur" />
                                <feMerge>
                                    <feMergeNode in="blur" />
                                    <feMergeNode in="SourceGraphic" />
                                </feMerge>
                            </filter>

                            <linearGradient
                                id="goldLine"
                                x1="0%"
                                y1="0%"
                                x2="100%"
                                y2="0%"
                            >
                                <stop offset="0%" stopColor="#b45309" stopOpacity="0.35" />
                                <stop offset="22%" stopColor="#f59e0b" stopOpacity="0.92" />
                                <stop offset="50%" stopColor="#fde68a" />
                                <stop offset="78%" stopColor="#f59e0b" stopOpacity="0.92" />
                                <stop offset="100%" stopColor="#b45309" stopOpacity="0.35" />
                            </linearGradient>
                        </defs>

                        {/* 曲线底部柔和暗金光带 */}
                        <path
                            d="M 0 245 C 90 245, 110 292, 200 292 C 360 292, 440 172, 600 172 C 760 172, 840 292, 1000 292 C 1090 292, 1110 245, 1200 245"
                            fill="none"
                            stroke="rgba(217, 119, 6, 0.18)"
                            strokeWidth="42"
                            strokeLinecap="round"
                        />

                        {/* 主金色细线 */}
                        <path
                            d="M 0 245 C 90 245, 110 292, 200 292 C 360 292, 440 172, 600 172 C 760 172, 840 292, 1000 292 C 1090 292, 1110 245, 1200 245"
                            fill="none"
                            stroke="url(#goldLine)"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            filter="url(#goldGlow)"
                        />
                    </svg>

                    {/* 3 列交错卡片 + 节点 */}
                    <div className={styles.grid}>
                        {currentItems.map((item, index) => {
                            const isTopCard = index % 2 === 0; // 0,2 卡片在上；1 卡片在下
                            const nodeCode = String(pageIndex * PAGE_SIZE + index + 5).padStart(2, '0');

                            return (
                                <div
                                    key={item.id}
                                    className={`${styles.column} ${
                                        isTopCard ? styles.cardTopCol : styles.cardBottomCol
                                    }`}
                                >
                                    {/* 卡片 */}
                                    <article className={styles.card}>
                                        <div className={styles.coverWrap}>
                                            <img
                                                src={item.cover || FALLBACK_COVER}
                                                alt={item.title}
                                                className={styles.cover}
                                                loading="lazy"
                                                onError={e => {
                                                    e.currentTarget.src = FALLBACK_COVER;
                                                }}
                                            />
                                            <div className={styles.coverShade} aria-hidden="true" />
                                        </div>

                                        <div className={styles.cardBody}>
                                            <time className={styles.date}>{item.date}</time>
                                            <h2 className={styles.cardTitle}>{item.title}</h2>
                                            <p className={styles.cardDesc}>{item.description}</p>

                                            {item.tags && item.tags.length > 0 && (
                                                <div className={styles.tags}>
                                                    {item.tags.map(tag => (
                                                        <span key={tag} className={styles.tag}>
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </article>

                                    {/* 时间节点圆点 + 序号 + 外圈光环 */}
                                    <div className={styles.node} aria-hidden="true">
                                        <span className={styles.nodeIndex}>{nodeCode}</span>
                                        <span className={styles.nodeRing} />
                                        <span className={styles.nodeDot} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* 曲线两端装饰引导点 */}
                    <span className={`${styles.edgeDot} ${styles.edgeDotLeft}`} aria-hidden="true" />
                    <span className={`${styles.edgeDot} ${styles.edgeDotRight}`} aria-hidden="true" />
                </section>

                {/* 分页切换（多条数据时可切换批次） */}
                {totalPages > 1 && (
                    <div className={styles.pager}>
                        <button
                            type="button"
                            className={styles.pagerBtn}
                            onClick={() =>
                                setPageIndex(prev => (prev - 1 + totalPages) % totalPages)
                            }
                        >
                            ← 上一组
                        </button>
                        <span className={styles.pagerInfo}>
                            {pageIndex + 1} / {totalPages}
                        </span>
                        <button
                            type="button"
                            className={styles.pagerBtn}
                            onClick={handleNextGroup}
                        >
                            下一组 →
                        </button>
                    </div>
                )}
            </div>

            {/* 右下角悬浮胶囊导航 */}
            <div className={styles.floatingBar}>
                <span className={styles.floatingIcon} aria-hidden="true">
                    ◎
                </span>
                <span className={styles.floatingText}>里程碑</span>
                <button
                    type="button"
                    className={styles.floatingBtn}
                    onClick={handleNextGroup}
                    aria-label="下一组里程碑"
                    title="下一组"
                >
                    ∧
                </button>
                <button
                    type="button"
                    className={styles.floatingBtn}
                    onClick={handleScrollTop}
                    aria-label="回到顶部"
                    title="回到顶部"
                >
                    ↑
                </button>
            </div>
        </div>
    );
}