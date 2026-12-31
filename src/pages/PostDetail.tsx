import {
    isValidElement,
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ComponentProps,
    type ReactElement,
    type ReactNode,
} from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';

import { blogApi, type PostDetailVO } from '@/api/blog';
import { formatDate } from '@/utils/format';
import { getPostCover } from '@/components/PostCard';
import styles from '@/pages/PostDetail.module.scss';

type PreProps = ComponentProps<'pre'> & { node?: unknown };
type AnchorProps = ComponentProps<'a'> & { node?: unknown };
type ImgProps = ComponentProps<'img'> & { node?: unknown };
type HeadingProps = ComponentProps<'h2'> & { node?: unknown };

interface HastNode {
    type: string;
    tagName?: string;
    value?: string;
    properties?: Record<string, unknown>;
    children?: HastNode[];
}

export interface TocItem {
    id: string;
    text: string;
    level: number;
}

/* ---------------- Markdown 目录提取 ---------------- */

function stripMarkdownInline(raw: string): string {
    return raw
        .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/[*_~]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function createHeadingId(
    text: string,
    index: number,
    used: Map<string, number>,
): string {
    const base =
        text
            .toLowerCase()
            .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
            .replace(/^-+|-+$/g, '') || `section-${index + 1}`;

    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
}

function extractToc(markdown: string): TocItem[] {
    if (!markdown) return [];

    const items: TocItem[] = [];
    const used = new Map<string, number>();
    let inFence = false;
    let fenceChar = '';
    let fenceLength = 0;
    let headingIndex = 0;

    const lines = markdown.split(/\r?\n/);

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
        if (fenceMatch) {
            const marker = fenceMatch[1];
            const char = marker[0];
            const length = marker.length;

            if (!inFence) {
                inFence = true;
                fenceChar = char;
                fenceLength = length;
            } else if (char === fenceChar && length >= fenceLength) {
                inFence = false;
                fenceChar = '';
                fenceLength = 0;
            }
            continue;
        }

        if (inFence) continue;

        const atxMatch = /^\s{0,3}(#{1,4})(?:\s+(.*?))?\s*#*\s*$/.exec(line);
        if (atxMatch) {
            const level = atxMatch[1].length;
            const rawText = atxMatch[2] ?? '';
            const text = stripMarkdownInline(rawText);
            const displayText = text || `章节 ${headingIndex + 1}`;
            const id = createHeadingId(displayText, headingIndex, used);
            headingIndex += 1;
            items.push({ id, text: displayText, level });
            continue;
        }

        // 兼容 Setext 标题：=== / ---
        const nextLine = lines[i + 1] ?? '';
        if (line.trim() && /^\s*(=+|-+)\s*$/.test(nextLine)) {
            const level = nextLine.trim().startsWith('=') ? 1 : 2;
            const text = stripMarkdownInline(line);
            if (text) {
                const id = createHeadingId(text, headingIndex, used);
                headingIndex += 1;
                items.push({ id, text, level });
                i += 1;
            }
        }
    }

    return items;
}

/* ---------------- rehype 插件：给标题写入稳定的 id ---------------- */

function getHastText(node: HastNode): string {
    if (node.type === 'text') return node.value ?? '';
    if (!Array.isArray(node.children)) return '';
    return node.children.map(getHastText).join('');
}

function rehypeHeadingIds(options: { toc: TocItem[] }) {
    const toc = options?.toc ?? [];

    return (tree: HastNode) => {
        let cursor = 0;
        const used = new Set<string>();

        const visit = (node: HastNode) => {
            if (
                node.type === 'element' &&
                node.tagName &&
                /^h[1-4]$/.test(node.tagName)
            ) {
                const level = Number(node.tagName[1]);
                const rawText = stripMarkdownInline(getHastText(node));

                // 按顺序匹配 level + 文本，避免偶发差异导致错位
                let matchIndex = cursor;
                while (
                    matchIndex < toc.length &&
                    (toc[matchIndex].level !== level ||
                        toc[matchIndex].text !== rawText)
                    ) {
                    matchIndex += 1;
                }

                const item =
                    matchIndex < toc.length
                        ? toc[matchIndex]
                        : toc[cursor] ?? null;

                if (item) {
                    cursor =
                        matchIndex < toc.length
                            ? matchIndex + 1
                            : cursor + 1;

                    let finalId = item.id;
                    let suffix = 2;
                    while (used.has(finalId)) {
                        finalId = `${item.id}-${suffix}`;
                        suffix += 1;
                    }
                    used.add(finalId);

                    node.properties = node.properties || {};
                    node.properties.id = finalId;
                }
            }

            if (Array.isArray(node.children)) {
                node.children.forEach(visit);
            }
        };

        visit(tree);
    };
}

/* ---------------- 复制 / 代码块 ---------------- */

async function copyText(text: string): Promise<void> {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();

    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (!ok) throw new Error('Copy failed');
}

function extractLanguage(children: ReactNode): string | null {
    const list = Array.isArray(children) ? children : [children];
    const first = list.find((child): child is ReactElement => isValidElement(child));
    if (!first) return null;

    const className = (first.props as { className?: string }).className;
    const match = /language-([\w-]+)/.exec(className ?? '');
    return match?.[1] ?? null;
}

function CodeBlock({ node, children, ...rest }: PreProps) {
    void node;

    const preRef = useRef<HTMLPreElement>(null);
    const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
    const language = extractLanguage(children);

    useEffect(() => {
        if (status === 'idle') return;
        const timer = window.setTimeout(() => setStatus('idle'), 1600);
        return () => window.clearTimeout(timer);
    }, [status]);

    const handleCopy = async () => {
        const text = preRef.current?.textContent ?? '';
        if (!text) return;

        try {
            await copyText(text);
            setStatus('copied');
        } catch {
            setStatus('error');
        }
    };

    return (
        <div className={styles.codeBlock}>
            <div className={styles.codeBlockBar}>
                <span className={styles.codeLang}>{language ?? 'code'}</span>
                <button
                    type="button"
                    className={styles.codeCopyBtn}
                    onClick={handleCopy}
                    aria-label={status === 'copied' ? '已复制代码' : '复制代码'}
                >
                    {status === 'copied'
                        ? '已复制'
                        : status === 'error'
                            ? '复制失败'
                            : '复制'}
                </button>
            </div>

            <pre ref={preRef} tabIndex={0} {...rest}>
                {children}
            </pre>

            <span className={styles.srOnly} aria-live="polite">
                {status === 'copied'
                    ? '代码已复制到剪贴板'
                    : status === 'error'
                        ? '复制失败，请手动选择代码'
                        : ''}
            </span>
        </div>
    );
}

function MarkdownLink({ node, href, children, ...rest }: AnchorProps) {
    void node;
    const isExternal = typeof href === 'string' && /^https?:\/\//i.test(href);

    return (
        <a
            href={href}
            {...rest}
            {...(isExternal
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
        >
            {children}
        </a>
    );
}

function MarkdownImage({ node, src, alt, ...rest }: ImgProps) {
    void node;
    if (typeof src !== 'string' || !src) return null;

    return (
        <img
            src={src}
            alt={alt ?? ''}
            loading="lazy"
            decoding="async"
            {...rest}
        />
    );
}

/* ---------------- Markdown 渲染（memo 避免滚动重渲染） ---------------- */

interface MarkdownContentProps {
    content: string;
    toc: TocItem[];
    onHeadingJump: (id: string) => void;
}

const MarkdownContent = memo(function MarkdownContent({
                                                          content,
                                                          toc,
                                                          onHeadingJump,
                                                      }: MarkdownContentProps) {
    const components = useMemo<Components>(() => {
        const makeHeading =
            (Tag: 'h1' | 'h2' | 'h3' | 'h4') =>
                function Heading({ node, id, children, ...rest }: HeadingProps) {
                    void node;
                    const headingId = typeof id === 'string' ? id : undefined;

                    return (
                        <Tag id={headingId} {...rest} className={styles.mdHeading}>
                            {children}
                            {headingId && (
                                <a
                                    href={`#${encodeURIComponent(headingId)}`}
                                    className={styles.headingAnchor}
                                    aria-label="跳转到当前小节"
                                    onClick={e => {
                                        e.preventDefault();
                                        onHeadingJump(headingId);
                                    }}
                                >
                                    #
                                </a>
                            )}
                        </Tag>
                    );
                };

        return {
            pre: CodeBlock,
            a: MarkdownLink,
            img: MarkdownImage,
            h1: makeHeading('h1'),
            h2: makeHeading('h2'),
            h3: makeHeading('h3'),
            h4: makeHeading('h4'),
        };
    }, [onHeadingJump]);

    const rehypePlugins = useMemo(
        () => [
            [rehypeHighlight, { detect: true, ignoreMissing: true }],
            [rehypeHeadingIds, { toc }],
        ],
        [toc],
    );

    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={rehypePlugins}
            components={components}
        >
            {content}
        </ReactMarkdown>
    );
});

/* ---------------- 文章详情页 ---------------- */

const HEADER_OFFSET = 96;

export default function PostDetail() {
    const { slug } = useParams<{ slug: string }>();
    const [post, setPost] = useState<PostDetailVO | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTocId, setActiveTocId] = useState('');

    const tocSidebarRef = useRef<HTMLElement>(null);
    const lockScrollSpyRef = useRef(false);
    const unlockTimerRef = useRef<number | undefined>(undefined);

    useEffect(() => {
        if (!slug) return;

        let cancelled = false;
        setLoading(true);
        setError(null);
        setPost(null);
        setActiveTocId('');

        blogApi
            .postDetail(slug)
            .then(data => {
                if (cancelled) return;
                setPost(data);

                const viewKey = `viewed:${slug}`;
                if (!sessionStorage.getItem(viewKey)) {
                    sessionStorage.setItem(viewKey, '1');
                    blogApi
                        .increaseViews(slug)
                        .then(() => {
                            if (!cancelled) {
                                setPost(prev =>
                                    prev
                                        ? { ...prev, views: (prev.views ?? 0) + 1 }
                                        : prev,
                                );
                            }
                        })
                        .catch(() => {});
                }
            })
            .catch(e => {
                if (!cancelled) {
                    setError(e instanceof Error ? e.message : '文章不存在');
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [slug]);

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0 });
    }, [slug]);

    useEffect(
        () => () => {
            if (unlockTimerRef.current !== undefined) {
                window.clearTimeout(unlockTimerRef.current);
            }
        },
        [],
    );

    const toc = useMemo<TocItem[]>(
        () => (post?.content ? extractToc(post.content) : []),
        [post?.content],
    );

    const minTocLevel = useMemo(
        () => (toc.length > 0 ? Math.min(...toc.map(item => item.level)) : 1),
        [toc],
    );

    const scrollToHeading = useCallback(
        (id: string, behavior: ScrollBehavior = 'smooth') => {
            const el = document.getElementById(id);
            if (!el) return;

            const top =
                el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
            window.scrollTo({ top: Math.max(0, top), behavior });
            setActiveTocId(id);

            // 平滑滚动期间暂停 scroll-spy 覆盖高亮
            lockScrollSpyRef.current = true;
            if (unlockTimerRef.current !== undefined) {
                window.clearTimeout(unlockTimerRef.current);
            }
            unlockTimerRef.current = window.setTimeout(() => {
                lockScrollSpyRef.current = false;
                setActiveTocId(id);
            }, 650);

            const nextHash = `#${encodeURIComponent(id)}`;
            if (window.location.hash !== nextHash) {
                window.history.replaceState(null, '', nextHash);
            }
        },
        [],
    );

    // 滚动监听：高亮当前目录项
    useEffect(() => {
        if (!post?.slug || toc.length === 0) return;

        const headingEls = toc
            .map(item => document.getElementById(item.id))
            .filter((el): el is HTMLElement => Boolean(el));

        if (headingEls.length === 0) return;

        setActiveTocId(prev => prev || toc[0].id);

        let rafId = 0;

        const updateActive = () => {
            if (lockScrollSpyRef.current) return;

            const scrollBottom =
                window.innerHeight + window.scrollY >=
                document.documentElement.scrollHeight - 4;

            if (scrollBottom) {
                setActiveTocId(toc[toc.length - 1].id);
                return;
            }

            let currentId = headingEls[0].id;
            for (const el of headingEls) {
                if (el.getBoundingClientRect().top <= HEADER_OFFSET + 24) {
                    currentId = el.id;
                } else {
                    break;
                }
            }
            setActiveTocId(currentId);
        };

        const onScroll = () => {
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(updateActive);
        };

        updateActive();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [post?.slug, toc]);

    // 左侧目录自动跟随：当前激活项超出可视区时，平滑滚动左侧目录
    useEffect(() => {
        if (!activeTocId) return;

        const sidebar = tocSidebarRef.current;
        if (!sidebar) return;

        if (sidebar.clientHeight === 0) return;
        if (sidebar.scrollHeight <= sidebar.clientHeight + 1) return;

        const links = sidebar.querySelectorAll<HTMLElement>('[data-toc-id]');
        const activeEl = Array.from(links).find(
            el => el.dataset.tocId === activeTocId,
        );
        if (!activeEl) return;

        const sidebarRect = sidebar.getBoundingClientRect();
        const activeRect = activeEl.getBoundingClientRect();

        const padding = 40;
        const isAbove = activeRect.top < sidebarRect.top + padding;
        const isBelow = activeRect.bottom > sidebarRect.bottom - padding;

        if (isAbove || isBelow) {
            const targetTop =
                sidebar.scrollTop +
                (activeRect.top - sidebarRect.top) -
                sidebarRect.height / 2 +
                activeRect.height / 2;

            sidebar.scrollTo({
                top: Math.max(0, targetTop),
                behavior: 'smooth',
            });
        }
    }, [activeTocId]);

    // 支持带 hash 的初始定位
    useEffect(() => {
        if (!post?.slug || toc.length === 0) return;

        const rawHash = window.location.hash.replace(/^#/, '');
        if (!rawHash) return;

        let targetId = rawHash;
        try {
            targetId = decodeURIComponent(rawHash);
        } catch {
            // keep raw
        }

        if (!toc.some(item => item.id === targetId)) return;

        const timer = window.setTimeout(() => {
            scrollToHeading(targetId, 'auto');
        }, 80);

        return () => window.clearTimeout(timer);
    }, [post?.slug, toc, scrollToHeading]);

    const content = post?.content ?? '';
    const charCount = content.replace(/\s+/g, '').length;

    if (loading) {
        return (
            <div className={styles.notFound}>
                <p>文章加载中…</p>
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className={styles.notFound}>
                <h1>文章不存在</h1>
                <p>{error || '你访问的文章可能已被删除或移动。'}</p>
                <Link to="/" className="btn">
                    返回首页
                </Link>
            </div>
        );
    }

    const cover = post.cover || getPostCover(post);
    const categoryLabel = post.category || post.tags?.[0] || '文章随笔';
    const views = post.views ?? 0;

    return (
        <article className={styles.detailPage}>
            <header className={styles.hero}>
                <img
                    src={cover}
                    alt=""
                    className={styles.heroBg}
                    aria-hidden="true"
                    decoding="async"
                />
                <div className={styles.heroOverlay} aria-hidden="true" />

                <div className={styles.heroContent}>
                    <h1 className={styles.heroTitle}>{post.title}</h1>

                    <div className={styles.heroMeta}>
                        <span className={styles.metaPill}>
                            <span aria-hidden="true">📁</span>
                            {categoryLabel}
                        </span>
                        <span className={styles.metaPill}>
                            <span aria-hidden="true">🔥</span>
                            {views}
                        </span>
                        <span className={styles.metaPill}>
                            <span aria-hidden="true">⏱</span>
                            约 {post.readingTime} 分钟 · {charCount} 字
                        </span>
                        <span className={styles.metaPill}>
                            <span aria-hidden="true">📅</span>
                            {formatDate(post.date)}
                        </span>
                    </div>
                </div>

                <div className={styles.heroWave} aria-hidden="true">
                    <svg
                        className={`${styles.heroWaveSvg} ${styles.waveBack}`}
                        viewBox="0 0 2880 140"
                        preserveAspectRatio="none"
                    >
                        <path
                            d="M0,84 C240,52 480,116 720,84 C960,52 1200,116 1440,84 C1680,52 1920,116 2160,84 C2400,52 2640,116 2880,84 L2880,140 L0,140 Z"
                            fill="rgba(203, 213, 225, 0.38)"
                        />
                    </svg>
                    <svg
                        className={`${styles.heroWaveSvg} ${styles.waveMid}`}
                        viewBox="0 0 2880 140"
                        preserveAspectRatio="none"
                    >
                        <path
                            d="M0,98 C240,68 480,128 720,98 C960,68 1200,128 1440,98 C1680,68 1920,128 2160,98 C2400,68 2640,128 2880,98 L2880,140 L0,140 Z"
                            fill="rgba(241, 245, 249, 0.78)"
                        />
                    </svg>
                    <svg
                        className={`${styles.heroWaveSvg} ${styles.waveFront}`}
                        viewBox="0 0 2880 140"
                        preserveAspectRatio="none"
                    >
                        <path
                            d="M0,112 C240,86 480,138 720,112 C960,86 1200,138 1440,112 C1680,86 1920,138 2160,112 C2400,86 2640,138 2880,112 L2880,140 L0,140 Z"
                            fill="var(--bg)"
                        />
                    </svg>
                </div>
            </header>

            <div className={styles.contentWrap}>
                <div
                    className={`${styles.detailLayout} ${
                        toc.length === 0 ? styles.detailLayoutNoToc : ''
                    }`}
                >
                    {toc.length > 0 && (
                        <aside
                            ref={tocSidebarRef}
                            className={styles.tocSidebar}
                            aria-label="文章目录"
                        >
                            <div className={styles.tocTitle}>文章目录</div>
                            <ul className={styles.tocList}>
                                {toc.map(item => {
                                    const depth = Math.min(
                                        3,
                                        Math.max(0, item.level - minTocLevel),
                                    );
                                    const isActive = activeTocId === item.id;

                                    return (
                                        <li
                                            key={item.id}
                                            className={`${styles.tocItem} ${
                                                styles[`tocDepth${depth}`] ?? ''
                                            }`}
                                        >
                                            <a
                                                href={`#${encodeURIComponent(item.id)}`}
                                                data-toc-id={item.id}
                                                className={`${styles.tocLink} ${
                                                    isActive
                                                        ? styles.tocLinkActive
                                                        : ''
                                                }`}
                                                title={item.text}
                                                onClick={e => {
                                                    e.preventDefault();
                                                    scrollToHeading(item.id);
                                                }}
                                            >
                                                {item.text}
                                            </a>
                                        </li>
                                    );
                                })}
                            </ul>
                        </aside>
                    )}

                    <div className={styles.articleMain}>
                        {toc.length > 0 && (
                            <details className={styles.mobileToc}>
                                <summary>文章目录</summary>
                                <ul className={styles.mobileTocList}>
                                    {toc.map(item => (
                                        <li key={item.id}>
                                            <a
                                                href={`#${encodeURIComponent(item.id)}`}
                                                data-toc-id={item.id}
                                                className={
                                                    activeTocId === item.id
                                                        ? styles.mobileTocLinkActive
                                                        : ''
                                                }
                                                onClick={e => {
                                                    e.preventDefault();
                                                    scrollToHeading(item.id);
                                                }}
                                            >
                                                {item.text}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </details>
                        )}

                        <div className={styles.summaryBox}>
                            <div className={styles.summaryLabel}>文章摘要</div>
                            <p className={styles.summaryText}>{post.summary}</p>
                        </div>

                        <div className={styles.bodyHeader}>
                            <h2>{post.title}</h2>
                            <div className={styles.tags}>
                                {post.tags?.map(tag => (
                                    <span key={tag} className={styles.tag}>
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className={styles.postBody}>
                            <MarkdownContent
                                content={content}
                                toc={toc}
                                onHeadingJump={scrollToHeading}
                            />
                        </div>

                        <div className={styles.backRow}>
                            <Link to="/" className="btn">
                                ← 返回文章列表
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
}