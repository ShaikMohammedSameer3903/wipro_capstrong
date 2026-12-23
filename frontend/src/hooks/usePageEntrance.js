import { useEffect } from 'react';
import { gsap } from 'gsap';

export function usePageEntrance(containerRef, selector = '.eh-reveal') {
    useEffect(() => {
        const el = containerRef.current;
        if (!el)
            return;

        const reduce = typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce)
            return;

        const targets = el.querySelectorAll(selector);
        if (targets.length === 0)
            return;

        const ctx = gsap.context(() => {
            gsap.from(targets, {
                y: 18,
                opacity: 0,
                duration: 0.75,
                stagger: 0.06,
                ease: 'expo.out',
                clearProps: 'transform,opacity',
            });
        }, el);

        return () => {
            ctx.revert();
        };
    }, [containerRef, selector]);
}
