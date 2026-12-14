export function createTracker() {
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpAngle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

  const isHandValid = (h) => Array.isArray(h) && h.length >= 21 && h[0] && h[8] && h[9];

  const getOpenness = (h) => {
    const palm = dist(h[0], h[9]) || 1e-4;
    const tips = (dist(h[0], h[8]) + dist(h[0], h[12]) + dist(h[0], h[16]) + dist(h[0], h[20])) * 0.25;
    return tips / palm;
  };

  const isPointing = (h) => {
    const idxOpen = dist(h[0], h[8]) > dist(h[0], h[6]) * 1.15;
    const midCurl = dist(h[0], h[12]) < dist(h[0], h[10]) * 1.05;
    const ringCurl = dist(h[0], h[16]) < dist(h[0], h[14]) * 1.05;
    const pinkyCurl = dist(h[0], h[20]) < dist(h[0], h[18]) * 1.05;
    return idxOpen && midCurl && ringCurl && pinkyCurl;
  };

  const isHeart = (a, b) => {
    const thumbDist = dist(a[4], b[4]);
    const indexDist = dist(a[8], b[8]);
    const wristDist = dist(a[0], b[0]);
    const indexAboveThumb = (a[8].y + b[8].y) * 0.5 < (a[4].y + b[4].y) * 0.5 - 0.02;
    return thumbDist < 0.14 && indexDist < 0.14 && wristDist > 0.12 && indexAboveThumb;
  };

  // 平滑与防抖状态
  let sx = null, sy = null, sAngle = null, sScale = null;
  let fistTime = -Infinity, lastBurst = -Infinity;
  let heartFrames = 0, pointFrames = 0;

  const SMOOTH = 0.35;
  const DEBOUNCE_FRAMES = 3;
  const BURST_WINDOW_MS = 450;
  const BURST_COOLDOWN_MS = 800;

  return function track(hands, now = Date.now()) {
    const valid = Array.isArray(hands) ? hands.filter(isHandValid) : [];
    if (valid.length === 0) {
      sx = sy = sAngle = sScale = null;
      heartFrames = pointFrames = 0;
      return null;
    }

    const h0 = valid[0];
    const h1 = valid[1] || null;

    // 水平镜像后的归一化食指坐标
    const rx = clamp(1 - h0[8].x, 0, 1);
    const ry = clamp(h0[8].y, 0, 1);
    sx = sx === null ? rx : lerp(sx, rx, SMOOTH);
    sy = sy === null ? ry : lerp(sy, ry, SMOOTH);

    // 单手手腕旋转弧度（镜像坐标系）
    let angle = null;
    if (!h1) {
      const rawAngle = Math.atan2(h0[9].y - h0[0].y, h0[0].x - h0[9].x);
      sAngle = sAngle === null ? rawAngle : lerpAngle(sAngle, rawAngle, SMOOTH);
      angle = sAngle;
    } else {
      sAngle = null;
    }

    // 双手距离缩放 0.1 ~ 1.8，非双手返回 null
    let scale = null;
    if (h1) {
      const d = dist(h0[9], h1[9]);
      const rawScale = clamp(0.1 + ((d - 0.08) / 0.65) * 1.7, 0.1, 1.8);
      sScale = sScale === null ? rawScale : lerp(sScale, rawScale, SMOOTH);
      scale = sScale;
    } else {
      sScale = null;
    }

    // 握拳快速展开单次触发（含冷却）
    let burst = false;
    const open = getOpenness(h0);
    if (open < 1.05) {
      fistTime = now;
    } else if (open > 1.65 && now - fistTime <= BURST_WINDOW_MS && now - lastBurst >= BURST_COOLDOWN_MS) {
      burst = true;
      lastBurst = now;
      fistTime = -Infinity;
    }

    // 双手比心防抖
    const rawHeart = Boolean(h1 && isHeart(h0, h1));
    heartFrames = rawHeart ? Math.min(heartFrames + 1, DEBOUNCE_FRAMES) : Math.max(heartFrames - 1, 0);
    const heart = heartFrames >= DEBOUNCE_FRAMES;

    // 单手食指伸出防抖
    const rawPoint = Boolean(!h1 && isPointing(h0));
    pointFrames = rawPoint ? Math.min(pointFrames + 1, DEBOUNCE_FRAMES) : Math.max(pointFrames - 1, 0);
    const point = pointFrames >= DEBOUNCE_FRAMES;

    return { x: sx, y: sy, angle, scale, burst, heart, point };
  };
}
