export function enableHeroMotion() {
  const stage = document.querySelector<HTMLElement>("#top .hero-device");
  if (
    !stage?.parentElement ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return () => {};
  let x = 0,
    y = 0,
    visible = false,
    engaged = false,
    frame = 0,
    last = 0;
  const pose = { x: 20, y: -40, z: 2, lift: 140 };
  const epoch = performance.now();
  function tick(time: number) {
    if (!stage) return;
    if (!visible) return;
    const delta = Math.min((time - (last || time)) / 1000, 0.05);
    last = time;
    const mix = 1 - Math.exp(-2.6 * delta);
    const targets = {
      x: engaged ? 0 : 1.15 - 3.44 * y,
      y: engaged ? 0 : -9.17 + 8 * x,
      z: 0,
      lift: engaged ? 0 : Math.sin((time - epoch) * 0.0008) * 4,
    };
    for (const key of Object.keys(pose) as (keyof typeof pose)[])
      pose[key] += (targets[key] - pose[key]) * mix;
    stage.style.setProperty(
      "--hero-pose",
      `perspective(1100px) translateY(${pose.lift}px) rotateX(${pose.x}deg) rotateY(${pose.y}deg) rotateZ(${pose.z}deg)`,
    );
    frame = requestAnimationFrame(tick);
  }
  function pointer(e: PointerEvent) {
    if (!(e.target instanceof Element)) return;
    if (e.pointerType !== "mouse") return;
    x = (e.clientX / innerWidth) * 2 - 1;
    y = 1 - (e.clientY / innerHeight) * 2;
    engaged = Boolean(
      e.target.closest("#top .habit-phone,#top ul:has(button[aria-pressed])"),
    );
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(frame);
    last = 0;
    if (visible) frame = requestAnimationFrame(tick);
  });
  io.observe(stage.parentElement);
  window.addEventListener("pointermove", pointer, { passive: true });
  return () => {
    io.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", pointer);
    stage.style.removeProperty("--hero-pose");
  };
}
