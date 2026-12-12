function paintFeature(
  card: Element,
  button: HTMLButtonElement | undefined,
  active: boolean,
) {
  const type = card.querySelector("h3")?.textContent;
  if (!button && type !== "Private by default") return;
  const controls = [
    ...card.querySelectorAll<HTMLButtonElement>("button[aria-pressed]"),
  ];
  button?.setAttribute("aria-pressed", String(active));
  if (type === "Streak freeze") {
    for (const [i, b] of controls.entries()) {
      const selected = b.getAttribute("aria-pressed") === "true";
      b.setAttribute(
        "aria-label",
        "Day " +
          (i + 1) +
          ", " +
          (selected ? "frozen" : i === 9 ? "missed" : "checked in"),
      );
      b.style.backgroundColor = selected
        ? "var(--brand-soft)"
        : i === 9
          ? "transparent"
          : "var(--brand)";
      for (const icon of b.querySelectorAll<SVGElement>(":scope > *")) {
        icon.style.opacity = selected ? "1" : "0";
        icon.style.scale = selected ? "1" : ".5";
        icon.style.rotate = "0deg";
      }
    }
    const count = controls.filter(
      (b) => b.getAttribute("aria-pressed") === "true",
    ).length;
    card.querySelector(".tabular-nums .block")!.textContent = count
      ? count + " freeze" + (count === 1 ? "" : "s") + " used"
      : "1 day missed";
  } else if (type === "Home screen widgets") {
    for (const b of controls) {
      const selected = b.getAttribute("aria-pressed") === "true";
      b.setAttribute(
        "aria-label",
        b.textContent.trim() + ", " + (selected ? "done" : "not done"),
      );
      b.style.backgroundColor = selected ? "var(--brand)" : "var(--muted)";
      b.style.color = selected
        ? "var(--brand-foreground)"
        : "var(--foreground)";
      for (const icon of b.querySelectorAll("svg")) {
        const show = icon.classList.contains("lucide-check") === selected;
        icon.style.opacity = show ? "1" : "0";
        icon.style.scale = show ? "1" : ".75";
      }
    }
    card.querySelector("[aria-live]")!.textContent =
      controls.filter((b) => b.getAttribute("aria-pressed") === "true").length +
      "/4";
  } else if (type === "Habit stacking") {
    const step = controls.indexOf(button!);
    controls.forEach((b, i) => {
      const done = i <= step,
        locked = i > step + 1;
      b.disabled = locked || done;
      b.style.opacity = locked ? ".45" : "1";
      b.style.translate = "0";
      b.setAttribute("aria-pressed", String(done));
      const name = b.children[1].firstElementChild!.textContent;
      b.setAttribute(
        "aria-label",
        name + ", " + (done ? "done" : locked ? "locked" : "not done"),
      );
      b.firstElementChild!.textContent = done ? "✓" : locked ? "·" : "○";
      (b.firstElementChild as HTMLElement).style.backgroundColor = done
        ? "var(--brand)"
        : "var(--card)";
      (b.firstElementChild as HTMLElement).style.color = done
        ? "var(--brand-foreground)"
        : "var(--brand)";
      b.children[1].lastElementChild!.textContent = locked
        ? "Unlocks after the one above"
        : ["Already a habit", "After coffee", "After stretching"][i];
    });
  } else if (type === "On your watch") {
    const amount = active ? 10 : 7;
    const circle = card.querySelector("circle[stroke-dasharray]");
    if (!circle || !button) return;
    circle.setAttribute(
      "stroke-dashoffset",
      String(
        Number(circle.getAttribute("stroke-dasharray")) * (1 - amount / 10),
      ),
    );
    card.querySelector("p[aria-live] span")!.textContent = String(amount);
    button.style.backgroundColor = active ? "var(--brand)" : "";
    button.setAttribute(
      "aria-label",
      active ? "Meditate logged. Tap to undo" : "Log meditate",
    );
  } else if (type === "Private by default") {
    card.querySelector(".tabular-nums")!.textContent = "Stored on this iPhone";
    for (const icon of card.querySelectorAll<SVGElement>(
      ".lucide-lock,.lucide-lock-open,.lucide-fingerprint",
    ))
      icon.style.opacity = icon.classList.contains("lucide-lock") ? "1" : "0";
  }
}
export function enableFeatureDemos() {
  const cards = [...document.querySelectorAll("#features article")],
    timers = new Map<Element, number>();
  function click(e: MouseEvent) {
    if (!(e.target instanceof Element)) return;
    const b = e.target.closest<HTMLButtonElement>("button[aria-pressed]");
    if (!b) return;
    const card = b.closest("#features article");
    if (!card) return;
    clearTimeout(timers.get(card));
    paintFeature(card, b, b.getAttribute("aria-pressed") !== "true");
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          const card = entry.target;
          observer.unobserve(card);
          const name = card.querySelector("h3")!.textContent;
          const schedules: Record<string, [number, number]> = {
            "Streak freeze": [9, 800],
            "Home screen widgets": [1, 1000],
            "On your watch": [0, 300],
            "Private by default": [-1, 750],
          };
          const schedule = schedules[name];
          if (schedule)
            timers.set(
              card,
              window.setTimeout(
                () =>
                  paintFeature(
                    card,
                    card.querySelectorAll("button")[schedule[0]],
                    name !== "On your watch",
                  ),
                schedule[1],
              ),
            );
        }
    },
    { rootMargin: "0px 0px -70px 0px" },
  );
  cards.forEach((c) => observer.observe(c));
  document.addEventListener("click", click);
  return () => {
    observer.disconnect();
    timers.forEach((id) => window.clearTimeout(id));
    document.removeEventListener("click", click);
  };
}
