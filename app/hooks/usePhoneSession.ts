"use client";
import { useEffect, useRef, useState } from "react";
import type { Habits } from "../lib/phone";
export type UpdateHabits = React.Dispatch<React.SetStateAction<Habits>>;
export default function usePhoneSession(
  setChecked: UpdateHabits,
  focusInTour: boolean,
) {
  const [remaining, setRemaining] = useState(972),
    [total, setTotal] = useState(1500);
  const [timerOwner, setTimerOwner] = useState<"tour" | "manual" | null>(null),
    [period, setPeriod] = useState<"week" | "month">("week");
  const autoStart = useRef<number | undefined>(undefined);
  const running = timerOwner !== null;
  useEffect(() => {
    if (!focusInTour) {
      setTimerOwner((owner) => (owner === "tour" ? null : owner));
      return;
    }
    autoStart.current = window.setTimeout(
      () => setTimerOwner((owner) => owner ?? "tour"),
      500,
    );
    return () => clearTimeout(autoStart.current);
  }, [focusInTour]);
  useEffect(() => {
    if (!running) return;
    // Use elapsed time so a delayed browser callback cannot slow the clock.
    let lastTick = performance.now();
    const id = window.setInterval(() => {
      const seconds = Math.floor((performance.now() - lastTick) / 1000);
      if (seconds < 1) return;
      lastTick += seconds * 1000;
      setRemaining((n) => Math.max(n - seconds, 0));
    }, 100);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (running && remaining === 0) {
      setTimerOwner(null);
      setChecked((previous) => ({ ...previous, Read: true }));
    }
  }, [remaining, running, setChecked]);
  return {
    remaining,
    total,
    running,
    period,
    setPeriod,
    toggleTimer() {
      clearTimeout(autoStart.current);
      if (!remaining) setRemaining(total);
      setTimerOwner((owner) => (owner ? null : "manual"));
    },
    resetTimer() {
      clearTimeout(autoStart.current);
      setTimerOwner(null);
      setRemaining(total);
    },
    addTime() {
      setTotal((value) => value + 300);
      setRemaining((value) => value + 300);
    },
  };
}
