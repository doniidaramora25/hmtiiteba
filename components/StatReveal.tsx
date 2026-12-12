"use client";

import { useEffect, useRef, useState } from "react";

export default function StatReveal({
  children,
}: {
  children: React.ReactNode;
}) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      className={`statReveal ${visible ? "isVisible" : ""}`}
    >
      {children}
    </div>
  );
}
