'use client';

// Shorter intros on phones (2026-12-09, per Ryan: "yes build it" — moves the
// listings and contact options up). On phones the intro shows its first two
// lines with a "Read more" link; the full text is always in the page, so
// Google and AI tools still read all of it. Desktop is unchanged.
// `block` wraps several paragraphs (neighborhood pages) instead of one <p>.
import { useEffect, useRef, useState } from 'react';

export default function IntroMore({ children, style, block = false }) {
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

  const Tag = block ? 'div' : 'p';
  const cls = `intro-more${block ? ' intro-more--block' : ''}${open ? '' : ' intro-more--closed'}`;
  return (
    <>
      <Tag ref={ref} className={cls} style={style}>
        {children}
      </Tag>
      {!open && clipped && (
        <button type="button" className="intro-more__toggle" onClick={() => setOpen(true)}>
          Read more
        </button>
      )}
    </>
  );
}
