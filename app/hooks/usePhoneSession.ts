"use client";
import { useEffect, useState } from "react";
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
  const running = timerOwner !== null;
  useEffect(() => {
    if (!focusInTour) {
      setTimerOwner((owner) => (owner === "tour" ? null : owner));
      return;
    }
    const delay = setTimeout(
      () => setTimerOwner((owner) => owner ?? "tour"),
      500,
    );
    return () => clearTimeout(delay);
  }, [focusInTour]);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(
      () => setRemaining((n) => Math.max(n - 10, 0)),
      1000,
    );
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
      if (!remaining) setRemaining(total);
      setTimerOwner((owner) => (owner ? null : "manual"));
    },
    resetTimer() {
      setTimerOwner(null);
      setRemaining(total);
    },
    addTime() {
      setTotal((value) => value + 300);
      setRemaining((value) => value + 300);
    },
  };
}
