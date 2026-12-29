import { useEffect, useState } from 'react';
import { blogApi, type ProfileVO } from '@/api/blog';
import styles from '@/pages/About.module.scss';

const FALLBACK_SKILLS = ['React', 'TypeScript', 'SCSS', 'Vite', 'Node.js', '工程化'];

const FALLBACK_CONTACTS = [
    { label: 'GitHub', href: 'https://github.com/netcode-x', text: 'github.com/netcode-x' },
    { label: 'Email', href: 'mailto:yangstrs@gmail.com\n', text: 'yangstrs@gmail.com\n' },
    { label: 'Twitter', href: 'https://twitter.com', text: '@alex_dev' },
];

export default function About() {
    const [profile, setProfile] = useState<ProfileVO | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        blogApi.profile()
            .then(setProfile)
            .catch(e => setError(e instanceof Error ? e.message : '加载失败'));
    }, []);

    const avatar = profile?.avatar || 'A';
    const isImageAvatar =
        avatar.startsWith('http://') ||
        avatar.startsWith('https://') ||
        avatar.startsWith('/');

    const skills =
        profile?.skills?.length ? profile.skills : FALLBACK_SKILLS;

    const links = profile?.links ?? [];
    const contacts = links.length
        ? links
            .filter(l => l.scene !== 'home')
            .map(l => ({
                label: l.label,
                href: l.href,
                text: l.displayText || l.href,
            }))
        : FALLBACK_CONTACTS;

    const bio = profile?.bio
        ? profile.bio.replace(/[#*`>]/g, '').replace(/\s+/g, ' ').trim()
        : '';

    return (
        <div className={`container ${styles.about}`}>
            <div className={styles.aboutHeader}>
                <div className={styles.aboutAvatar}>
                    {isImageAvatar ? <img src={avatar} alt="" /> : avatar}
                </div>
                <div>
                    <h1 className={styles.aboutTitle}>关于我</h1>
                    <p className={styles.aboutSubtitle}>
                        {profile?.subtitle || profile?.title || '前端开发者 · React / TypeScript'}
                    </p>
                </div>
            </div>

            {error && <p className={styles.aboutText}>资料加载失败：{error}</p>}

            <p className={styles.aboutText}>
                {bio || '你好，我是 Alex，一名前端开发者。日常工作是写 React 和 TypeScript，业余时间喜欢折腾构建工具与设计系统。'}
            </p>
            <p className={styles.aboutText}>
                这个博客是团队共享的第二个大脑，用来沉淀技术笔记和阶段性的思考。
                如果这里的内容帮到了你，欢迎通过下面的方式联系我们。
            </p>

            <section className={styles.aboutSection}>
                <h2>技能栈</h2>
                <ul className={styles.aboutSkills}>
                    {skills.map(skill => (
                        <li key={skill}>{skill}</li>
                    ))}
                </ul>
            </section>

            <section className={styles.aboutSection}>
                <h2>联系方式</h2>
                <ul className={styles.aboutContacts}>
                    {contacts.map(c => (
                        <li key={c.label}>
                            <span>{c.label}</span>
                            <a href={c.href} target="_blank" rel="noreferrer">
                                {c.text}
                            </a>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}