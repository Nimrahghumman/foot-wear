import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      className="fixed bottom-20 right-5 z-30 w-10 h-10 bg-white/95 hover:bg-[#141413] text-[#141413] hover:text-[#FAF7F2] border border-[#E6DEC8] shadow-md flex items-center justify-center transition-colors"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
}
