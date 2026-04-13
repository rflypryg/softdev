'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import NProgress from 'nprogress';

// Inject NProgress CSS globally
const nprogressStyles = `
#nprogress { pointer-events: none; }
#nprogress .bar {
  background: linear-gradient(90deg, #3b82f6, #8b5cf6);
  position: fixed;
  z-index: 9999;
  top: 0; left: 0;
  width: 100%; height: 3px;
}
#nprogress .peg {
  display: block;
  position: absolute;
  right: 0;
  width: 100px; height: 100%;
  box-shadow: 0 0 10px #3b82f6, 0 0 5px #3b82f6;
  opacity: 1;
  transform: rotate(3deg) translate(0, -4px);
}
#nprogress .spinner { display: none; }
`;

export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Inject NProgress CSS once
    if (!document.getElementById('nprogress-style')) {
      const style = document.createElement('style');
      style.id = 'nprogress-style';
      style.textContent = nprogressStyles;
      document.head.appendChild(style);
    }
    NProgress.configure({ showSpinner: false, speed: 400, minimum: 0.15 });
  }, []);

  useEffect(() => {
    NProgress.done();
    return () => {
      NProgress.start();
    };
  }, [pathname, searchParams]);

  return null;
}
