"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Phone from "./Phone";
import usePhoneSession from "../hooks/usePhoneSession";
import ScrollMotion from "./ScrollMotion";
import answers from "../../data/answers.json";
import { createRoutinePreview } from "../lib/routinePreview";
import { enableHeroMotion } from "../lib/heroMotion";
import { enableFeatureDemos } from "../lib/featureDemos";
import { initialHabits } from "../lib/phone";
const faq: Record<string, string> = answers;
function message(parent: Element, text: string) {
  let p = parent.querySelector(".habit-result");
  if (!p) {
    p = document.createElement("p");
    p.className = "habit-result";
    p.setAttribute("role", "status");
    parent.append(p);
  }
  p.textContent = text;
}
function selectButton(button: HTMLButtonElement, attribute: string) {
  for (const b of button.parentElement!.querySelectorAll("button")) {
    b.setAttribute(attribute, String(b === button));
    b.tabIndex = b === button ? 0 : -1;
    b.style.background = b === button ? "var(--primary)" : "transparent";
    b.style.color =
      b === button ? "var(--primary-foreground)" : "var(--muted-foreground)";
    const fill = b.querySelector<HTMLElement>(".absolute.inset-0");
    if (fill) fill.style.display = "none";
  }
}
export default function Controls() {
  const [tourStage, setTourStage] = useState(0);
  const [slots, setSlots] = useState<Element[]>([]),
    [mode, setMode] = useState(0),
    [checked, setChecked] = useState(initialHabits);
  const session = usePhoneSession(setChecked, tourStage === 2);
  useEffect(() => {
    setSlots([...document.querySelectorAll("[data-phone]")]);
    const panel = document.querySelector('#use-cases [role="tabpanel"]');
    const renderRoutine = panel && createRoutinePreview(panel);
    const disableDemos = enableFeatureDemos();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let disableHero = enableHeroMotion();
    function refreshHero() {
      disableHero();
      disableHero = enableHeroMotion();
    }
    motion.addEventListener("change", refreshHero);
    const root = document.documentElement;
    root.classList.toggle(
      "dark",
      localStorage.getItem("habitly-theme") === "dark",
    );
    const themeLabel = () =>
      document
        .querySelector('button[aria-label*="theme"]')
        ?.setAttribute(
          "aria-label",
          root.classList.contains("dark")
            ? "Switch to light theme"
            : "Switch to dark theme",
        );
    themeLabel();
    const sticky = () =>
      document
        .querySelector("header.fixed")
        ?.classList.toggle("is-scrolled", window.scrollY > 12);
    sticky();
    window.addEventListener("scroll", sticky, { passive: true });
    function click(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const b = event.target.closest("button");
      if (!b) return;
      const label = b.getAttribute("aria-label") || "",
        text = b.textContent.trim();
      if (label.includes("theme")) {
        root.classList.toggle("dark");
        localStorage.setItem(
          "habitly-theme",
          root.classList.contains("dark") ? "dark" : "light",
        );
        themeLabel();
        return;
      }
      if (b.getAttribute("aria-controls") === "mobile-menu") {
        const existing = document.querySelector("#mobile-links");
        if (existing) {
          existing.remove();
          b.setAttribute("aria-expanded", "false");
          return;
        }
        const nav = document.createElement("nav");
        nav.id = "mobile-links";
        nav.setAttribute("aria-label", "Mobile navigation");
        document
          .querySelectorAll("header.fixed nav ul a")
          .forEach((a) => nav.append(a.cloneNode(true)));
        nav.onclick = () => {
          nav.remove();
          b.setAttribute("aria-expanded", "false");
        };
        document.body.append(nav);
        b.setAttribute("aria-expanded", "true");
        return;
      }
      if (b.closest("[data-phone]")) return;
      if (b.closest("#top") && b.hasAttribute("aria-pressed")) {
        const items = [...b.closest("ul,ol")!.querySelectorAll("button")];
        setMode(items.indexOf(b) % 4);
        return;
      }
      if (b.dataset.slot === "accordion-trigger") {
        const item = b.closest('[data-slot="accordion-item"]');
        if (!item) return;
        let p = item.querySelector(".answer");
        if (p) {
          p.remove();
          b.setAttribute("aria-expanded", "false");
        } else {
          p = document.createElement("p");
          p.className = "answer";
          p.textContent =
            faq[text] ||
            "See the Help center for details about your plan and billing.";
          item.append(p);
          b.setAttribute("aria-expanded", "true");
        }
        return;
      }
      if (b.getAttribute("role") === "radio") {
        selectButton(b, "aria-checked");
        if (/Monthly|Yearly/.test(text)) {
          const annual = text.startsWith("Yearly");
          document
            .querySelectorAll<HTMLElement>("main span,main p")
            .forEach((n) => {
              if (n.children.length) return;
              const s = n.textContent.trim();
              if (/^\$(4\.99|49\.99)$/.test(s))
                n.textContent = annual ? "$49.99" : "$4.99";
              if (/^\$(7\.99|79\.99)$/.test(s))
                n.textContent = annual ? "$79.99" : "$7.99";
              if (s === "Billed monthly" || s.endsWith("billed yearly")) {
                const family = n.parentElement!.textContent.includes("$79.99");
                n.textContent = annual
                  ? family
                    ? "$6.67/month, billed yearly"
                    : "$4.17/month, billed yearly"
                  : "Billed monthly";
              }
              if (["/month", "/year"].includes(s))
                n.textContent = annual ? "/year" : "/month";
            });
        } else
          document
            .querySelectorAll<HTMLElement>("main article")
            .forEach((a) => {
              a.hidden = text !== "All posts" && !a.textContent.includes(text);
            });
        return;
      }
      if (b.closest("#use-cases") && b.getAttribute("role") === "tab") {
        selectButton(b, "aria-selected");
        renderRoutine?.(b);
        return;
      }
      if (text === "Copy text") {
        navigator.clipboard?.writeText(
          b
            .parentElement!.parentElement!.textContent.replace("Copy text", "")
            .trim(),
        );
        message(b.parentElement!, "Copied");
        return;
      }
      if (text.startsWith("Download SVG")) {
        const svg = b.parentElement!.querySelector("svg");
        if (svg) {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob([svg.outerHTML], { type: "image/svg+xml" }),
          );
          a.download = "habitly-logo.svg";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        }
      }
    }
    function search(e: Event) {
      if (!(e.target instanceof HTMLInputElement)) return;
      if (e.target.getAttribute("role") !== "combobox") return;
      const q = e.target.value.toLowerCase();
      document
        .querySelectorAll<HTMLElement>('main a[href^="/help/"]')
        .forEach((a) => {
          a.hidden = !!q && !a.textContent.toLowerCase().includes(q);
        });
    }
    function submit(e: SubmitEvent) {
      if (!(e.target instanceof HTMLFormElement)) return;
      e.preventDefault();
      message(e.target, "Demo form only. Your details have not been sent.");
    }
    document.addEventListener("click", click);
    document.addEventListener("input", search);
    document.addEventListener("submit", submit);
    return () => {
      motion.removeEventListener("change", refreshHero);
      disableHero();
      disableDemos();
      window.removeEventListener("scroll", sticky);
      document.removeEventListener("click", click);
      document.removeEventListener("input", search);
      document.removeEventListener("submit", submit);
    };
  }, []);
  useEffect(() => {
    for (const list of document.querySelectorAll(
      "#top ul:has(button[aria-pressed])",
    )) {
      [...list.querySelectorAll("button")].forEach((b, i) => {
        b.setAttribute("aria-pressed", String(i === mode));
        b.classList.toggle("bg-brand-soft", i === mode);
        const hint = b.querySelector<HTMLElement>('[class*="grid-rows-"]');
        if (hint) {
          hint.style.gridTemplateRows = i === mode ? "1fr" : "0fr";
          hint.style.opacity = i === mode ? "1" : "0";
        }
        if (i === 0) {
          const status = b.querySelector(".tabular-nums");
          if (status)
            status.textContent =
              Object.values(checked).filter(Boolean).length + " of 6 done";
        }
      });
    }
  }, [mode, checked]);
  return (
    <>
      <ScrollMotion onStage={setTourStage} />
      {slots.map((slot, i) =>
        createPortal(
          <Phone
            mode={slot.closest("#inside") ? tourStage : mode}
            // ScrollMotion selects the tour screen together with its caption.
            onMode={slot.closest("#inside") ? undefined : setMode}
            checked={checked}
            setChecked={setChecked}
            session={session}
          />,
          slot,
          i,
        ),
      )}
    </>
  );
}
