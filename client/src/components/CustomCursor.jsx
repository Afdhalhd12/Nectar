import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export const CustomCursor = () => {
  const cursorRef = useRef(null);
  const dotRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Only enable on screens with fine pointer (desktops)
    const isDesktop = window.matchMedia('(pointer: fine)').matches;
    if (!isDesktop) return;

    setVisible(true);
    document.body.classList.add('custom-cursor-active');

    const onMouseMove = (e) => {
      // Outer lagging circle
      gsap.to(cursorRef.current, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.25,
        ease: 'power2.out'
      });
      // Inner pinning dot
      gsap.to(dotRef.current, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.05,
        ease: 'power2.out'
      });
    };

    const onMouseEnterLink = () => {
      cursorRef.current?.classList.add('hovered');
    };

    const onMouseLeaveLink = () => {
      cursorRef.current?.classList.remove('hovered');
    };

    window.addEventListener('mousemove', onMouseMove);

    // Attach listeners to interactive items
    const attachListeners = () => {
      const links = document.querySelectorAll('a, button, select, input, [role="button"], .interactive');
      links.forEach((link) => {
        link.addEventListener('mouseenter', onMouseEnterLink);
        link.addEventListener('mouseleave', onMouseLeaveLink);
      });
    };

    attachListeners();

    // Re-attach listeners on DOM mutations
    const observer = new MutationObserver(attachListeners);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.body.classList.remove('custom-cursor-active');
      observer.disconnect();
    };
  }, []);

  if (!visible) return null;

  return (
    <>
      <div ref={cursorRef} className="custom-cursor hidden md:block" />
      <div ref={dotRef} className="custom-cursor-dot hidden md:block" />
    </>
  );
};

export default CustomCursor;
