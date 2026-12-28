/* Small real-time 3D for the sample sites: turned shapes (lathe), rounded boxes and tubes, lit like a photo studio.
   solid(box, { parts, eye, look, ... }) draws into a canvas inside `box`. No dependencies, no model files. */
(function () {
  "use strict";
  const VERT = "attribute vec3 p,n;uniform mat4 vp,m;varying vec3 N,W,L,O;void main(){O=n;vec4 w=m*vec4(p,1.);W=w.xyz;L=p;N=mat3(m[0].xyz,m[1].xyz,m[2].xyz)*n;gl_Position=vp*w;}";
  const FRAG = "precision highp float;varying vec3 N,W,L,O;uniform vec3 eye,color,sky,floor_,key,tint;uniform vec4 mat;uniform vec3 band;uniform float glow,lights;" +
    // A studio: soft gradient, one tall softbox on each side and one above.
    "float pane(float a,float b,float w){return smoothstep(-w,w,a)*smoothstep(-w,w,b);}" +
    "vec3 studio(vec3 r,float rough){float w=.05+rough*.55;vec3 c=mix(floor_,sky,smoothstep(-.35-rough,.5+rough,r.y));" +
    "float s=pane(r.x-.42,.86-r.x,w)*pane(r.y+.35,.8-r.y,w)*step(0.,r.z+.6)*1.25+pane(-r.x-.6,.93+r.x,w)*pane(r.y+.55,.7-r.y,w)*.75+pane(r.y-.72,1.2-r.y,w)*.7;" +
    "return c+key*s*(1.-rough*.55);}" +
    "void main(){vec3 n=normalize(N),v=normalize(eye-W);if(dot(n,v)<0.)n=-n;vec3 r=reflect(-v,n);float rough=mat.x,metal=mat.y;" +
    "vec3 base=color;if(band.z>0.&&L.y>band.x&&L.y<band.y)base=tint;" +
    "float f=pow(1.-max(dot(n,v),0.),5.),lam=max(dot(n,normalize(vec3(.55,.75,.6))),0.)*.75+max(dot(n,normalize(vec3(-.8,.2,.35))),0.)*.28;" +
    "vec3 amb=mix(floor_,sky,n.y*.5+.5)*.62;vec3 diff=base*(amb+key*lam);vec3 spec=studio(r,rough);" +
    "vec3 c=mix(diff+spec*(.045+f*.8)*(1.-rough*.6),spec*mix(base,vec3(1.),f*.7),metal);" +
    // Windows: a grid of lit panes on the sides of a box.
    "if(lights>0.){vec2 g=abs(O.y)<.5?vec2((abs(O.x)>.5?L.z:L.x)*5.+40.,L.y*3.4+.5):vec2(-9.);vec2 k=floor(g),q=fract(g);if(g.x>-8.9){float on=step(.42,fract(sin(dot(k+floor(lights*50.),vec2(12.9,78.2)))*43758.5));float pane_=step(.18,q.x)*step(q.x,.82)*step(.22,q.y)*step(q.y,.8);c=mix(c,mix(vec3(.16,.2,.28)+spec*.35,tint*1.25,on*lights),pane_);}}" +
    "c+=base*glow;float a=mat.z;gl_FragColor=vec4(c*a+spec*(1.-a)*(.12+f),clamp(a+(1.-a)*(.1+f*.9),0.,1.));}";
  const SHADE_V = "attribute vec3 p;uniform mat4 vp;uniform vec4 at;varying vec2 q;void main(){q=p.xz;gl_Position=vp*vec4(p.x*at.w+at.x,at.y,p.z*at.w+at.z,1.);}";
  const SHADE_F = "precision mediump float;varying vec2 q;uniform float dark;void main(){float d=length(q);gl_FragColor=vec4(0.,0.,0.,dark*pow(max(0.,1.-d),1.7));}";

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function times(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    return o;
  }
  function place(at = [0, 0, 0], turn = [0, 0, 0], size = 1) {
    const [x, y, z] = turn, s = Array.isArray(size) ? size : [size, size, size];
    const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
    return new Float32Array([
      (cy * cz) * s[0], (sx * sy * cz + cx * sz) * s[0], (-cx * sy * cz + sx * sz) * s[0], 0,
      (-cy * sz) * s[1], (-sx * sy * sz + cx * cz) * s[1], (cx * sy * sz + sx * cz) * s[1], 0,
      sy * s[2], (-sx * cy) * s[2], (cx * cy) * s[2], 0, at[0], at[1], at[2], 1]);
  }
  function camera(eye, look, zoom, aspect, shift) {
    const z = unit(sub(eye, look)), x = unit(cross([0, 1, 0], z)), y = cross(z, x), near = 0.1, far = 60;
    const view = new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
    const lens = new Float32Array([zoom / aspect, 0, 0, 0, 0, zoom, 0, 0, -shift[0], -shift[1], -(far + near) / (far - near), -1, 0, 0, (-2 * far * near) / (far - near), 0]);
    return times(lens, view);
  }

  /* ---------- shapes: flat lists of position + normal ---------- */
  function lathe(line, round = 56) {
    const out = [], n = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)]; return unit([b[1] - a[1], a[0] - b[0], 0]); });
    const put = (i, a) => out.push(line[i][0] * Math.cos(a), line[i][1], line[i][0] * Math.sin(a), n[i][0] * Math.cos(a), n[i][1], n[i][0] * Math.sin(a));
    for (let i = 0; i < line.length - 1; i++) for (let k = 0; k < round; k++) {
      const a = (k / round) * Math.PI * 2, b = ((k + 1) / round) * Math.PI * 2;
      put(i, a); put(i + 1, a); put(i + 1, b); put(i, a); put(i + 1, b); put(i, b);
    }
    return out;
  }
  function box([w, h, d], r = 0.04) {
    // A cube of little squares pushed onto rounded edges.
    const out = [], half = [w / 2, h / 2, d / 2], N = 6;
    const point = (axis, side, u, v) => {
      const c = [0, 0, 0], a = (axis + 1) % 3, b = (axis + 2) % 3;
      const put = (t, k) => (t <= 1 ? -half[k] + r * t : t >= N - 1 ? half[k] - r * (N - t) : -half[k] + r + ((t - 1) / (N - 2)) * (2 * half[k] - 2 * r));
      c[axis] = side * half[axis]; c[a] = put(u, a); c[b] = put(v, b);
      const inner = c.map((x, k) => Math.max(-half[k] + r, Math.min(half[k] - r, x)));
      const n = unit(sub(c, inner).every((x) => !x) ? [0, 1, 2].map((k) => (k === axis ? side : 0)) : sub(c, inner));
      return [inner[0] + n[0] * r, inner[1] + n[1] * r, inner[2] + n[2] * r, ...n];
    };
    for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) {
      const [a, b, c, d2] = [point(axis, side, u, v), point(axis, side, u + 1, v), point(axis, side, u + 1, v + 1), point(axis, side, u, v + 1)];
      out.push(...a, ...b, ...c, ...a, ...c, ...d2);
    }
    return out;
  }
  function tube(path, radius, round = 14) {
    const out = [], rings = path.map((p, i) => {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const a = unit(cross(t, Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), b = cross(t, a);
      return Array.from({ length: round + 1 }, (_, k) => { const g = (k / round) * Math.PI * 2, n = [0, 1, 2].map((j) => a[j] * Math.cos(g) + b[j] * Math.sin(g)); return [...p.map((x, j) => x + n[j] * radius), ...n]; });
    });
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < round; k++) out.push(...rings[i][k], ...rings[i + 1][k], ...rings[i + 1][k + 1], ...rings[i][k], ...rings[i + 1][k + 1], ...rings[i][k + 1]);
    return out;
  }
  /** A smooth outline through the given points, for lathes. */
  function smooth(points, steps = 8) {
    const out = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
      for (let s = 0; s < steps; s++) { const t = s / steps; out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); }
    }
    out.push(points[points.length - 1]);
    return out;
  }
  const rgb = (c) => (typeof c === "string" ? [1, 3, 5].map((i) => Math.pow(parseInt(c.slice(i, i + 2), 16) / 255, 1.15)) : c);

  /** Scenes stand beside text that is read from the right; from the left, they change sides. */
  const SIDE = document.documentElement.dir === "ltr" ? -1 : 1;

  /** Without 3D: a picture of the same object. */
  function picture(host) {
    const slug = (location.pathname.match(/showcase\/([a-z]+)/) || [])[1], img = new Image();
    img.className = "solid-still"; img.alt = ""; img.src = "../../demos/photo/" + slug + "-solid.webp";
    host.prepend(img);
    document.documentElement.classList.add("no-solid");
    return null;
  }

  window.solid = function solid(host, scene) {
    const canvas = document.createElement("canvas");
    canvas.className = "solid"; canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return picture(host);
    const make = (v, f, names) => {
      const p = gl.createProgram();
      for (const [type, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
      gl.bindAttribLocation(p, 0, "p"); gl.bindAttribLocation(p, 1, "n"); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; }
      return { p, u: Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) };
    };
    const body = make(VERT, FRAG, ["vp", "m", "eye", "color", "sky", "floor_", "key", "tint", "mat", "band", "glow", "lights"]);
    const shade = make(SHADE_V, SHADE_F, ["vp", "at", "dark"]);
    if (!body || !shade) return picture(host);
    const store = (list) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW); return { b, count: list.length / 6 }; };
    const parts = scene.parts.map((p) => ({ at: [0, 0, 0], turn: [0, 0, 0], size: 1, rough: 0.4, metal: 0, alpha: 1, glow: 0, lights: 0, ...p, mesh: store(p.lathe ? lathe(p.lathe, p.round) : p.box ? box(p.box, p.r) : tube(p.tube, p.r, p.round)) }));
    const flat = store([-1, 0, -1, 0, 1, 0, 1, 0, -1, 0, 1, 0, 1, 0, 1, 0, 1, 0, -1, 0, -1, 0, 1, 0, 1, 0, 1, 0, 1, 0, -1, 0, 1, 0, 1, 0]);
    host.prepend(canvas);
    const api = { parts, canvas, eye: scene.eye || [0, 1, 6], look: scene.look || [0, 0, 0], zoom: scene.zoom || 2.4, shift: scene.shift || [0, 0], sky: rgb(scene.sky || "#ffffff"), floor: rgb(scene.floor || "#8a8078"), key: rgb(scene.key || "#fff4e4"), x: 0, y: 0, shadows: scene.shadows || [], draw };
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    function attach(mesh) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      return mesh.count;
    }
    function draw(time = 0) {
      if (scene.frame) scene.frame(time / 1000, api);
      const vp = camera(api.eye, api.look, api.zoom, canvas.width / canvas.height, [api.shift[0] * SIDE, api.shift[1]]);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(shade.p); gl.uniformMatrix4fv(shade.u.vp, false, vp); gl.depthMask(false);
      for (const [x, y, z, r, dark] of api.shadows) { gl.uniform4f(shade.u.at, x, y, z, r); gl.uniform1f(shade.u.dark, dark); gl.drawArrays(gl.TRIANGLES, 0, attach(flat)); }
      gl.depthMask(true);
      gl.useProgram(body.p);
      gl.uniformMatrix4fv(body.u.vp, false, vp); gl.uniform3fv(body.u.eye, api.eye);
      gl.uniform3fv(body.u.sky, api.sky); gl.uniform3fv(body.u.floor_, api.floor); gl.uniform3fv(body.u.key, api.key);
      // Glass last, over what stands behind it.
      for (const p of [...parts].sort((a, b) => (b.alpha === 1) - (a.alpha === 1))) {
        if (p.hidden) continue;
        let m = place(p.at, p.turn, p.size);
        for (let up = p.in; up; up = up.in) m = times(place(up.at, up.turn, up.size), m);
        gl.uniformMatrix4fv(body.u.m, false, m);
        gl.uniform3fv(body.u.color, rgb(p.color)); gl.uniform3fv(body.u.tint, rgb(p.tint || p.color));
        gl.uniform4f(body.u.mat, p.rough, p.metal, p.alpha, 0); gl.uniform3f(body.u.band, ...(p.band ? [...p.band, 1] : [0, 0, 0]));
        gl.uniform1f(body.u.glow, p.glow); gl.uniform1f(body.u.lights, p.lights);
        gl.drawArrays(gl.TRIANGLES, 0, attach(p.mesh));
      }
    }
    // A device that cannot keep up gets fewer pixels, and in the end a still picture that changes only when asked.
    let ease = 1, frames = 0, spent = 0, before = 0;
    const fit = () => {
      const sharp = Math.min(devicePixelRatio || 1, 1.75) * ease, w = Math.round(host.clientWidth * sharp), h = Math.round(host.clientHeight * sharp);
      if (!w || !h) return;
      canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
      if (scene.fit) scene.fit(api, host.clientWidth, host.clientHeight);
      draw(performance.now());
    };
    new ResizeObserver(fit).observe(host);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { api.still = true; return api; }
    // Follows the mouse softly; a finger or the mouse can also turn it.
    let toX = 0, toY = 0, on = false, asked = false, drag = null;
    api.spin = 0;
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") { toX = (e.clientX / innerWidth) * 2 - 1; toY = (e.clientY / innerHeight) * 2 - 1; }
      if (drag !== null) { api.spin += (e.clientX - drag) * 0.012; drag = e.clientX; }
    }, { passive: true });
    host.addEventListener("pointerdown", (e) => { drag = e.clientX; });
    for (const end of ["pointerup", "pointercancel"]) addEventListener(end, () => { drag = null; });
    const step = (time) => {
      asked = false;
      if (!on || document.hidden) return;
      api.x += (toX - api.x) * 0.06; api.y += (toY - api.y) * 0.06;
      draw(time);
      if (before && time - before < 400) { frames++; spent += time - before; }
      before = time;
      if (frames === 30) {
        const slow = spent / frames > 42;
        frames = spent = 0;
        if (slow && ease < 0.5) { api.still = true; for (let i = 0; i < 60; i++) if (scene.frame) scene.frame((time + i * 40) / 1000, api); draw(time + 2400); return; }
        if (slow) { ease *= 0.62; fit(); }
      }
      again();
    };
    const again = () => { if (!asked) { asked = true; requestAnimationFrame(step); } };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; before = 0; if (on && !api.still) again(); }).observe(host);
    document.addEventListener("visibilitychange", () => { before = 0; if (!api.still) again(); });
    canvas.addEventListener("webglcontextlost", () => { on = false; canvas.remove(); });
    return api;
  };
  Object.assign(window.solid, { smooth });
})();
