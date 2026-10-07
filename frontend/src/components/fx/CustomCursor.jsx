import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { hasFinePointer, prefersReducedMotion } from '../../lib/env';

const INTERACTIVE = 'a, button, [role="button"], summary, label[for], [data-cursor]';
const TEXTUAL = 'input, textarea, select, [contenteditable="true"]';

/**
 * Gold dot + trailing ring. Only mounts for fine pointers (mouse / trackpad)
 * so touch devices and keyboard-only users are untouched. The native cursor is
 * kept over text fields so caret placement stays obvious.
 */
const CustomCursor = () => {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return undefined;

    const dot = dotRef.current;
    const ring = ringRef.current;
    document.documentElement.classList.add('has-custom-cursor');

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' });
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });

    let visible = false;
    const show = () => {
      if (visible) return;
      visible = true;
      gsap.to([dot, ring], { opacity: 1, duration: 0.25 });
    };
    const hide = () => {
      visible = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.25 });
    };

    const onMove = (e) => {
      show();
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
    };

    const setState = (target) => {
      const textual = target.closest?.(TEXTUAL);
      const interactive = !textual && target.closest?.(INTERACTIVE);
      gsap.to(dot, { opacity: textual ? 0 : 1, scale: interactive ? 0.4 : 1, duration: 0.2 });
      gsap.to(ring, {
        scale: interactive ? 1.7 : 1,
        opacity: textual ? 0 : 1,
        backgroundColor: interactive ? 'rgba(250, 204, 21, 0.1)' : 'rgba(250, 204, 21, 0)',
        borderColor: interactive ? 'rgba(250, 204, 21, 0.8)' : 'rgba(250, 204, 21, 0.45)',
        duration: 0.3,
        ease: 'power3.out',
      });
    };

    const onOver = (e) => setState(e.target);
    const onDown = () => gsap.to(ring, { scale: 0.8, duration: 0.15 });
    const onUp = () => gsap.to(ring, { scale: 1, duration: 0.3, ease: 'back.out(2)' });

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('pointerup', onUp);
    document.documentElement.addEventListener('pointerleave', hide);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', hide);
      gsap.killTweensOf([dot, ring]);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-9 h-9 rounded-full border pointer-events-none z-[9998] opacity-0"
        style={{ borderColor: 'rgba(250, 204, 21, 0.45)' }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-gold pointer-events-none z-[9999] opacity-0 shadow-glow-gold-sm"
      />
    </>
  );
};

export default CustomCursor;
