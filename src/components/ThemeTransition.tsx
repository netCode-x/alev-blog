import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import styles from '@/components/ThemeTransition.module.scss';

interface Props {
    mode: 'to-dark' | 'to-light';
    onSwapTheme: () => void;
    onFinish: () => void;
}

const SWAP_MS = 620;
const FADE_OUT_AT = 1360;
const FINISH_MS = 1640;

function buildArcPaths() {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const h = typeof window !== 'undefined' ? window.innerHeight : 900;

    // 顶部落点
    const targetX = w * 0.445;
    const targetY = Math.max(56, h * 0.075);

    // 右侧 -> 顶部（太阳弧线）
    const rightStartX = w * 1.0;
    const rightStartY = h * 0.92;
    const rightC1X = w * 0.93;
    const rightC1Y = h * 0.42;
    const rightC2X = w * 0.68;
    const rightC2Y = targetY;

    const rightArc = `M ${rightStartX.toFixed(1)} ${rightStartY.toFixed(
        1
    )} C ${rightC1X.toFixed(1)} ${rightC1Y.toFixed(1)}, ${rightC2X.toFixed(
        1
    )} ${rightC2Y.toFixed(1)}, ${targetX.toFixed(1)} ${targetY.toFixed(1)}`;

    // 左侧 -> 顶部（月亮弧线）
    const leftStartX = 0;
    const leftStartY = h * 0.92;
    const leftC1X = w * 0.07;
    const leftC1Y = h * 0.42;
    const leftC2X = w * 0.32;
    const leftC2Y = targetY;

    const leftArc = `M ${leftStartX.toFixed(1)} ${leftStartY.toFixed(
        1
    )} C ${leftC1X.toFixed(1)} ${leftC1Y.toFixed(1)}, ${leftC2X.toFixed(
        1
    )} ${leftC2Y.toFixed(1)}, ${targetX.toFixed(1)} ${targetY.toFixed(1)}`;

    return {
        w,
        h,
        sunOffsetPath: `path("${rightArc}")`,
        moonOffsetPath: `path("${leftArc}")`,
    };
}

export default function ThemeTransition({ mode, onSwapTheme, onFinish }: Props) {
    const [fadeOut, setFadeOut] = useState(false);
    const [arc] = useState(() => buildArcPaths());

    const onSwapThemeRef = useRef(onSwapTheme);
    const onFinishRef = useRef(onFinish);

    useEffect(() => {
        onSwapThemeRef.current = onSwapTheme;
    }, [onSwapTheme]);

    useEffect(() => {
        onFinishRef.current = onFinish;
    }, [onFinish]);

    const stars = useMemo(() => {
        const list: {
            x: number;
            y: number;
            size: number;
            opacity: number;
            delay: number;
        }[] = [];

        let seed = 42;
        const rand = () => {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
        };

        for (let i = 0; i < 90; i++) {
            list.push({
                x: rand() * 100,
                y: rand() * 68,
                size: 1 + rand() * 1.8,
                opacity: 0.35 + rand() * 0.65,
                delay: Number((rand() * 2).toFixed(2)),
            });
        }

        return list;
    }, []);

    useEffect(() => {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            onSwapThemeRef.current();
            onFinishRef.current();
            return;
        }

        setFadeOut(false);

        const swapTimer = window.setTimeout(() => {
            onSwapThemeRef.current();
        }, SWAP_MS);

        const fadeTimer = window.setTimeout(() => {
            setFadeOut(true);
        }, FADE_OUT_AT);

        const finishTimer = window.setTimeout(() => {
            onFinishRef.current();
        }, FINISH_MS);

        return () => {
            window.clearTimeout(swapTimer);
            window.clearTimeout(fadeTimer);
            window.clearTimeout(finishTimer);
        };
    }, [mode]);

    // to-light：太阳升起 + 月亮落下（渐隐）
    // to-dark ：太阳落下（渐隐） + 月亮升起
    const targetLight = mode === 'to-light';

    const cssVars = {
        '--sun-arc': arc.sunOffsetPath,
        '--moon-arc': arc.moonOffsetPath,
    } as CSSProperties;

    return (
        <div
            className={`${styles.overlay} ${
                targetLight ? styles.toLight : styles.toDark
            } ${fadeOut ? styles.fadeOut : ''}`}
            style={cssVars}
            aria-hidden="true"
        >
            {/* 白昼背景层 */}
            <div className={`${styles.layer} ${styles.layerDay}`}>
                <div className={`${styles.sky} ${styles.skyDay}`} />
                <svg
                    className={styles.hills}
                    viewBox="0 0 1440 320"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <path
                        d="M0,205 C180,190 360,245 610,248 C860,251 1080,175 1440,198 L1440,320 L0,320 Z"
                        fill="#8d9fb8"
                    />
                    <path
                        d="M0,276 C220,288 420,242 720,250 C1020,258 1220,292 1440,278 L1440,320 L0,320 Z"
                        fill="#5b7495"
                    />
                </svg>
            </div>

            {/* 夜间背景层 */}
            <div className={`${styles.layer} ${styles.layerNight}`}>
                <div className={`${styles.sky} ${styles.skyNight}`} />

                <div className={styles.stars}>
                    {stars.map((s, i) => (
                        <span
                            key={i}
                            className={styles.star}
                            style={{
                                left: `${s.x}%`,
                                top: `${s.y}%`,
                                width: `${s.size}px`,
                                height: `${s.size}px`,
                                opacity: s.opacity,
                                animationDelay: `${s.delay}s`,
                            }}
                        />
                    ))}
                </div>

                <svg
                    className={styles.hills}
                    viewBox="0 0 1440 320"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <path
                        d="M0,205 C180,190 360,245 610,248 C860,251 1080,175 1440,198 L1440,320 L0,320 Z"
                        fill="#272f49"
                    />
                    <path
                        d="M0,276 C220,288 420,242 720,250 C1020,258 1220,292 1440,278 L1440,320 L0,320 Z"
                        fill="#191f33"
                    />
                </svg>
            </div>

            {/* 太阳：升起 or 落下（滑回起点并渐隐） */}
            <div
                className={`${styles.celestial} ${styles.sun} ${
                    targetLight ? styles.sunRise : styles.sunSet
                }`}
                aria-hidden="true"
            />

            {/* 月亮：升起 or 落下（滑回起点并渐隐） */}
            <div
                className={`${styles.celestial} ${styles.moon} ${
                    targetLight ? styles.moonSet : styles.moonRise
                }`}
                aria-hidden="true"
            >
                <span className={styles.crater1} />
                <span className={styles.crater2} />
                <span className={styles.crater3} />
            </div>
        </div>
    );
}