'use client';

// Shorter intros on phones (2026-12-09, per Ryan: "yes build it" — moves the
// listings and contact options up). On phones the town-page intro shows its
// first two lines with a "Read more" link; the full text is always in the
// page, so Google and AI tools still read all of it. Desktop is unchanged.
import { useEffect, useRef, useState } from 'react';

export default function IntroMore({ children, style }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [clipped, setClipped] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const check = () => setClipped(el.scrollHeight > el.clientHeight + 2);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return (
    <>
      <p ref={ref} className={open ? 'intro-more' : 'intro-more intro-more--closed'} style={style}>
        {children}
      </p>
      {!open && clipped && (
        <button type="button" className="intro-more__toggle" onClick={() => setOpen(true)}>
          Read more
        </button>
      )}
    </>
  );
}
