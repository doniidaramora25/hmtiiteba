
"use client";

import { useEffect } from "react";

export default function InteractionEffects() {
  useEffect(() => {
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const progress = document.createElement("div");
    progress.className = "scroll-progress";
    document.body.appendChild(progress);

    const cursor = document.createElement("div");
    cursor.className = "custom-cursor";
    cursor.setAttribute("aria-hidden", "true");

    const follower = document.createElement("div");
    follower.className = "cursor-follower";
    follower.setAttribute("aria-hidden", "true");

    document.body.append(cursor, follower);

    let mouseX = -100;
    let mouseY = -100;
    let followerX = -100;
    let followerY = -100;
    let animationFrame = 0;

    const updateProgress = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      const percentage =
        maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;

      progress.style.transform = `scaleX(${percentage / 100})`;
    };

    const moveCursor = (event: MouseEvent) => {
      mouseX = event.clientX;
      mouseY = event.clientY;

      cursor.style.left = `${mouseX}px`;
      cursor.style.top = `${mouseY}px`;
    };

    const animateFollower = () => {
      followerX += (mouseX - followerX) * 0.16;
      followerY += (mouseY - followerY) * 0.16;

      follower.style.left = `${followerX}px`;
      follower.style.top = `${followerY}px`;

      animationFrame = requestAnimationFrame(animateFollower);
    };

    const handleHover = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;

      const interactive = target?.closest(
        "a, button, input, textarea, select, [role='button']"
      );

      cursor.classList.toggle("is-hovering", !!interactive);
      follower.classList.toggle("is-hovering", !!interactive);
    };

    
    const setupCursor = () => {
    const canUseCustomCursor =
        window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const shouldReduceMotion =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!canUseCustomCursor || shouldReduceMotion) {
        cursor.style.display = "none";
        follower.style.display = "none";
        document.body.classList.remove("custom-cursor-active");
        return;
    }

    cursor.style.display = "block";
    follower.style.display = "block";

    document.body.classList.add("custom-cursor-active");

    window.addEventListener("mousemove", moveCursor);
    window.addEventListener("mouseover", handleHover);

    animationFrame = requestAnimationFrame(animateFollower);
    };


    const revealElements = document.querySelectorAll(
      ".reveal, .reveal-left, .reveal-right"
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((element) => observer.observe(element));

    const handleParallax = () => {
      if (reducedMotion.matches) return;

      const hero = document.querySelector<HTMLElement>(".hero");

      if (hero) {
        const offset = Math.min(window.scrollY * 0.18, 100);
        hero.style.setProperty("--parallax-offset", `${offset}px`);
      }
    };

    setupCursor();
    updateProgress();
    handleParallax();

    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("scroll", handleParallax, { passive: true });

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      window.removeEventListener("mouseover", handleHover);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("scroll", handleParallax);

      cancelAnimationFrame(animationFrame);
      observer.disconnect();

      document.body.classList.remove("custom-cursor-active");

      progress.remove();
      cursor.remove();
      follower.remove();
    };
  }, []);

  return null;
}
