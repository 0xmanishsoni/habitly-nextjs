"use client";
import { useEffect, useRef } from "react";
import screens from "../../data/screens.json";

import { isHabit, tabs, type Habits } from "../lib/phone";
import type usePhoneSession from "../hooks/usePhoneSession";
import type { UpdateHabits } from "../hooks/usePhoneSession";

const markup = screens.map((screen) => ({ __html: screen }));

interface PhoneProps {
  mode: number;
  onMode?: (mode: number) => void;
  checked: Habits;
  setChecked: UpdateHabits;
  session: ReturnType<typeof usePhoneSession>;
}
const months = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
const days = ["M", "T", "W", "T", "F", "S", "S"];

export default function Phone({
  mode,
  onMode,
  checked,
  setChecked,
  session,
}: PhoneProps) {
  const view = useRef<HTMLDivElement>(null);
  const {
    remaining,
    total,
    running,
    period,
    setPeriod,
    toggleTimer,
    resetTimer,
    addTime,
  } = session;
  useEffect(() => {
    const root = view.current;
    if (!root) return;
    const count = Object.values(checked).filter(Boolean).length;
    const monthly = period === "month";
    const values: Record<string, string> = {
      done: count + " of 6 done",
      percentage: Math.round((count * 100) / 6) + "%",
      streak: count === 6 ? "215" : "214",
      "next-streak": count === 6 ? "216" : "215",
      time:
        Math.floor(remaining / 60) +
        ":" +
        String(remaining % 60).padStart(2, "0"),
      duration: "of " + Math.round(total / 60) + " minutes",
      range: monthly ? "Last 6 months" : "March 6 – 12",
      rate: monthly ? "79%" : "87%",
      delta: monthly ? "+31% since October" : "+12% vs last week",
    };
    root.querySelectorAll<HTMLElement>("[data-value]").forEach((el) => {
      if (el.dataset.value === "streak" && el.querySelector("svg"))
        el.replaceChildren(el.querySelector("svg")!, values.streak);
      else el.textContent = values[el.dataset.value!];
    });
    if (mode === 0) {
      const bars = root.querySelector('[data-value="done"]')!.parentElement!
        .nextElementSibling!.children;
      [...bars].forEach(
        (bar, i) =>
          ((bar as HTMLElement).style.backgroundColor =
            i < count ? "var(--brand)" : "var(--border)"),
      );
      root
        .querySelectorAll<HTMLButtonElement>("button[data-action]")
        .forEach((b) => {
          const name = b.dataset.action;
          if (!isHabit(name)) return;
          const on = checked[name];
          b.setAttribute("aria-pressed", String(on));
          b.setAttribute(
            "aria-label",
            name + ": " + (on ? "done" : "not done"),
          );
          const circle = b.lastElementChild as HTMLElement;
          circle.style.backgroundColor = on ? "var(--brand)" : "transparent";
          circle.style.borderColor = on ? "var(--brand)" : "var(--border)";
          (circle.firstElementChild as SVGElement).style.opacity = on
            ? "1"
            : "0";
          (circle.firstElementChild as SVGElement).style.scale = on
            ? "1"
            : ".75";
          (
            b.children[1].firstElementChild as HTMLElement
          ).style.textDecoration = on ? "line-through" : "none";
        });
    }
    if (mode === 2) {
      const b = root.querySelector('[data-action="Start"]');
      if (!b) return;
      b.setAttribute("aria-label", running ? "Pause" : "Start");
      (b.firstElementChild as SVGElement).style.display = running ? "none" : "";
      b.classList.toggle("timer-running", running);
      const ring = root.querySelector("circle[stroke-dasharray]");
      if (ring instanceof SVGCircleElement) {
        // Never animate a reset or pause through stale countdown values.
        ring.style.transitionDuration = running ? "100ms" : "0ms";
        ring.setAttribute(
          "stroke-dashoffset",
          String(
            Number(ring.getAttribute("stroke-dasharray")) * (remaining / total),
          ),
        );
      }
    }
    if (mode === 3) {
      const labels = monthly ? months : days;
      const heights = monthly
        ? [0.48, 0.56, 0.61, 0.72, 0.8, 0.87]
        : [0.55, 0.7, 0.62, 0.85, 0.78, 0.94, 0.88];
      const chart = root.querySelector('[class*="h-[118px]"]');
      if (!chart) return;
      [...chart.querySelectorAll<HTMLElement>(":scope > *")].forEach(
        (row, i) => {
          row.style.display = i < labels.length ? "" : "none";
          if (i >= labels.length) return;
          row.lastElementChild!.textContent = labels[i];
          (row.firstElementChild as HTMLElement).style.height =
            96 * heights[i] + "px";
          (row.firstElementChild as HTMLElement).style.backgroundColor =
            i === labels.length - 1
              ? "var(--brand)"
              : "color-mix(in srgb,var(--brand) 25%,transparent)";
        },
      );
      root.querySelectorAll<HTMLElement>('[role="tab"]').forEach((b) => {
        const active = b.textContent === period;
        b.setAttribute("aria-selected", String(active));
        b.style.backgroundColor = active ? "var(--card)" : "transparent";
      });
    }
    root.querySelectorAll("button").forEach((b) => {
      b.tabIndex = 0;
    });
  }, [mode, checked, remaining, total, running, period]);
  function click(e: React.MouseEvent<HTMLDivElement>) {
    if (!(e.target instanceof Element)) return;
    const b = e.target.closest("button");
    if (!b) return;
    const name = b.dataset.action,
      text = b.textContent.trim();
    if (tabs.includes(text)) return onMode?.(tabs.indexOf(text));
    if (isHabit(name))
      return setChecked((old) => ({ ...old, [name]: !old[name] }));
    if (name === "Start") toggleTimer();
    if (name === "Stop and reset") resetTimer();
    if (name === "Add 5 minutes") addTime();
    if (text === "week" || text === "month") setPeriod(text);
  }
  return (
    <div className="habit-phone">
      <div
        className="habit-screen"
        ref={view}
        onClick={click}
        key={mode}
        dangerouslySetInnerHTML={markup[mode]}
      />
    </div>
  );
}
