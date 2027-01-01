import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { blogApi, type ProfileVO } from '@/api/blog';
import styles from '@/pages/About.module.scss';

const FALLBACK_CONTACTS = [
    { label: 'GitHub', href: 'https://github.com/netcode-x', text: 'github.com/netcode-x' },
    { label: 'Email', href: 'mailto:yangstrs@gmail.com', text: 'yangstrs@gmail.com' },
    { label: 'Twitter', href: 'https://twitter.com', text: '@alex_dev' },
];

const FLOATING_BADGES = [
    { icon: '💻', text: '数码科技爱好者', className: 'badgeTopLeft' },
    { icon: '💬', text: '分享与热心帮助', className: 'badgeTopRight' },
    { icon: '🧑🏻‍💻', text: '全栈开发工程师', className: 'badgeMidLeft' },
    { icon: '⚡', text: '源于热爱而发电', className: 'badgeMidRight' },
    { icon: '🚀', text: '开源项目作者', className: 'badgeBottomLeft' },
    { icon: '🎉', text: '热爱漫无边际', className: 'badgeBottomRight' },
];

function stripMarkdownInline(raw: string): string {
    return raw
        .replace(/!\[([^]]*)\]\([^)]+\)/g, '$1')
        .replace(/\[([^]]+)\]\([^)]+\)/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/^>\s?/gm, '')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\*([^*]+)\*/g, '$1')
        .replace(/~~([^~]+)~~/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
}

export default function About() {
    const [profile, setProfile] = useState<ProfileVO | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        blogApi
            .profile()
            .then(setProfile)
            .catch(e => setError(e instanceof Error ? e.message : '加载失败'));
    }, []);

    const avatar = profile?.avatar || '🧑🏻‍💻';
    const isImageAvatar =
        avatar.startsWith('http://') ||
        avatar.startsWith('https://') ||
        avatar.startsWith('/');

    const links = profile?.links ?? [];
    const mappedContacts = links
        .filter(l => l.scene !== 'home')
        .map(l => ({
            label: l.label,
            href: l.href,
            text: l.displayText || l.href,
        }));
    const contacts = mappedContacts.length ? mappedContacts : FALLBACK_CONTACTS;

    const displayName =
        profile?.title && profile.title !== '关于我' ? profile.title : 'Alex';
    const subtitle =
        profile?.subtitle || '前端开发者 · React / TypeScript / Spring Boot';
    const bio = profile?.bio
        ? stripMarkdownInline(profile.bio)
        : '你好，我是 Alex，长期关注 Web 工程化、Spring Boot 与系统设计，这里和几位朋友一起记录踩坑与思考。';

    const githubContact =
        contacts.find(c => /github/i.test(c.label) || /github/i.test(c.href)) ??
        FALLBACK_CONTACTS[0];

    const infoCards = [
        { label: '角色', value: subtitle.split('·')[0]?.trim() || '前端 / 后端' },
        { label: '坐标', value: '浙江 · 宁波' },
        { label: '开源', value: 'ALEX.DEV' },
        { label: '态度', value: '热爱驱动' },
    ];

    return (
        <div className={styles.aboutPage}>
            <section id="about-hero" className={styles.hero}>
                <div className={styles.stars} aria-hidden="true" />
                <div className={styles.aurora} aria-hidden="true" />
                <div className={styles.planetHorizon} aria-hidden="true" />

                <div className={styles.heroInner}>
                    <div className={styles.heroLeft}>
                        <p className={styles.eyebrow}>一个平凡的人</p>

                        <h1 className={styles.heroTitle}>
                            <span className={styles.helloLine}>
                                <span className={styles.waveEmoji} aria-hidden="true">
                                    👋
                                </span>
                                Hello,
                            </span>
                            <span className={styles.callMe}>我叫</span>
                            <span className={styles.nameHighlight}>{displayName}</span>
                        </h1>

                        <p className={styles.roleLead}>{subtitle}</p>

                        <p className={styles.bioText}>{bio}</p>

                        {error && (
                            <p className={styles.errorText}>资料同步失败：{error}</p>
                        )}

                        <div className={styles.heroActions}>
                            <Link to="/" className={styles.primaryBtn}>
                                <span>个人博客</span>
                                <span aria-hidden="true">📖</span>
                            </Link>

                            <a
                                href={githubContact.href}
                                target="_blank"
                                rel="noreferrer"
                                className={styles.ghostBtn}
                            >
                                <span>GITHUB</span>
                                <svg
                                    viewBox="0 0 24 24"
                                    width="15"
                                    height="15"
                                    fill="currentColor"
                                    aria-hidden="true"
                                >
                                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
                                </svg>
                            </a>
                        </div>

                        <div className={styles.infoCardGrid}>
                            {infoCards.map(card => (
                                <div key={card.label} className={styles.infoCard}>
                                    <span className={styles.infoLabel}>{card.label}</span>
                                    <strong className={styles.infoValue}>{card.value}</strong>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={styles.heroRight}>
                        <div className={styles.avatarOrbit}>
                            <div className={styles.orbitRing} aria-hidden="true" />
                            <div className={styles.avatarCircle}>
                                {isImageAvatar ? (
                                    <img src={avatar} alt={displayName} />
                                ) : (
                                    <span className={styles.avatarFallback}>{avatar}</span>
                                )}
                            </div>

                            {FLOATING_BADGES.map(badge => (
                                <span
                                    key={badge.text}
                                    className={`${styles.floatingBadge} ${
                                        styles[badge.className] ?? ''
                                    }`}
                                >
                                    <span aria-hidden="true">{badge.icon}</span>
                                    <span>{badge.text}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}