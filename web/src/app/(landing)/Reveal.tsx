"use client";

import { useEffect, useRef, useState } from "react";

type Props = { className: string; children: React.ReactNode };

export default function Reveal({ className, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`${className} reveal${shown ? " in" : ""}`}>
      {children}
    </div>
  );
}
