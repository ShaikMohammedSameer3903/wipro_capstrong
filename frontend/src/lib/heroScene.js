import { gsap } from 'gsap';

const SCENE_DURATION_MS = 6000;
const FADE_SECONDS = 0.9;

export const HERO_SCENES = [
    {
        code: '01',
        label: 'Residences',
        src: '/media/hero-apartments.jpg',
        alt: 'Modern apartment elevation in Vijayawada',
    },
    {
        code: '02',
        label: 'Interiors',
        src: '/media/hero-interiors.jpg',
        alt: 'Sunlit living room interior of a verified apartment',
    },
    {
        code: '03',
        label: 'Villas',
        src: '/media/hero-villa.jpg',
        alt: 'Independent duplex villa with landscaped courtyard',
    },
];

export function startHeroScene(root, onPlayingChange) {
    const $ = (sel) => root.querySelector(sel);
    const $$ = (sel) => Array.from(root.querySelectorAll(sel));
    const reduce = typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let dead = false;
    let playing = true;
    let curLayer = 0;
    let sceneIndex = 0;
    let elapsedMs = 0;
    let lastTick = performance.now();
    let transitioning = false;
    let raf = 0;

    const offs = [];
    const listen = (target, type, fn) => {
        target.addEventListener(type, fn);
        offs.push(() => target.removeEventListener(type, fn));
    };

    const ctx = gsap.context(() => { }, root);
    const anim = (fn) => {
        if (!dead)
            ctx.add(fn);
    };

    const layerA = $('#ehFilmA');
    const layerB = $('#ehFilmB');
    const chapters = $$('.eh-chapters button');

    function updateChapters(index, progress) {
        chapters.forEach((btn, i) => {
            const fill = i < index ? 1 : i === index ? progress : 0;
            btn.querySelector('b')?.style.setProperty('--p', fill.toFixed(3));
            btn.classList.toggle('on', i === index);
        });
    }

    function layers() {
        return curLayer === 0 ? [layerA, layerB] : [layerB, layerA];
    }

    function transitionTo(nextSceneIdx) {
        if (dead || transitioning)
            return;
        const [activeImg, standbyImg] = layers();
        if (!activeImg || !standbyImg)
            return;

        transitioning = true;
        sceneIndex = nextSceneIdx % HERO_SCENES.length;
        elapsedMs = 0;
        updateChapters(sceneIndex, 0);

        standbyImg.src = HERO_SCENES[sceneIndex].src;
        standbyImg.alt = HERO_SCENES[sceneIndex].alt;
        standbyImg.style.zIndex = '-2';
        activeImg.style.zIndex = '-4';

        if (reduce) {
            standbyImg.classList.add('on');
            activeImg.classList.remove('on');
            standbyImg.style.zIndex = '';
            activeImg.style.zIndex = '';
            curLayer = 1 - curLayer;
            transitioning = false;
            updateChapters(sceneIndex, 0);
            return;
        }

        anim(() => {
            gsap.fromTo(standbyImg, { opacity: 0, scale: 1.04 }, {
                opacity: 1,
                scale: 1,
                duration: FADE_SECONDS,
                ease: 'power2.out',
                onComplete: () => {
                    if (dead)
                        return;
                    standbyImg.classList.add('on');
                    standbyImg.style.opacity = '';
                    standbyImg.style.transform = '';
                    standbyImg.style.zIndex = '';
                    activeImg.classList.remove('on');
                    activeImg.style.zIndex = '';
                    curLayer = 1 - curLayer;
                    transitioning = false;
                },
            });
        });
    }

    if (layerA) {
        layerA.src = HERO_SCENES[0].src;
        layerA.alt = HERO_SCENES[0].alt;
        layerA.classList.add('on');
    }
    updateChapters(0, 0);

    function tick(now) {
        const delta = Math.min(100, Math.max(0, now - lastTick));
        lastTick = now;

        if (playing && !document.hidden) {
            elapsedMs += delta;
            const ratio = Math.min(1, elapsedMs / SCENE_DURATION_MS);
            updateChapters(sceneIndex, ratio);
            if (elapsedMs >= SCENE_DURATION_MS) {
                transitionTo((sceneIndex + 1) % HERO_SCENES.length);
            }
        }
        raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    listen(document, 'visibilitychange', () => {
        lastTick = performance.now();
    });

    if (!reduce) {
        anim(() => {
            gsap
                .timeline({ defaults: { ease: 'expo.out' } })
                .from('.eh-kicker', { y: -18, opacity: 0, duration: 0.9 }, 0.1)
                .from('.eh-h1 .eh-ln span', { yPercent: 110, duration: 1.2, stagger: 0.09 }, 0.2)
                .from('.eh-lede', { y: 18, opacity: 0, duration: 1 }, 0.55)
                .from('.eh-ctas > *', { y: 18, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.7)
                .from('.eh-search-shell', { y: 20, opacity: 0, duration: 1 }, 0.8)
                .from('.eh-aside', { x: 18, opacity: 0, duration: 1 }, 0.85)
                .from('.eh-foot > *', { y: 20, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.9);
        });
    }

    return {
        togglePlay: () => {
            playing = !playing;
            lastTick = performance.now();
            onPlayingChange?.(playing);
            return playing;
        },
        goToScene: (idx) => {
            playing = true;
            onPlayingChange?.(true);
            transitionTo(idx);
        },
        cleanup: () => {
            dead = true;
            cancelAnimationFrame(raf);
            offs.forEach((off) => off());
            ctx.revert();
            updateChapters(0, 0);
        },
    };
}
