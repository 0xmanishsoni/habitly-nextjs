import routines from "../../data/routines.json";

import iconMarkup from "../../data/routine-icons.json";

const icons: Record<string, string> = iconMarkup;
const chart: Record<string, string> = {
  study:
    '<div class="study-dial"><b>1:40</b><small>of 2:30</small></div><div><small>Focus today</small><strong>Anatomy, block 3</strong><span class="routine-badge">Next session 25 min</span></div>',
  mindfulness:
    '<div class="routine-meta"><small>Mindful minutes</small><small>+18 this week</small></div><b class="routine-value">74<small>min</small></b><svg aria-hidden="true" viewBox="0 0 290 60"><path d="M2 50Q18 47 27 36T53 35T80 28T112 32T139 22T165 24T195 12T225 15T255 10T288 4" fill="none" stroke="var(--brand)" stroke-width="4" stroke-linecap="round"/></svg>',
  sleep:
    '<div class="routine-meta"><small>Last night</small><small>Within window</small></div><b class="routine-value">7h 32<small>m</small></b><div class="sleep-track"><i></i></div><div class="routine-meta"><small>9pm</small><small>12am</small><small>3am</small><small>6am</small><small>9am</small></div>',
};

export function createRoutinePreview(panel: Element) {
  const initial = panel.innerHTML;
  return (button: HTMLButtonElement) => {
    const data = routines.find(
      (routine) => routine.label === button.textContent.trim(),
    );
    if (!data) return;
    panel.setAttribute("aria-labelledby", button.id);
    panel.innerHTML = initial;
    if (data.id !== "fitness") {
      const [story, device] = panel.children;
      const heading = story.querySelector("h3")!;
      heading.textContent = data.title;
      heading.nextElementSibling!.textContent = data.pitch;
      story.querySelectorAll("li").forEach((li, i) => {
        const habit = data.habits[i];
        li.lastElementChild!.firstElementChild!.textContent = habit.name;
        li.lastElementChild!.lastElementChild!.textContent =
          ", " + habit.meta.charAt(0).toLowerCase() + habit.meta.slice(1);
      });
      const metric = story.querySelector("figure")!.previousElementSibling!;
      metric.firstElementChild!.textContent = data.stat.value;
      metric.lastElementChild!.textContent = data.stat.label;
      story.querySelector("blockquote")!.textContent =
        "“" + data.quote.text + "”";
      const credit = story.querySelector("figcaption")!;
      credit.firstElementChild!.textContent = data.quote.name;
      credit.replaceChildren(credit.firstElementChild!, ", " + data.quote.role);
      const list = device.querySelector("ul")!;
      const rows = [...list.children];
      const checked = rows[0].cloneNode(true),
        unchecked = rows.at(-1)!.cloneNode(true);
      const total = data.habits.filter((h) => h.done).length;
      for (const [i, habit] of data.habits.entries()) {
        const row = (habit.done ? checked : unchecked).cloneNode(
          true,
        ) as Element;
        row.className = rows[i].className;
        row.children[1].firstElementChild!.textContent = habit.name;
        row.children[1].lastElementChild!.textContent = habit.meta;
        if (icons[habit.icon]) {
          row.firstElementChild!.innerHTML = icons[habit.icon];
          if (i < 3)
            story.querySelectorAll("li")[i].firstElementChild!.innerHTML =
              icons[habit.icon];
        }
        rows[i].replaceWith(row);
      }
      const progress = list.previousElementSibling!;
      progress.firstElementChild!.firstElementChild!.textContent =
        total + " of 4 done";
      progress.firstElementChild!.lastElementChild!.textContent =
        total * 25 + "%";
      [...progress.lastElementChild!.children].forEach(
        (bar, i) =>
          ((bar as HTMLElement).style.backgroundColor =
            i < total ? "var(--brand)" : "var(--border)"),
      );
      const card = progress.previousElementSibling!;
      card.innerHTML = chart[data.id];
      card.classList.add("routine-chart", data.id);
      const header = card.previousElementSibling!;
      header.firstElementChild!.lastElementChild!.textContent =
        data.screen.title;
      const streak = header.lastElementChild!;
      streak.replaceChildren(
        streak.querySelector("svg")!,
        String(data.screen.streak),
      );
    }
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      [...panel.children].forEach((el) =>
        el.animate(
          [
            { opacity: 0, transform: "translateY(5px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 220, easing: "ease-out" },
        ),
      );
  };
}
