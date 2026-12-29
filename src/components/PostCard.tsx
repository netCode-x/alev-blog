import { Link } from 'react-router-dom';
import type { PostCardVO } from '@/api/blog';
import { formatDate } from '@/utils/format';
import styles from '@/components/PostCard.module.scss';

interface PostCardProps {
    post: PostCardVO;
    index?: number;
    reverse?: boolean;
}

const FALLBACK_COVERS = [
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
];

export function getPostCover(post: { slug: string; cover?: string | null }): string {
    if (post.cover) return post.cover;
    const sum = post.slug.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return FALLBACK_COVERS[sum % FALLBACK_COVERS.length];
}

export default function PostCard({ post, index, reverse }: PostCardProps) {
    const cover = getPostCover(post);
    const categoryLabel = post.category || post.tags?.[0] || '技术随笔';
    const readCount = post.views ?? 0;

    const hasExplicitLayout = typeof index === 'number' || typeof reverse === 'boolean';
    const isReversed = reverse ?? (typeof index === 'number' ? index % 2 === 1 : false);

    return (
        <article
            className={`${styles.postCard} ${isReversed ? styles.reversed : ''}`}
            data-layout={hasExplicitLayout ? (isReversed ? 'reversed' : 'normal') : undefined}
        >
            <Link
                to={`/post/${post.slug}`}
                className={styles.postCardLink}
                aria-label={`阅读文章：${post.title}`}
            >
                <div className={styles.coverWrap} aria-hidden="true">
                    <img
                        src={cover}
                        alt=""
                        className={styles.coverImg}
                        loading="lazy"
                    />
                </div>

                <div className={styles.panel}>
                    <h2 className={styles.title}>{post.title}</h2>
                    <p className={styles.summary}>{post.summary}</p>

                    <div className={styles.meta}>
                        <span className={styles.metaItem}>
                            <svg
                                viewBox="0 0 24 24"
                                width="15"
                                height="15"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <rect x="3" y="4" width="18" height="18" rx="2" />
                                <path d="M16 2v4M8 2v4M3 10h18" />
                            </svg>
                            <time dateTime={post.date}>{formatDate(post.date)}</time>
                        </span>

                        <span className={styles.metaDivider} aria-hidden="true">|</span>

                        <span className={styles.metaItem}>
                            <svg
                                viewBox="0 0 24 24"
                                width="15"
                                height="15"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                            <span>{readCount} 阅读</span>
                            <span className={styles.metaSub}>· {post.readingTime} 分钟</span>
                        </span>

                        <span className={styles.metaDivider} aria-hidden="true">|</span>

                        <span className={styles.metaItem}>
                            <svg
                                viewBox="0 0 24 24"
                                width="15"
                                height="15"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7" />
                                <path d="M4 19h16v-4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4Z" />
                            </svg>
                            <span>
                                {categoryLabel}
                                {post.authorName ? ` · ${post.authorName}` : ''}
                            </span>
                        </span>
                    </div>
                </div>
            </Link>
        </article>
    );
}