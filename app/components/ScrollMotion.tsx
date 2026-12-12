"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

import { tabs } from "../lib/phone";
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export default function ScrollMotion({
  onStage,
}: {
  onStage: (stage: number) => void;
}) {
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sticky = document.querySelector<HTMLElement>("#inside .sticky");
    const story = sticky?.parentElement;
    const steps = [...(story?.querySelectorAll<HTMLLIElement>("ol li") || [])];
    const mobileBars = [
      ...(story?.querySelectorAll<HTMLElement>(".origin-left") || []),
    ];
    const finalPhone = document.querySelector<HTMLElement>(".download-device");
    const counters = [
      ...document.querySelectorAll<HTMLElement>("[data-counter]"),
    ];
    const reveals = [
      ...document.querySelectorAll(
        "#features h2,#features article,#use-cases h2,#integrations h2,#testimonials h2,#pricing h2,#faq h2,#blog h2,#blog article",
      ),
    ];
    let scroll: Lenis | null = null;
    let stage = -1;
    let frame = 0;
    let phoneFrame = 0;
    let phoneProgress = 0;
    let phoneTarget = 0;
    let previousTime = 0;
    function drawDownloadPhone(time: number) {
      if (!finalPhone) return;
      phoneFrame = 0;
      const dt = Math.min((time - (previousTime || time - 16)) / 1000, 0.08);
      previousTime = time;
      const mix = 1 - Math.exp(-6 * dt);
      phoneProgress += (phoneTarget - phoneProgress) * mix;
      if (Math.abs(phoneTarget - phoneProgress) < 0.0002)
        phoneProgress = phoneTarget;
      const height = finalPhone.clientHeight;
      const focal = height / (2 * Math.tan((16 * Math.PI) / 180));
      const drop = ((7.5 - 5.8 * phoneProgress) * focal) / 14;
      // Let the phone settle slightly higher in short windows.
      const lift =
        Math.max(0, Math.min(36, (650 - innerHeight) * 0.2)) * phoneProgress;
      const pose = [
        `perspective(${focal}px)`,
        `translateY(${drop - lift}px)`,
        `rotateZ(${-0.1 + 0.17 * phoneProgress}rad)`,
        `rotateY(${0.7 - 0.96 * phoneProgress}rad)`,
        `rotateX(${-0.3 + 0.24 * phoneProgress}rad)`,
      ].join(" ");
      finalPhone.style.setProperty("--download-pose", pose);
      if (phoneProgress !== phoneTarget)
        phoneFrame = requestAnimationFrame(drawDownloadPhone);
      else previousTime = 0;
    }
    const animations = new Set<number>();

    function update() {
      frame = 0;
      if (story && sticky && steps.length) {
        const rect = story.getBoundingClientRect();
        const progress = clamp(
          -rect.top / Math.max(1, rect.height - sticky.offsetHeight),
        );
        const position = progress * steps.length;
        const next = Math.min(steps.length - 1, Math.floor(position));
        steps.forEach((item, i) => {
          const fill = clamp(position - i);
          (
            item.firstElementChild!.firstElementChild as HTMLElement
          ).style.transform = "scaleY(" + fill + ")";
          if (mobileBars[i])
            mobileBars[i].style.transform = "scaleX(" + fill + ")";
        });
        if (next !== stage) {
          stage = next;
          onStage(next);
          steps.forEach((item, i) => {
            const active = i === next;
            const button = item.querySelector("button")!;
            if (active) button.setAttribute("aria-current", "step");
            else button.removeAttribute("aria-current");
            const desc = button.lastElementChild as HTMLElement;
            desc.style.gridTemplateRows = active ? "1fr" : "0fr";
            desc.style.opacity = active ? "1" : "0";
            (button.firstElementChild as HTMLElement).style.color = active
              ? "var(--foreground)"
              : "var(--muted-foreground)";
          });
          const button = steps[next].querySelector("button")!;
          const caption = story.querySelector("h3");
          if (caption) {
            caption.textContent = button.firstElementChild!.textContent;
            caption.nextElementSibling!.textContent =
              button.lastElementChild!.textContent;
            if (!preference.matches && caption.offsetWidth) {
              caption.parentElement!.animate(
                [
                  { opacity: 0, transform: "translateY(10px)" },
                  { opacity: 1, transform: "none" },
                ],
                { duration: 300, easing: "cubic-bezier(.2,.75,.25,1)" },
              );
            }
          }
        }
      }
      if (finalPhone) {
        const panel =
          finalPhone.parentElement!.parentElement!.getBoundingClientRect();
        const progress = clamp(
          (innerHeight - panel.top) / ((innerHeight + panel.height) / 2),
        );
        phoneTarget = 1 - Math.pow(1 - progress, 3);
        if (preference.matches) phoneProgress = phoneTarget = 1;
        if (!phoneFrame) phoneFrame = requestAnimationFrame(drawDownloadPhone);
      }
    }

    function queueUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function jump(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      if (!story || !sticky) return;
      const button = event.target.closest(
        "#inside ol button,#inside .habit-phone button",
      );
      if (!button) return;
      let index = steps.findIndex((item) => item.contains(button));
      if (index === -1) index = tabs.indexOf(button.textContent.trim());
      if (index === -1) return;
      const top = window.scrollY + story.getBoundingClientRect().top;
      const distance = story.offsetHeight - sticky.offsetHeight;
      const target = top + (distance * (index + 0.5)) / steps.length;
      if (scroll) scroll.scrollTo(target, { duration: 1.1 });
      else window.scrollTo({ top: target, behavior: "instant" });
    }

    function startCounter(node: HTMLElement) {
      if (preference.matches) return;
      const target = Number(node.dataset.counter);
      const precision = (node.dataset.counter!.split(".")[1] || "").length;
      const start = performance.now();
      function tick(time: number) {
        animations.delete(id);
        const t = preference.matches ? 1 : clamp((time - start) / 1400);
        node.textContent = (target * (1 - Math.pow(1 - t, 3))).toFixed(
          precision,
        );
        if (t < 1) {
          id = requestAnimationFrame(tick);
          animations.add(id);
        }
      }
      let id = requestAnimationFrame(tick);
      animations.add(id);
    }
    const counterObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            counterObserver.unobserve(entry.target);
            if (entry.target instanceof HTMLElement) startCounter(entry.target);
          }
      },
      { rootMargin: "0px 0px -80px 0px" },
    );
    counters.forEach((n) => counterObserver.observe(n));
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px -32px 0px" },
    );
    reveals.forEach((node) => {
      node.classList.add("reveal-on-scroll");
      revealObserver.observe(node);
    });
    function configureScroll() {
      scroll?.destroy();
      scroll = preference.matches
        ? null
        : new Lenis({
            lerp: 0.1,
            anchors: true,
            autoRaf: true,
            smoothWheel: true,
          });
      update();
    }
    configureScroll();
    preference.addEventListener("change", configureScroll);
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", queueUpdate);
    document.addEventListener("click", jump);
    return () => {
      document.removeEventListener("click", jump);
      window.removeEventListener("scroll", queueUpdate);
      window.removeEventListener("resize", queueUpdate);
      preference.removeEventListener("change", configureScroll);
      scroll?.destroy();
      counterObserver.disconnect();
      revealObserver.disconnect();
      animations.forEach((id) => cancelAnimationFrame(id));
      cancelAnimationFrame(frame);
      cancelAnimationFrame(phoneFrame);
    };
  }, [onStage]);
  return null;
}
