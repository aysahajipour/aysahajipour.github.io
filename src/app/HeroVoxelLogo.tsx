"use client";

import { useEffect, useRef } from "react";

/** The brand mark </> as 3D cubes, drawn on a plain 2D canvas (no 3D library).
 *  The cubes fly in and assemble, follow the pointer, can be dragged round, and burst apart on click. */
const glyph = [
  "...##.....##.##...",
  "..##......##..##..",
  ".##......##....##.",
  "##.......##.....##",
  ".##.....##.....##.",
  "..##....##....##..",
  "...##..##....##...",
];
const faces = [
  { n: [0, 0, -1], v: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]] },
  { n: [0, 0, 1], v: [[-1, -1, 1], [-1, 1, 1], [1, 1, 1], [1, -1, 1]] },
  { n: [-1, 0, 0], v: [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]] },
  { n: [1, 0, 0], v: [[1, -1, -1], [1, -1, 1], [1, 1, 1], [1, 1, -1]] },
  { n: [0, -1, 0], v: [[-1, -1, -1], [-1, -1, 1], [1, -1, 1], [1, -1, -1]] },
  { n: [0, 1, 0], v: [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]] },
] as const;
const light = [-.42, -.72, -.55];
const DEPTH = 2;

type Cube = { home: number[]; pos: number[]; vel: number[]; delay: number };

export default function HeroVoxelLogo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cubes: Cube[] = [];
    glyph.forEach((row, y) => [...row].forEach((c, x) => {
      if (c !== "#") return;
      for (let z = 0; z < DEPTH; z++) {
        const home = [x - (row.length - 1) / 2, y - (glyph.length - 1) / 2, z - (DEPTH - 1) / 2];
        const away = () => (Math.random() - .5) * 26;
        cubes.push({ home, pos: still ? [...home] : [away(), away(), away()], vel: [0, 0, 0], delay: still ? 0 : x * 3 });
      }
    }));

    // The loop rests once the cubes have settled and nobody has touched them for a while.
    const REST = 240;
    let width = 0, height = 0, frame = 0, tick = 0, quiet = 0, visible = false;
    let yaw = still ? .5 : -1.6, pitch = -.22, aimYaw = .5, aimPitch = -.22;
    let drag: { x: number; y: number; moved: number } | null = null;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      render();
    };

    function render() {
      if (!ctx || !width) return;
      ctx.clearRect(0, 0, width, height);
      const day = document.documentElement.dataset.theme === "light";
      const [r, g, b] = day ? [122, 184, 24] : [163, 230, 53];
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
      const spin = (p: readonly number[]) => {
        const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy;
        return [x, p[1] * cx - z * sx, p[1] * sx + z * cx];
      };
      const unit = width / 28, camera = 30;
      const project = (p: number[]) => { const s = camera / (camera + p[2]); return [width / 2 + p[0] * unit * s, height / 2 + p[1] * unit * s]; };
      const shown = faces.map(f => ({ v: f.v.map(p => spin(p.map(c => c * .48))), n: spin(f.n) }));
      const sorted = cubes.map(c => spin(c.pos)).sort((a, z) => z[2] - a[2]);
      ctx.lineJoin = "round";
      for (const at of sorted) {
        for (const f of shown) {
          // Skip faces turned away from the camera.
          if (f.n[0] * at[0] + f.n[1] * at[1] + f.n[2] * (at[2] + camera) + .48 >= 0) continue;
          const shade = (day ? .6 : .36) + (day ? .5 : .7) * Math.max(0, f.n[0] * light[0] + f.n[1] * light[1] + f.n[2] * light[2]);
          ctx.fillStyle = `rgb(${r * shade | 0},${g * shade | 0},${b * shade | 0})`;
          ctx.beginPath();
          f.v.forEach((v, i) => { const [x, y] = project([at[0] + v[0], at[1] + v[1], at[2] + v[2]]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    const step = () => {
      frame = 0;
      tick++;
      if (!drag) aimYaw += Math.cos(tick / 90) * .0022;
      yaw += (aimYaw - yaw) * .07;
      pitch += (aimPitch - pitch) * .07;
      for (const c of cubes) {
        if (c.delay > 0) { c.delay--; continue; }
        for (let i = 0; i < 3; i++) {
          c.vel[i] = (c.vel[i] + (c.home[i] - c.pos[i]) * .035) * .84;
          c.pos[i] += c.vel[i];
        }
      }
      render();
      if (visible && ++quiet < REST) frame = requestAnimationFrame(step);
    };
    const play = () => { quiet = 0; if (!still && !frame && visible) frame = requestAnimationFrame(step); };

    const onMove = (e: PointerEvent) => {
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
        aimYaw += dx * .012;
        aimPitch = Math.max(-1.2, Math.min(1.2, aimPitch - dy * .008));
      } else if (e.pointerType === "mouse" && visible) {
        const box = canvas.getBoundingClientRect();
        aimYaw = .1 + (e.clientX - box.left - box.width / 2) / window.innerWidth * 1.3;
        aimPitch = -.12 - (e.clientY - box.top - box.height / 2) / window.innerHeight * .7;
      } else return;
      play();
    };
    const onDown = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; play(); canvas.setPointerCapture(e.pointerId); };
    const onUp = () => {
      if (drag && drag.moved < 6) for (const c of cubes) {
        c.vel = c.vel.map((_, i) => c.home[i] * .16 + (Math.random() - .5) * 2.6);
        c.delay = 0;
      }
      drag = null;
    };
    const onCancel = () => { drag = null; };

    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; play(); });
    const size = new ResizeObserver(resize);
    const theme = new MutationObserver(render);
    seen.observe(canvas);
    size.observe(canvas);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (!still) {
      window.addEventListener("pointermove", onMove, { passive: true });
      canvas.addEventListener("pointerdown", onDown);
      canvas.addEventListener("pointerup", onUp);
      canvas.addEventListener("pointercancel", onCancel);
    }
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect(); size.disconnect(); theme.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
    };
  }, []);

  return <canvas ref={ref} className="fx-voxel" aria-hidden="true"/>;
}
