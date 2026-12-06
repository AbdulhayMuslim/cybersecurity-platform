"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const EXIT_DURATION = 200;

export default function usePopupTransition(onClose) {
  const [closing, setClosing] = useState(false);
  const timerRef = useRef(null);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const close = useCallback((callback) => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timerRef.current = window.setTimeout(() => {
      callback?.();
      onCloseRef.current();
    }, reducedMotion ? 0 : EXIT_DURATION);
  }, []);

  return { closing, close };
}
