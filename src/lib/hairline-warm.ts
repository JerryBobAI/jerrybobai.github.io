/**
 * hairline 彩蛋：指针所在区域的地线稿变暖。
 *
 * hairline 无颜色配置，且引擎每帧重画 path d（不走 transform），升幅信号拿不到；
 * 这里改为按指针的 SVG 用户坐标对各柱组中心做距离衰减（平滑衰减半径 120），
 * 灰→琥珀插值写进柱内 path 的内联 stroke——内联优先于引擎的类规则；
 * 移开时全部清空回引擎原色。global.css 给 .hl-host 内的 path 加 stroke 过渡。
 *
 * 只用于 terrain 这类静态描边图；hub / relay / phosphor 的描边由引擎动态改写，不要用。
 */
const GRAY: [number, number, number] = [164, 164, 172]; // 引擎灰 #a4a4ac
const AMBER: [number, number, number] = [180, 83, 9]; // amber-700 #b45309
const RADIUS = 120; // 衰减半径（SVG 用户单位）

export function warmByPointer(el: HTMLElement) {
  const svg = el.querySelector('svg');
  if (!svg) return;
  const pillars = [...svg.querySelectorAll('g')].filter((g) => g.querySelector('path'));
  if (!pillars.length) return;

  let raf = 0;
  let px = -1;
  let py = -1;

  const paint = () => {
    raf = 0;
    let inv: DOMMatrix | null = null;
    if (px >= 0) {
      const ctm = svg.getScreenCTM();
      if (ctm) inv = ctm.inverse();
    }
    const pt = inv ? new DOMPoint(px, py).matrixTransform(inv) : null;
    for (const g of pillars) {
      let val = '';
      if (pt) {
        const bb = g.getBBox();
        const d = Math.hypot(bb.x + bb.width / 2 - pt.x, bb.y + bb.height / 2 - pt.y);
        const t = Math.max(0, 1 - d / RADIUS);
        const k = t * t * (3 - 2 * t); // smoothstep，边缘不生硬
        if (k >= 0.02) {
          val = `rgb(${GRAY.map((c, j) => Math.round(c + (AMBER[j] - c) * k)).join(',')})`;
        }
      }
      for (const p of g.querySelectorAll<SVGElement>('path')) {
        if (p.style.stroke !== val) p.style.stroke = val;
      }
    }
  };

  el.addEventListener('pointermove', (e) => {
    px = e.clientX;
    py = e.clientY;
    if (!raf) raf = requestAnimationFrame(paint);
  });
  el.addEventListener('pointerleave', () => {
    px = -1;
    if (!raf) raf = requestAnimationFrame(paint);
  });
  window.addEventListener('pagehide', () => cancelAnimationFrame(raf), { once: true });
}
