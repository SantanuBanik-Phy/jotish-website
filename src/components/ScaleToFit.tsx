"use client";
import { useEffect, useRef, useState } from "react";

/** Scales fixed-size (mm) print pages down to the available screen width. */
export default function ScaleToFit({
  children,
  contentWidthPx,
}: {
  children: React.ReactNode;
  contentWidthPx: number;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [h, setH] = useState<number | undefined>();

  useEffect(() => {
    const update = () => {
      if (!outer.current || !inner.current) return;
      const s = Math.min(1, outer.current.clientWidth / contentWidthPx);
      setScale(s);
      setH(inner.current.scrollHeight * s);
    };
    update();
    const ro = new ResizeObserver(update);
    if (outer.current) ro.observe(outer.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, [contentWidthPx]);

  return (
    <div ref={outer} className="print-only-area w-full overflow-hidden" style={{ height: h }}>
      <div
        ref={inner}
        className="print-scale origin-top-left"
        style={{ transform: `scale(${scale})`, width: contentWidthPx }}
      >
        {children}
      </div>
    </div>
  );
}
