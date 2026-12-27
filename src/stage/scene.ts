import { Camera, Geometry, Mesh, Plane, Program, Renderer, Texture, Transform, Triangle, type OGLRenderingContext } from 'ogl';
import * as glsl from './shaders';

/**
 * The room on the home page. In daylight the websites hang on a wall behind Bhumi.
 * Scrolling turns the lights down, and the camera walks past them one by one.
 */
export interface SceneItem { src: string; small: string; colour: string }
export interface SceneParts {
  root: HTMLElement; canvas: HTMLCanvasElement; hero: HTMLElement;
  steps: HTMLElement[]; hit: HTMLElement; onActive: (index: number) => void; onSlow: () => void;
}

const W = 3.2, H = 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
type V3 = [number, number, number];
const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const rgb = (hex: string): V3 => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as V3;

/** Add ?force3d to the address to test the 3D room on a machine without a graphics chip. */
const forced = () => new URLSearchParams(location.search).has('force3d');

/** Machines without a real graphics chip get the still version of the page instead. */
export function canRender() {
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !forced() });
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return !!gl;
}

/** Places on the daylight wall: across, up, size. The first projects get the clearest spots. */
const wallWide: V3[] = [[0.8, 2.86, 0.55], [4.5, 2.92, 0.55], [4.45, 1.7, 0.53], [2.62, 2.98, 0.52], [0.68, 1.66, 0.5], [6.4, 2.5, 0.55], [4.4, 0.55, 0.49], [6.3, 1.3, 0.53], [7.9, 3.0, 0.5]];
/** After the walk Bhumi is no longer in front of the wall, so two pictures fill the gap. */
const wallEnd = wallWide.map((s, i) => (i === 5 ? [2.6, 1.92, 0.5] : i === 7 ? [2.55, 0.74, 0.5] : s) as V3);
const wallTall: V3[] = [[-1.02, 3.35, 0.58], [1.02, 3.1, 0.58], [-1.02, 2.05, 0.58], [1.02, 1.8, 0.58], [-1.02, 0.75, 0.58], [1.02, 0.5, 0.58], [-3.2, 2.6, 0.58], [3.2, 2.4, 0.58], [-3.2, 1.3, 0.58]];

export function createScene(parts: SceneParts, items: SceneItem[]) {
  const { root, canvas, hero, steps, hit } = parts;
  const n = items.length;
  const css = getComputedStyle(document.documentElement);
  const day = rgb(css.getPropertyValue('--ground').trim());
  const night = rgb(css.getPropertyValue('--deep').trim()).map((v) => v * 0.62) as V3;
  const tint = items.map((i) => rgb(i.colour));

  const renderer = new Renderer({ canvas, dpr: Math.min(devicePixelRatio, 1.5), antialias: true, alpha: false });
  const gl: OGLRenderingContext = renderer.gl;
  const camera = new Camera(gl, { fov: 38, near: 0.1, far: 90 });
  const world = new Transform();

  const uRoom = { value: day as V3 }, uLight = { value: 1 }, uTime = { value: 0 };
  const uPos = { value: items.map(() => [0, 0, 0] as V3) }, uCol = { value: items.map(() => [0, 0, 0] as V3) };
  const uGlow = { value: [0, 0, 0] as V3 }, uGlowAt = { value: [0, 0] }, uAspect = { value: 1 };
  const program = (vertex: string, fragment: string, uniforms: Record<string, unknown>, depth: boolean) =>
    new Program(gl, { vertex, fragment, uniforms: uniforms as Record<string, { value: unknown }>, transparent: true, depthTest: depth, depthWrite: depth, cullFace: false });
  const add = (geometry: Geometry, p: Program) => { const m = new Mesh(gl, { geometry, program: p, frustumCulled: false }); m.setParent(world); return m; };

  // Drawn in this order: back wall, floor, reflections, screens, dust.
  add(new Triangle(gl), program(glsl.backVert, glsl.backFrag, { uRoom, uGlow, uGlowAt, uAspect, uLight }, false));
  const floor = add(new Plane(gl, { width: 120, height: 120 }), program(glsl.vert(0), glsl.floorFrag(n), { uRoom, uPos, uCol, uLight, uBend: { value: 0 } }, false));
  floor.rotation.x = -Math.PI / 2;

  const sheet = new Plane(gl, { width: W, height: H, widthSegments: 24 });
  const blank = new Texture(gl, { image: new Uint8Array([200, 208, 200, 255]), width: 1, height: 1, generateMipmaps: false });
  const screens = items.map((item, i) => {
    const u = { tMap: { value: blank }, uTint: { value: tint[i] }, uOn: { value: 1 }, uBoot: { value: 0 }, uBend: { value: 0 }, uFade: { value: 1 }, uShine: { value: 1 }, uRoom, uLight, uTime };
    return { item, u, x: 0, y: 0, loaded: false, lean: [0, 0], order: i } as { item: SceneItem; u: typeof u; loaded: boolean; lean: number[]; mesh?: Mesh; mirror?: Mesh };
  });
  screens.forEach((s) => { s.mirror = add(sheet, program(glsl.vert(1), glsl.screenFrag, { ...s.u, uMirror: { value: 1 } }, false)); });
  screens.forEach((s) => { s.mesh = add(sheet, program(glsl.vert(1), glsl.screenFrag, { ...s.u, uMirror: { value: 0 } }, true)); });

  const count = 170, seed = new Float32Array(count * 3).map(() => Math.random());
  const uCam = { value: [0, 0, 0] as V3 }, uDpr = { value: renderer.dpr };
  const dust = new Mesh(gl, { mode: gl.POINTS, frustumCulled: false, geometry: new Geometry(gl, { position: { size: 3, data: seed } }), program: program(glsl.dustVert, glsl.dustFrag, { uTime, uCam, uLight, uDpr, uGlow }, false) });
  dust.setParent(world);

  const words = hero.querySelector<HTMLElement>('.hero__text')!, person = hero.querySelector<HTMLElement>('.hero__portrait')!;
  const panels = steps.map((s) => s.querySelector<HTMLElement>('.step__panel')!), shown: string[] = [];
  let heroOn = true, born = 0;

  let alive = true;
  /** Unpacks the picture away from the main thread, so handing it to the graphics chip never holds up a frame. */
  const load = async (src: string) => {
    const picture = new Image();
    picture.src = src;
    await picture.decode();
    const image = await createImageBitmap(picture, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    return new Texture(gl, { image: image as unknown as HTMLImageElement, width: image.width, height: image.height, flipY: false, generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR, anisotropy: 8 });
  };
  const rest = (ms: number) => new Promise((r) => setTimeout(r, ms));
  void (async () => {
    // Small pictures first, all together; then the sharp ones, one at a time, before anyone reaches them.
    await Promise.all(screens.map(async (s) => { try { const t = await load(s.item.small); if (alive) { s.u.tMap.value = t; s.loaded = true; } } catch { s.loaded = true; } }));
    born = performance.now();
    await rest(1900);
    for (const s of screens) {
      if (!alive) return;
      try { const t = await load(s.item.src); if (alive) s.u.tMap.value = t; } catch { /* the small one stays */ }
      await rest(180);
    }
  })();

  let width = 1, height = 1, tall = false, halfW = 3, shift = 0, dist = 5, gap = 6, first = 0, stride = 1, end = 1;
  const resize = () => {
    width = canvas.parentElement!.clientWidth; height = canvas.parentElement!.clientHeight;
    renderer.setSize(width, height);
    canvas.style.width = canvas.style.height = '';
    const a = width / height, k = 2 * Math.tan((38 * Math.PI) / 360);
    tall = a < 0.95;
    uAspect.value = a;
    dist = Math.max(W / ((tall ? 0.94 : 0.5) * k * a), H / (0.62 * k));
    halfW = (dist * k * a) / 2;
    gap = dist + 1.4;
    // Keep the wall clear of the headline, however wide the window is.
    const line = document.createRange();
    line.selectNodeContents(hero.querySelector('h1')!);
    const textEnd = (line.getBoundingClientRect().right / width) * 2 - 1;
    shift = tall ? 0 : Math.max(0, textEnd * 4.5 * k * a + 0.25 - (0.68 * a / 1.6 - 0.82));
    const top = root.getBoundingClientRect().top + scrollY;
    const mid = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY + el.offsetHeight / 2;
    first = mid(steps[0]); stride = (mid(steps[steps.length - 1]) - first) / (steps.length - 1) || 1;
    end = top + root.offsetHeight;
    camera.perspective({ fov: 38, aspect: a });
    // Phones: lift the picture so the words sit underneath it.
    if (tall) camera.projectionMatrix[9] = -0.2;
  };
  resize();
  void document.fonts.ready.then(() => { if (alive) resize(); });
  const ro = new ResizeObserver(resize);
  ro.observe(root); ro.observe(canvas.parentElement!);

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; } };
  addEventListener('pointermove', move, { passive: true });

  const frames: number[] = [];
  let raf = 0, last = 0, g = NaN, crawl = 0, active = -2, room = '';
  const place = (m: Transform, p: V3, r: V3, s: number, flip: number) => {
    m.position.set(p[0], p[1] * flip, p[2]);
    m.rotation.set(r[0] * flip, r[1], r[2] * flip);
    m.scale.set(s, s * flip, s);
  };

  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    // Slow machine: draw fewer pixels rather than fewer frames.
    if (last) frames.push(now - last);
    if (frames.length === 40) {
      frames.sort((a, b) => a - b);
      if (frames[20] > 21 && renderer.dpr > 0.75) { renderer.dpr = Math.max(0.75, renderer.dpr - 0.25); uDpr.value = renderer.dpr; resize(); }
      frames.length = 0;
    }
    // Still crawling at the top of the page: hand over to the still version before the visitor scrolls.
    crawl = last && now - last > 70 ? crawl + 1 : Math.max(0, crawl - 1);
    if (crawl > 45 && scrollY < innerHeight * 0.3 && !forced()) { cancelAnimationFrame(raf); parts.onSlow(); return; }
    last = now;
    uTime.value += dt;
    const ease = 1 - Math.exp(-dt * 9);
    const target = (scrollY + innerHeight / 2 - first) / stride;
    g = Number.isNaN(g) || Math.abs(target - g) > 3 ? target : g + (target - g) * ease;
    mouse.sx += (mouse.x - mouse.sx) * ease * 0.6; mouse.sy += (mouse.y - mouse.sy) * ease * 0.6;

    const start = (innerHeight / 2 - first) / stride; // g at the very top of the page
    const q = clamp((g - start) / -start);            // 0 at the top, 1 at the first project
    const leave = smooth(n - 0.62, n - 0.02, g);
    const light = Math.max(1 - smooth(0.12, 0.62, q), leave);
    const walk = clamp(g, 0, n - 1);
    const pace = walk - (Math.sin(walk * Math.PI * 2) / (Math.PI * 2)) * 0.88; // rests at each project
    const camZ = -pace * gap;
    uLight.value = light;

    const near = clamp(Math.round(walk), 0, n - 1);
    const hue = mix3(tint[Math.floor(pace)], tint[Math.min(n - 1, Math.floor(pace) + 1)], pace % 1);
    uRoom.value = mix3([0, 1, 2].map((k) => night[k] * 0.45 + hue[k] * 0.13) as V3, day, light);
    uGlow.value = hue;

    camera.position.set(mouse.sx * 0.22, 1.22 - mouse.sy * 0.08, camZ);
    camera.rotation.set(-mouse.sy * 0.018, -mouse.sx * 0.045, 0);
    uCam.value = [camera.position.x, camera.position.y, camera.position.z];
    floor.position.set(0, 0, camZ);

    const side = (i: number) => (tall ? 1 : i % 2 ? -1 : 1) * (tall && i % 2 ? -1 : 1);
    const wall = tall ? wallTall : g > n / 2 ? wallEnd : wallWide, wallZ = tall ? 13 : 9;
    screens.forEach((s, i) => {
      // Arrival: each website glides in from the back of the room and settles.
      const since = born ? (now - born) / 1000 - i * 0.09 : 0, come = since <= 0 ? 0 : 1 - (1 - clamp(since / 1.7)) ** 4;
      s.u.uBoot.value = 1;
      const rel = pace - i, away = Math.abs(rel), dir = side(i);
      const across = (tall ? 0 : halfW * 0.425) + away * (rel > 0 ? (tall ? 3.2 : 1.35) : (tall ? 1.5 : 0.4));
      const gp: V3 = [dir * across, 1.2, -i * gap - dist];
      const hold = s.lean;
      const over = i === near ? 1 : 0;
      hold[0] += (mouse.x * 0.1 * over - hold[0]) * ease; hold[1] += (mouse.y * 0.06 * over - hold[1]) * ease;
      const gr: V3 = [hold[1], dir * (tall ? 0 : -0.2) + hold[0], 0];

      const slot = wall[i % wall.length], bob = Math.sin(uTime.value * 0.5 + i * 1.7) * 0.035;
      const wp: V3 = [slot[0] * (tall ? 1 : uAspect.value / 1.6) + shift * (1 - leave) + (1 - come) * 1.2, slot[1] + bob - (1 - come) * 0.5, camZ - wallZ - (1 - come) * 9 + Math.abs(slot[0] - 2) * (tall ? 0 : 0.22)];
      const wr: V3 = [0, tall ? 0 : -0.05 * (slot[0] - 1.5), 0];
      const go = smooth(0.1 + i * 0.03, 0.72 + i * 0.035, q) * (1 - smooth(n - 0.8 + (n - 1 - i) * 0.02, n - 0.12, g));

      const p = mix3(wp, gp, go), r = mix3(wr, gr, go), size = mix(slot[2], 1, go);
      if (leave > 0) p[1] += Math.sin(leave * Math.PI) * 0.4;
      place(s.mesh!, p, r, size, 1); place(s.mirror!, p, r, size, -1);
      const on = mix(1, mix(0.05, 1, smooth(0.66, 0.12, away)), go);
      s.u.uOn.value = on;
      s.u.uShine.value = tall ? 0.25 : 1;
      s.u.uFade.value = clamp(come * 1.6) * mix(tall && g < 1 ? smooth(0.1, 0.45, q) : 1, mix(0.1, 1, smooth(0.98, 0.6, away)), go);
      s.u.uBend.value = mix(0.035, 0.02 + smooth(0.1, 0.5, away) * 0.09, go);
      const seen = p[2] < camZ + 0.5;
      s.mesh!.visible = seen; s.mirror!.visible = seen;
      uPos.value[i] = p;
      const c = on * s.u.uBoot.value * (1 - light) * 0.9;
      uCol.value[i] = [tint[i][0] * c, tint[i][1] * c, tint[i][2] * c];
    });

    // Words fade with their picture; an invisible link follows the lit screen.
    panels.forEach((el, i) => {
      const o = (i === n ? smooth(0.55, 0.2, n - g) : smooth(0.5, 0.2, Math.abs(g - i))).toFixed(3);
      if (shown[i] !== o) { shown[i] = o; el.style.opacity = o; el.style.visibility = o === '0.000' ? 'hidden' : ''; }
    });
    if (q < 0.55 || heroOn) {
      heroOn = q < 0.55;
      hero.style.visibility = heroOn ? '' : 'hidden';
      words.style.opacity = String(clamp(1 - q * 3.6));
      words.style.transform = `translate3d(0,${(-q * 150).toFixed(1)}px,0)`;
      person.style.opacity = String(clamp(1.9 - q * 4));
      person.style.transform = `translate3d(${(mouse.sx * -14 + q * 90).toFixed(1)}px,${(q * q * height * 0.9).toFixed(1)}px,0) scale(${(1 + q * 0.12).toFixed(4)})`;
    }

    camera.updateMatrixWorld();
    world.updateMatrixWorld();
    const lit = q > 0.9 && g < n - 0.5 && Math.abs(g - near) < 0.32 ? near : -1;
    if (lit !== active) { active = lit; parts.onActive(lit); }
    const box = [1e9, 1e9, -1e9, -1e9], mesh = screens[near].mesh!;
    for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const v = corner(mesh.worldMatrix, camera.projectionViewMatrix, (cx * W) / 2, (cy * H) / 2);
      const x = (v[0] * 0.5 + 0.5) * width, y = (0.5 - v[1] * 0.5) * height;
      box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
    }
    if (lit >= 0) hit.style.cssText = `translate:${box[0]}px ${box[1]}px;width:${box[2] - box[0]}px;height:${box[3] - box[1]}px`;
    uGlowAt.value = [(box[0] + box[2]) / width - 1, 1 - (box[1] + box[3]) / height];

    const next = scrollY > end - 60 ? '' : light < 0.5 ? 'dark' : 'light';
    if (next !== room) { room = next; if (room) document.documentElement.dataset.room = room; else delete document.documentElement.dataset.room; }
    renderer.render({ scene: world, camera, sort: false, frustumCull: false });
  };

  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf); last = 0;
    if (e.isIntersecting) raf = requestAnimationFrame(draw);
    else { delete document.documentElement.dataset.room; room = ''; }
  });
  io.observe(canvas);

  return () => {
    alive = false;
    cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
    removeEventListener('pointermove', move);
    delete document.documentElement.dataset.room;
    // Wait for the page transition to finish with the picture before letting the graphics memory go.
    setTimeout(() => gl.getExtension('WEBGL_lose_context')?.loseContext(), 1200);
  };
}

/** Where a corner of a screen lands in the window, from -1 to 1. */
function corner(m: ArrayLike<number>, vp: ArrayLike<number>, x: number, y: number) {
  const w = [0, 1, 2].map((r) => m[r] * x + m[4 + r] * y + m[12 + r]);
  const c = [0, 1, 3].map((r) => vp[r] * w[0] + vp[4 + r] * w[1] + vp[8 + r] * w[2] + vp[12 + r]);
  return [c[0] / c[2], c[1] / c[2]];
}
