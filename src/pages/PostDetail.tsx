import {
    isValidElement,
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
                    {status === 'copied' ? '已复制' : status === 'error' ? '复制失败' : '复制'}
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
            {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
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

function MarkdownContent({ content }: { content: string }) {
    const components = useMemo<Components>(
        () => ({
            pre: CodeBlock,
            a: MarkdownLink,
            img: MarkdownImage,
        }),
        [],
    );

    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[[rehypeHighlight, { detect: true, ignoreMissing: true }]]}
            components={components}
        >
            {content}
        </ReactMarkdown>
    );
}

export default function PostDetail() {
    const { slug } = useParams<{ slug: string }>();
    const [post, setPost] = useState<PostDetailVO | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!slug) return;

        let cancelled = false;
        setLoading(true);
        setError(null);
        setPost(null);

        blogApi.postDetail(slug)
            .then(data => {
                if (cancelled) return;
                setPost(data);

                const viewKey = `viewed:${slug}`;
                if (!sessionStorage.getItem(viewKey)) {
                    sessionStorage.setItem(viewKey, '1');
                    blogApi.increaseViews(slug)
                        .then(() => {
                            if (!cancelled) {
                                setPost(prev =>
                                    prev ? { ...prev, views: (prev.views ?? 0) + 1 } : prev,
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

    const charCount = post ? post.content.replace(/\s+/g, '').length : 0;

    if (loading) {
        return (
            <div className={`container ${styles.notFound}`}>
                <p>文章加载中…</p>
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className={`container ${styles.notFound}`}>
                <h1>文章不存在</h1>
                <p>{error || '你访问的文章可能已被删除或移动。'}</p>
                <Link to="/" className="btn">返回首页</Link>
            </div>
        );
    }

    const cover = post.cover || getPostCover(post);
    const categoryLabel = post.category || post.tags?.[0] || '文章随笔';
    const views = post.views ?? 0;

    return (
        <article className={styles.detailPage}>
            <header className={styles.hero}>
                <img src={cover} alt="" className={styles.heroBg} aria-hidden="true" decoding="async" />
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
                    <svg className={`${styles.heroWaveSvg} ${styles.waveBack}`} viewBox="0 0 2880 140" preserveAspectRatio="none">
                        <path d="M0,84 C240,52 480,116 720,84 C960,52 1200,116 1440,84 C1680,52 1920,116 2160,84 C2400,52 2640,116 2880,84 L2880,140 L0,140 Z" fill="rgba(203, 213, 225, 0.38)" />
                    </svg>
                    <svg className={`${styles.heroWaveSvg} ${styles.waveMid}`} viewBox="0 0 2880 140" preserveAspectRatio="none">
                        <path d="M0,98 C240,68 480,128 720,98 C960,68 1200,128 1440,98 C1680,68 1920,128 2160,98 C2400,68 2640,128 2880,98 L2880,140 L0,140 Z" fill="rgba(241, 245, 249, 0.78)" />
                    </svg>
                    <svg className={`${styles.heroWaveSvg} ${styles.waveFront}`} viewBox="0 0 2880 140" preserveAspectRatio="none">
                        <path d="M0,112 C240,86 480,138 720,112 C960,86 1200,138 1440,112 C1680,86 1920,138 2160,112 C2400,86 2640,138 2880,112 L2880,140 L0,140 Z" fill="var(--bg)" />
                    </svg>
                </div>
            </header>

            <div className={`container ${styles.contentWrap}`}>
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
                    <MarkdownContent content={post.content} />
                </div>

                <div className={styles.backRow}>
                    <Link to="/" className="btn">← 返回文章列表</Link>
                </div>
            </div>
        </article>
    );
}