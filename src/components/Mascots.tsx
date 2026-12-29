import { useEffect, useId, useMemo, useRef } from 'react';
import styles from '@/components/MascotRow.module.scss';

function buildMascots(uid: string) {
    return {
        croc: (
            <svg viewBox="0 0 96 84" className={styles.mascotSvg}>
                <defs>
                    <linearGradient id={`${uid}-crocBody`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8fe37c" />
                        <stop offset="100%" stopColor="#4ea84b" />
                    </linearGradient>
                </defs>
                <path d="M12 64c4-20 22-26 42-24 14 1 24 8 28 24H12z" fill={`url(#${uid}-crocBody)`} />
                <ellipse cx="28" cy="72" rx="10" ry="6" fill="#6dc962" />
                <ellipse cx="66" cy="72" rx="10" ry="6" fill="#6dc962" />
                <path d="M48 34c10-8 26-6 34 4 4 5 2 12-4 14-10 3-24 2-32-4-4-3-3-10 2-14z" fill="#77d569" />
                <circle cx="60" cy="28" r="7" fill="#8fe37c" />
                <circle cx="60" cy="28" r="3.2" fill="#1e293b" />
                <circle cx="59" cy="27" r="1" fill="#fff" />
                <path d="M52 50c8 2 18 2 24 0" stroke="#2f6e2c" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
        ),
        tiger: (
            <svg viewBox="0 0 96 84" className={styles.mascotSvg}>
                <defs>
                    <radialGradient id={`${uid}-tigerBody`} cx="50%" cy="35%" r="65%">
                        <stop offset="0%" stopColor="#ffb65c" />
                        <stop offset="100%" stopColor="#e57a1f" />
                    </radialGradient>
                </defs>
                <ellipse cx="48" cy="64" rx="34" ry="16" fill={`url(#${uid}-tigerBody)`} />
                <ellipse cx="24" cy="72" rx="10" ry="6" fill="#f6a14b" />
                <ellipse cx="72" cy="72" rx="10" ry="6" fill="#f6a14b" />
                <circle cx="28" cy="32" r="9" fill="#e57a1f" />
                <circle cx="68" cy="32" r="9" fill="#e57a1f" />
                <circle cx="28" cy="32" r="4.5" fill="#ffe1c2" />
                <circle cx="68" cy="32" r="4.5" fill="#ffe1c2" />
                <circle cx="48" cy="44" r="24" fill={`url(#${uid}-tigerBody)`} />
                <ellipse cx="48" cy="50" rx="14" ry="11" fill="#fff5e6" />
                <path d="M34 24l4 7M48 20v8M62 24l-4 7M24 46h7M65 46h7" stroke="#3b2313" strokeWidth="3" strokeLinecap="round" />
                <circle cx="40" cy="42" r="3" fill="#2b1a0e" />
                <circle cx="56" cy="42" r="3" fill="#2b1a0e" />
                <circle cx="39" cy="41" r="1" fill="#fff" />
                <circle cx="55" cy="41" r="1" fill="#fff" />
                <ellipse cx="48" cy="49" rx="4" ry="2.5" fill="#e05a6d" />
            </svg>
        ),
        otter: (
            <svg viewBox="0 0 96 84" className={styles.mascotSvg}>
                <defs>
                    <radialGradient id={`${uid}-otterBody`} cx="50%" cy="35%" r="65%">
                        <stop offset="0%" stopColor="#ecd2ad" />
                        <stop offset="100%" stopColor="#b98d5f" />
                    </radialGradient>
                </defs>
                <ellipse cx="48" cy="64" rx="34" ry="16" fill="#9c7248" />
                <ellipse cx="24" cy="72" rx="10" ry="6" fill="#d8b68c" />
                <ellipse cx="72" cy="72" rx="10" ry="6" fill="#d8b68c" />
                <circle cx="27" cy="30" r="7" fill="#9c7248" />
                <circle cx="69" cy="30" r="7" fill="#9c7248" />
                <circle cx="48" cy="44" r="23" fill={`url(#${uid}-otterBody)`} />
                <ellipse cx="48" cy="50" rx="13" ry="10" fill="#f7ead7" />
                <circle cx="39" cy="41" r="3" fill="#3a2718" />
                <circle cx="57" cy="41" r="3" fill="#3a2718" />
                <circle cx="38" cy="40" r="1" fill="#fff" />
                <circle cx="56" cy="40" r="1" fill="#fff" />
                <ellipse cx="48" cy="47" rx="4.2" ry="2.8" fill="#3a2718" />
            </svg>
        ),
        corgi: (
            <svg viewBox="0 0 96 84" className={styles.mascotSvg}>
                <defs>
                    <linearGradient id={`${uid}-corgiBody`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ffb95e" />
                        <stop offset="100%" stopColor="#e58b2b" />
                    </linearGradient>
                </defs>
                <ellipse cx="48" cy="64" rx="32" ry="15" fill={`url(#${uid}-corgiBody)`} />
                <ellipse cx="48" cy="64" rx="16" ry="12" fill="#fff8ee" />
                <ellipse cx="25" cy="72" rx="10" ry="6" fill="#fff8ee" />
                <ellipse cx="71" cy="72" rx="10" ry="6" fill="#fff8ee" />
                <path d="M24 40L20 14l20 14z" fill="#e58b2b" />
                <path d="M72 40l4-26-20 14z" fill="#e58b2b" />
                <path d="M26 35l-2-14 11 8z" fill="#ffe4c4" />
                <path d="M70 35l2-14-11 8z" fill="#ffe4c4" />
                <circle cx="48" cy="44" r="22" fill={`url(#${uid}-corgiBody)`} />
                <path d="M48 38c-10 0-16 8-14 14 2 6 10 8 14 8s12-2 14-8c2-6-4-14-14-14z" fill="#fff8ee" />
                <circle cx="39" cy="40" r="3" fill="#2b1a0e" />
                <circle cx="57" cy="40" r="3" fill="#2b1a0e" />
                <circle cx="38" cy="39" r="1" fill="#fff" />
                <circle cx="56" cy="39" r="1" fill="#fff" />
                <ellipse cx="48" cy="46" rx="4" ry="2.6" fill="#2b1a0e" />
                <path d="M46 52c1 4 4 4 5 0" fill="#f472b6" />
            </svg>
        ),
        rabbit: (
            <svg viewBox="0 0 96 84" className={styles.mascotSvg}>
                <defs>
                    <linearGradient id={`${uid}-rabbitBody`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#cfd4dc" />
                    </linearGradient>
                </defs>
                <ellipse cx="48" cy="64" rx="32" ry="15" fill={`url(#${uid}-rabbitBody)`} />
                <ellipse cx="25" cy="72" rx="9" ry="5.5" fill="#f3f4f6" />
                <ellipse cx="71" cy="72" rx="9" ry="5.5" fill="#f3f4f6" />
                <path d="M36 34C33 12 38 6 43 18c2 6 2 14 1 18z" fill="#e5e7eb" />
                <path d="M60 34c3-22-2-28-7-16-2 6-2 14-1 18z" fill="#e5e7eb" />
                <path d="M38 28c-1-10 1-13 3-7 1 4 1 9 0 11z" fill="#f9a8d4" />
                <path d="M58 28c1-10-1-13-3-7-1 4-1 9 0 11z" fill="#f9a8d4" />
                <circle cx="48" cy="46" r="21" fill={`url(#${uid}-rabbitBody)`} />
                <circle cx="40" cy="43" r="3" fill="#1f2937" />
                <circle cx="56" cy="43" r="3" fill="#1f2937" />
                <circle cx="39" cy="42" r="1" fill="#fff" />
                <circle cx="55" cy="42" r="1" fill="#fff" />
                <ellipse cx="48" cy="49" rx="3.2" ry="2.2" fill="#f472b6" />
            </svg>
        ),
        blackBear: (
            <svg viewBox="0 0 96 84" className={styles.mascotSvg}>
                <defs>
                    <radialGradient id={`${uid}-bearBody`} cx="50%" cy="30%" r="70%">
                        <stop offset="0%" stopColor="#4b5059" />
                        <stop offset="100%" stopColor="#1f2227" />
                    </radialGradient>
                </defs>
                <ellipse cx="48" cy="62" rx="34" ry="20" fill={`url(#${uid}-bearBody)`} />
                <ellipse cx="24" cy="73" rx="10" ry="6" fill="#2c3037" />
                <ellipse cx="72" cy="73" rx="10" ry="6" fill="#2c3037" />
                <circle cx="27" cy="30" r="9" fill="#1f2227" />
                <circle cx="69" cy="30" r="9" fill="#1f2227" />
                <circle cx="48" cy="44" r="24" fill={`url(#${uid}-bearBody)`} />
                <ellipse cx="48" cy="51" rx="11" ry="8" fill="#3a3f47" />
                <circle cx="39" cy="42" r="3" fill="#111" />
                <circle cx="57" cy="42" r="3" fill="#111" />
                <circle cx="38" cy="41" r="1.2" fill="#fff" />
                <circle cx="56" cy="41" r="1.2" fill="#fff" />
                <ellipse cx="48" cy="48" rx="4" ry="2.8" fill="#111" />
            </svg>
        ),
        cow: (
            <svg viewBox="0 0 96 84" className={styles.mascotSvg}>
                <defs>
                    <linearGradient id={`${uid}-cowBody`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fff9f2" />
                        <stop offset="100%" stopColor="#e9d8c8" />
                    </linearGradient>
                </defs>
                <ellipse cx="48" cy="64" rx="33" ry="15" fill="#d99a6c" />
                <ellipse cx="25" cy="72" rx="10" ry="6" fill="#f6eadf" />
                <ellipse cx="71" cy="72" rx="10" ry="6" fill="#f6eadf" />
                <path d="M32 24c-2-7 2-9 6-4" stroke="#f5d0a9" strokeWidth="4" strokeLinecap="round" fill="none" />
                <path d="M64 24c2-7-2-9-6-4" stroke="#f5d0a9" strokeWidth="4" strokeLinecap="round" fill="none" />
                <ellipse cx="23" cy="36" rx="8" ry="4.5" fill="#c98253" />
                <ellipse cx="73" cy="36" rx="8" ry="4.5" fill="#c98253" />
                <circle cx="48" cy="44" r="23" fill={`url(#${uid}-cowBody)`} />
                <path d="M36 26c4 2 8 2 12 0" stroke="#b87345" strokeWidth="5" strokeLinecap="round" />
                <ellipse cx="48" cy="52" rx="15" ry="10" fill="#f5b5bd" />
                <circle cx="43" cy="52" r="2" fill="#c96b78" />
                <circle cx="53" cy="52" r="2" fill="#c96b78" />
                <circle cx="38" cy="40" r="3" fill="#2b1a0e" />
                <circle cx="58" cy="40" r="3" fill="#2b1a0e" />
                <circle cx="37" cy="39" r="1" fill="#fff" />
                <circle cx="57" cy="39" r="1" fill="#fff" />
            </svg>
        ),
        cat: (
            <svg viewBox="0 0 96 84" className={styles.mascotSvg}>
                <defs>
                    <linearGradient id={`${uid}-catBody`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ffd15c" />
                        <stop offset="100%" stopColor="#e89b25" />
                    </linearGradient>
                </defs>
                <ellipse cx="48" cy="64" rx="32" ry="15" fill={`url(#${uid}-catBody)`} />
                <ellipse cx="25" cy="72" rx="9.5" ry="5.5" fill="#fff3d1" />
                <ellipse cx="71" cy="72" rx="9.5" ry="5.5" fill="#fff3d1" />
                <path d="M24 38L22 14l18 12z" fill="#e89b25" />
                <path d="M72 38l2-24-18 12z" fill="#e89b25" />
                <path d="M26 33l-1-12 10 7z" fill="#ffd9a0" />
                <path d="M70 33l1-12-10 7z" fill="#ffd9a0" />
                <circle cx="48" cy="44" r="22" fill={`url(#${uid}-catBody)`} />
                <ellipse cx="48" cy="51" rx="12" ry="8.5" fill="#fff7e6" />
                <circle cx="39" cy="41" r="3" fill="#2b1a0e" />
                <circle cx="57" cy="41" r="3" fill="#2b1a0e" />
                <circle cx="38" cy="40" r="1" fill="#fff" />
                <circle cx="56" cy="40" r="1" fill="#fff" />
                <ellipse cx="48" cy="48" rx="3.5" ry="2.4" fill="#e05a6d" />
            </svg>
        ),
    };
}

interface MascotRowProps {
    variant?: 'card' | 'footer';
    className?: string;
}

export function MascotRow({ variant = 'card', className = '' }: MascotRowProps) {
    const rowRef = useRef<HTMLDivElement>(null);
    const rawUid = useId();
    const uid = useMemo(() => rawUid.replace(/[^a-zA-Z0-9_-]/g, ''), [rawUid]);

    const mascotOrder = useMemo(() => {
        const mascots = buildMascots(uid);
        return [
            mascots.croc,
            mascots.tiger,
            mascots.otter,
            mascots.corgi,
            mascots.rabbit,
            mascots.blackBear,
            mascots.cow,
            mascots.cat,
        ];
    }, [uid]);

    useEffect(() => {
        const rowEl = rowRef.current;
        if (!rowEl) return;

        const items = Array.from(rowEl.children) as HTMLElement[];
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        items.forEach((el, idx) => {
            el.style.setProperty('--base-rot', `${((idx - 3.5) * 0.9).toFixed(2)}deg`);
        });

        /* ---------- 1. 页脚底部停靠 / 归位到边框栏逻辑 ---------- */
        const dockTarget =
            variant === 'footer'
                ? (document.querySelector('[data-mascot-shelf]') as HTMLElement | null)
                : null;

        let dockRafId = 0;

        const updateDock = () => {
            if (variant !== 'footer') return;

            const vh = window.innerHeight;
            let offsetY = 0;

            if (dockTarget) {
                const rect = dockTarget.getBoundingClientRect();
                // 当页脚栏底部进入视口时，固定在视口底部的动物向上滑入页脚栏
                if (rect.bottom < vh) {
                    offsetY = rect.bottom - vh;
                }
            }

            rowEl.style.setProperty('--dock-y', `${offsetY.toFixed(2)}px`);
            rowEl.classList.toggle(styles.isDocked, offsetY < -2);
        };

        const scheduleDock = () => {
            cancelAnimationFrame(dockRafId);
            dockRafId = requestAnimationFrame(updateDock);
        };

        updateDock();

        let resizeObserver: ResizeObserver | undefined;
        if (variant === 'footer') {
            window.addEventListener('resize', scheduleDock, { passive: true });

            if (typeof ResizeObserver !== 'undefined') {
                resizeObserver = new ResizeObserver(scheduleDock);
                resizeObserver.observe(document.body);
                if (dockTarget) resizeObserver.observe(dockTarget);
            }
        }

        /* ---------- 2. 滚动弹性互动动画 ---------- */
        let rafId = 0;
        let currentP = 0;
        let targetP = 0;
        let phase = 0;
        let isAnimating = false;
        let idleTimer: number | undefined;
        let lastScrollY = window.scrollY;

        const render = () => {
            currentP += (targetP - currentP) * 0.18;
            if (targetP === 0 && Math.abs(currentP) < 0.004) {
                currentP = 0;
            }

            const absP = Math.abs(currentP);
            const sign = Math.sign(currentP);

            if (absP > 0.008) {
                phase += 0.13 + absP * 0.16;
            }

            items.forEach((el, idx) => {
                const delay = idx * 0.045;
                const localAbs = Math.max(
                    0,
                    Math.min(1, (absP - delay) / (1 - delay || 1))
                );
                const p = localAbs * localAbs * (3 - 2 * localAbs);
                const d = sign * p;

                const wave = Math.sin(phase * 2.2 + idx * 0.85);
                const wave2 = Math.cos(phase * 1.5 + idx * 0.65);

                const rx = 8 + d * 20 + wave * 2.2 * p;
                const ty = d * 6 + wave2 * 1.2 * p;
                const sx = 1 + d * 0.12 - Math.abs(wave) * 0.015 * p;
                const sy = 0.94 - d * 0.16 + wave2 * 0.02 * p;
                const rz = wave * 4.2 * p;

                const shScale = 0.85 + d * 0.35;
                const shOpacity = 0.32 + d * 0.25;

                el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
                el.style.setProperty('--ty', `${ty.toFixed(2)}px`);
                el.style.setProperty('--sx', sx.toFixed(3));
                el.style.setProperty('--sy', sy.toFixed(3));
                el.style.setProperty('--rz', `${rz.toFixed(2)}deg`);
                el.style.setProperty('--sh-scale', shScale.toFixed(3));
                el.style.setProperty('--sh-op', shOpacity.toFixed(3));
            });

            if (targetP !== 0 || currentP !== 0) {
                rafId = requestAnimationFrame(render);
            } else {
                isAnimating = false;
            }
        };

        const startAnim = () => {
            if (!isAnimating) {
                isAnimating = true;
                rafId = requestAnimationFrame(render);
            }
        };

        const triggerPounce = (direction: number, strength: number) => {
            const clamped = Math.max(0.45, Math.min(1, strength));
            targetP = direction * clamped;
            startAnim();

            window.clearTimeout(idleTimer);
            idleTimer = window.setTimeout(() => {
                targetP = 0;
                startAnim();
            }, 160);
        };

        const onWheel = (e: WheelEvent) => {
            scheduleDock();
            if (reducedMotion) return;
            if (Math.abs(e.deltaY) < 1) return;
            const direction = e.deltaY > 0 ? 1 : -1;
            const strength = Math.abs(e.deltaY) / 55;
            triggerPounce(direction, strength);
        };

        const onScroll = () => {
            scheduleDock();
            if (reducedMotion) return;

            const y = window.scrollY;
            const delta = y - lastScrollY;
            lastScrollY = y;
            if (Math.abs(delta) < 1) return;
            const direction = delta > 0 ? 1 : -1;
            const strength = Math.abs(delta) / 30;
            triggerPounce(direction, strength);
        };

        window.addEventListener('wheel', onWheel, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => {
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', scheduleDock);
            resizeObserver?.disconnect();
            window.clearTimeout(idleTimer);
            cancelAnimationFrame(rafId);
            cancelAnimationFrame(dockRafId);
        };
    }, [variant]);

    return (
        <div
            ref={rowRef}
            className={`${styles.mascotRow} ${
                variant === 'footer' ? styles.footerVariant : styles.cardVariant
            } ${className}`}
            aria-hidden="true"
        >
            {mascotOrder.map((svg, i) => (
                <span key={i} className={styles.mascotItem}>
                    <span className={styles.mascotInner}>{svg}</span>
                </span>
            ))}
        </div>
    );
}