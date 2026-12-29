import { MascotRow } from '@/components/Mascots';
import styles from '@/components/Footer.module.scss';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            {/* 页脚内的停靠槽：滑到底部时 8 只小动物会归位到这里 */}
            <div className={styles.mascotShelf} data-mascot-shelf aria-hidden="true" />

            {/* 滚动过程中固定在视口底部，到达页脚槽后自动归位 */}
            <MascotRow variant="footer" />

            <div className={styles.middle}>
                <div className={styles.profile}>
                    <div className={styles.avatar} aria-hidden="true">
                        <span className={styles.avatarEmoji}>🧑🏻‍💻</span>
                        <span className={styles.avatarGlow} />
                    </div>

                    <div className={styles.bioBubble}>
                        <span className={styles.bioQuote} aria-hidden="true">
                            “
                        </span>

                        <p className={styles.bio}>
                            一直对
                            <span className={`${styles.highlight} ${styles.delay1}`}>
                                网站开发
                            </span>
                            领域很感兴趣，从小就希望有一个属于自己的网站，在
                            <span className={`${styles.highlightAlt} ${styles.delay2}`}>
                                2017年
                            </span>
                            时候成功进入
                            <span className={`${styles.highlight} ${styles.delay3}`}>
                                站长圈
                            </span>
                            ，并通过各种
                            <span className={`${styles.highlightAlt} ${styles.delay4}`}>
                                自学
                            </span>
                            ，以及各种
                            <span className={`${styles.highlight} ${styles.delay5}`}>
                                折腾
                            </span>
                            ，才有了你现在看到的这个网站
                        </p>

                        <span className={styles.bioSparkle} aria-hidden="true">
                            ✦
                        </span>
                    </div>
                </div>

                <div className={styles.icp}>
                    <a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">
                        <svg
                            className={styles.icpBadge}
                            viewBox="0 0 20 20"
                            width="16"
                            height="16"
                            aria-hidden="true"
                        >
                            <circle cx="10" cy="10" r="9" fill="#d93025" />
                            <circle
                                cx="10"
                                cy="10"
                                r="6.5"
                                fill="none"
                                stroke="#fbbc04"
                                strokeWidth="1.2"
                            />
                            <path
                                d="M10 5.5l1.3 2.7 3 .4-2.1 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.1-2.1 3-.4L10 5.5z"
                                fill="#fbbc04"
                            />
                        </svg>
                        豫ICP备2020031040号-1
                    </a>
                </div>
            </div>

            <div className={styles.bottomBar}>
                <div className={styles.poweredBy}>
                    <span className={styles.thriveLogo} aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="16" height="16">
                            <path
                                d="M4.5 5.5h12a1 1 0 0 1 0 2H14l-2.3 11.2a1 1 0 0 1-1.9-.4L12 7.5H4.5a1 1 0 0 1 0-2z"
                                fill="#fff"
                            />
                        </svg>
                    </span>
                    <span>基于开源项目 Alex 构建</span>
                </div>
            </div>
        </footer>
    );
}