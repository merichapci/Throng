import { WIDTH, insideClearing, BRIDGE_EAST, BRIDGE_WEST, bridgeBuilt } from "./clearing.js?v=194";
// Isometric renderer: checkered-green diamond clearing, royal-blue
// zigzag river down the left, grey-blue rocks, round pixel trees.
import { COLS, ROWS, BORDER_TREES, BORDER_ROCKS, riverCenter, isRiver, hash, clamp } from "./world.js?v=194";
import { SPRITE_W, SPRITE_H, drawThrongletSprite } from "./sprite.js?v=194";
import { seasonForDate } from "./ecosystem.js?v=194";
const seasonOf = (w) => w?.ecosystem?.season || w?.environment?.season || seasonForDate().name;

export function computeFraming(wpx,hpx,cols=COLS,rows=ROWS){
  const sum=cols+rows,portrait=hpx>wpx;
  const ratio=Math.max(.5,Math.min(.85,(hpx/wpx)*.42));
  const tw=Math.min((hpx*.9*2)/(sum*ratio),wpx/WIDTH);
  const th=tw*ratio;
  // Keep the tile aspect ratio and fit the extended clearing.
  const oy=hpx/2-(sum*th)/4+(portrait?0:hpx*.01);
  return {w:wpx,h:hpx,tw,th,ox:wpx/2,oy,topTip:oy-th/2,bottomTip:oy+(sum*th)/2};
}
export function project(v, x, y) {
  return { sx: v.ox + (x - y) * (v.tw / 2), sy: v.oy + (x + y) * (v.th / 2) };
}
export function unproject(v, sx, sy) {
  const a = (sx - v.ox) / (v.tw / 2);
  const b = (sy - v.oy) / (v.th / 2);
  return { x: (a + b) / 2, y: (b - a) / 2 };
}

function drawTree(ctx, sx, sy, s, seed, dark, season = "summer") {
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath();
  ctx.ellipse(sx, sy + 1.5 * s, 13 * s, 4 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#6b4a2b";
  ctx.fillRect(sx - 2.2 * s, sy - 12 * s, 4.4 * s, 12 * s);
  ctx.fillStyle = "#54381f";
  ctx.fillRect(sx + 0.6 * s, sy - 12 * s, 1.6 * s, 12 * s);
  const blobs = [[0, -26, 15], [-11, -19, 11], [11, -19, 11],
    [-6, -31, 10], [7, -32, 10], [0, -17, 12]];
  const greens = season === "autumn"
    ? (dark ? ["#8a4b24", "#a85a28", "#c47a2e"] : ["#c46a2a", "#d98a35", "#b8542e"])
    : season === "winter"
      ? (dark ? ["#274d3d", "#2f5c48", "#3a6b54"] : ["#356854", "#427a60", "#528a6c"])
      : season === "spring"
        ? (dark ? ["#256b41", "#2f8a4e", "#3fae5f"] : ["#3a9a4c", "#55c46a", "#7ed98a"])
        : dark ? ["#1d5c38", "#256b41", "#2c7a49"]
        : ["#2e7d3f", "#3a9a4c", "#4cb85c"];
  for (let i = 0; i < blobs.length; i++) {
    const b = blobs[i];
    ctx.fillStyle = greens[(i + seed) % greens.length];
    ctx.beginPath();
    ctx.arc(sx + b[0] * s, sy + b[1] * s, b[2] * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = season === "winter" ? "rgba(240,248,255,0.85)"
    : season === "autumn" ? "#e8a84e" : season === "spring" ? "#ffd7e8"
    : dark ? "#3f9e5f" : "#74d97e";
  for (let i = 0; i < 9; i++) {
    const hx = sx + (hash(seed * 31 + i) - 0.5) * 30 * s;
    const hy = sy - (16 + hash(seed * 57 + i) * 20) * s;
    ctx.fillRect(hx, hy, 2.6 * s, 2.6 * s);
  }
}

function drawRock(ctx, sx, sy, s, seed) {
  const rocks = [[0, 0, 11], [-9, 2, 7.5], [9, 2.5, 8], [-4, -5, 6.5], [5, -4, 6]];
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.beginPath();
  ctx.ellipse(sx, sy + 3 * s, 15 * s, 4.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < rocks.length; i++) {
    const r = rocks[i];
    const cx = sx + r[0] * s, cy = sy + r[1] * s, rad = r[2] * s;
    const shade = hash(seed * 13 + i);
    ctx.fillStyle = shade > 0.6 ? "#8fa3b5" : shade > 0.3 ? "#74879a" : "#5f7387";
    ctx.beginPath();
    for (let p = 0; p < 7; p++) {
      const ang = (p / 7) * Math.PI * 2;
      const rr = rad * (0.78 + hash(seed * 91 + i * 7 + p) * 0.34);
      const px = cx + Math.cos(ang) * rr;
      const py = cy + Math.sin(ang) * rr * 0.78 - rad * 0.25;
      if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath();
    ctx.ellipse(cx - rad * 0.25, cy - rad * 0.55, rad * 0.38, rad * 0.2, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}


// Wrap text to a pixel width, breaking over-long words. Exported for tests.
export function wrapBubbleText(measure, text, maxTextWidth) {
  const lines = [];
  for (const paragraph of String(text ?? "").split(/\n+/)) {
    let line = "";
    for (let word of paragraph.split(/\s+/).filter(Boolean)) {
      while (measure(word) > maxTextWidth && word.length > 1) {
        let cut = word.length - 1;
        while (cut > 1 && measure(word.slice(0, cut)) > maxTextWidth) cut--;
        if (line) { lines.push(line); line = ""; }
        lines.push(word.slice(0, cut));
        word = word.slice(cut);
      }
      const candidate = line ? line + " " + word : word;
      if (line && measure(candidate) > maxTextWidth) { lines.push(line); line = word; }
      else line = candidate;
    }
    if (line) lines.push(line);
  }
  return lines.length ? lines : [""];
}

/**
 * Unconditional safe area for every speech/thought bubble.
 *
 * The v85 fix only applied insets when it guessed the bubble overlapped
 * the toolbar, assuming a 40px-tall bubble. A tall reply lower on the
 * screen (Tommy at ~64% height, bubble spanning ~42–60%) therefore got
 * NO inset and its left words hid under the toolbar. Guessing from the
 * bubble's bottom edge is the bug; the safe area now always applies.
 *
 * Left 84px clears the T badge + tools column (x 12–68) with margin.
 * Right 84px clears the population badge (x W-68–W-12) and the round
 * talk button (x W-78–W-18). Bottom 96px keeps bubbles above the
 * wrapped bottom button bar. Exported for geometry tests.
 */
// v92: a reply bubble may never become a giant screen-covering panel.
// It is capped to a fraction of the viewport height; longer replies
// page through in chunks (see drawReplyBubble) instead of growing.
export const REPLY_BUBBLE_MAX_HEIGHT_FRACTION = 0.36;
export function replyBubbleFontSize(canvasW) {
  return Math.max(14, Math.min(16, canvasW / 26));
}
export function visibleCanvasHeight(canvasH) {
  return Math.max(200, canvasH);
}
export function replyBubbleMaxLines(canvasH, fontSize) {
  const lineHeight = fontSize * 1.45;
  const maxHeight = Math.floor(visibleCanvasHeight(canvasH) * REPLY_BUBBLE_MAX_HEIGHT_FRACTION);
  return Math.max(2, Math.floor((maxHeight - 44) / lineHeight));
}
function roundRectPath(ctx, x, y, w, h, r) {
  // Older Safari has no ctx.roundRect: fall back to a plain path.
  if (typeof ctx.roundRect === "function") { ctx.roundRect(x, y, w, h, r); return; }
  const rad = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y); ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad); ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h); ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad); ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}
export function bubbleSafeArea(canvasW, canvasH = 640) {
  const w = Number.isFinite(canvasW) && canvasW > 0 ? canvasW : 360;
  // Below 320px the fixed 84px insets would leave almost no bubble:
  // scale them with the canvas so words stay readable on tiny screens.
  const inset = w < 320 ? Math.max(12, Math.floor(84 * w / 320)) : 84;
  // Real device safe-area insets (notch / home indicator), measured by
  // main.js; landscape notch insets widen the side margins too.
  const device = (typeof window !== "undefined" && window.__throngSafeInsets) || {};
  const left = inset + (Number(device.left) || 0);
  const right = inset + (Number(device.right) || 0);
  const top = 56 + (Number(device.top) || 0); // below the pill row
  // Reserve the bottom bar's measured height, not a fixed guess.
  const measured = typeof window !== "undefined"
    ? Number(window.__throngBottomClearance) || 0 : 0;
  const bottom = Math.max(96 + (Number(device.bottom) || 0), measured + 8);
  return {
    left, right, top, bottom,
    maxWidth: Math.max(72, Math.min(340, w - left - right)),
    maxHeight: Math.max(60, Math.min(canvasH - top - bottom,
      Math.floor(visibleCanvasHeight(canvasH) * REPLY_BUBBLE_MAX_HEIGHT_FRACTION))),
  };
}
export function replyBubbleSafeInsets(canvasW) {
  const { left, right, maxWidth } = bubbleSafeArea(canvasW);
  return { left, right, maxWidth };
}
export function replyBubbleGeometry(canvasW, canvasH, sx, topY, bw, bh, belowY = null) {
  const safe = bubbleSafeArea(canvasW, canvasH);
  const w = Math.min(bw, safe.maxWidth);
  const h = Math.min(bh, safe.maxHeight);
  const bx = clamp(sx, safe.left + w / 2,
    Math.max(safe.left + w / 2, canvasW - safe.right - w / 2));
  // Desired: bubble bottom sits at topY (above his head). Clamped so the
  // whole rect stays inside the safe area, above the bottom buttons.
  const by = clamp(topY - h / 2, safe.top + h / 2,
    Math.max(safe.top + h / 2, canvasH - safe.bottom - h / 2));
  // If clamping pushed the bubble down over Tommy himself (he is near
  // the top of the screen), slide it sideways inside the safe area so
  // he stays visible beside it whenever there is room.
  let cx = bx, cy = by;
  if (by + h / 2 > topY + 6 && sx > cx - w / 2 && sx < cx + w / 2) {
    // Prefer dropping the bubble below his feet (he is near the top);
    // a full-width bubble cannot slide sideways clear of him.
    if (belowY != null && belowY + h <= canvasH - safe.bottom) {
      cy = belowY + h / 2;
    } else {
    const leftCx = safe.left + w / 2, rightCx = canvasW - safe.right - w / 2;
    const candidates = [sx - w / 2 - 14, sx + w / 2 + 14]
      .map(v => clamp(v, leftCx, Math.max(leftCx, rightCx)))
      .filter(v => sx <= v - w / 2 + 2 || sx >= v + w / 2 - 2);
    if (candidates.length) {
      candidates.sort((a, b) => Math.abs(a - bx) - Math.abs(b - bx));
      cx = candidates[0];
    }
    }
  }
  const tailX = clamp(sx, cx - w / 2 + 18, cx + w / 2 - 18);
  return { bx: cx, by: cy, x: cx - w / 2, y: cy - h / 2, w, h, tailX, ...safe };
}

// Tommy's reply bubble: big, readable, above him, clamped on-screen.
// Long replies page automatically over the bubble's display duration.
function drawReplyBubble(ctx, sx, sy, spriteH, bob, c, time) {
  const canvasW = ctx.canvas.clientWidth || 360;
  const canvasH = ctx.canvas.clientHeight || 640;
  const thinking = c.replyBubbleKind === "thinking";
  const fontSize = replyBubbleFontSize(canvasW);
  ctx.font = `600 ${fontSize}px ui-monospace, monospace`;
  const text = thinking
    ? c.replyBubble + ".".repeat(1 + Math.floor(time * 2) % 3)
    : c.replyBubble;
  const topY0 = sy - bob - spriteH - 14;
  const safe = bubbleSafeArea(canvasW, canvasH);
  const maxWidth = safe.maxWidth;
  const lines = wrapBubbleText(t => ctx.measureText(t).width, text, maxWidth - 28);
  const lineHeight = fontSize * 1.45;
  const maxLines = replyBubbleMaxLines(canvasH, fontSize);
  const pages = Math.max(1, Math.ceil(lines.length / maxLines));
  const duration = c.replyBubbleDuration || 0;
  const elapsed = thinking ? 0 : Math.max(0, duration - (c.replyBubbleTimer || 0));
  const page = thinking ? 0
    : Math.min(pages - 1, Math.floor(elapsed / Math.max(1, duration / pages)));
  const shown = lines.slice(page * maxLines, (page + 1) * maxLines);
  const footer = thinking ? ""
    : pages > 1
      ? `${page + 1}/${pages}${c.replyBubbleKind === "fallback" ? " · local reply" : ""} · tap to dismiss`
      : c.replyBubbleKind === "fallback" ? "(local reply) · tap to dismiss"
      : "tap to dismiss";
  const footerH = footer ? fontSize * 1.25 : 0;
  const wantedW = Math.min(maxWidth,
    Math.max(90, ...shown.map(part => ctx.measureText(part).width + 28),
      footer ? ctx.measureText(footer).width + 28 : 0));
  const wantedH = shown.length * lineHeight + footerH + 20;
  const topY = topY0; // bubble bottom sits above his head
  const geo = replyBubbleGeometry(canvasW, canvasH, sx, topY, wantedW, wantedH, sy + 16);
  const bx = geo.bx, by = geo.by, bw = geo.w, bh = geo.h;
  c._replyBubbleRect = { x: geo.x, y: geo.y, w: bw, h: bh };
  ctx.fillStyle = "rgba(255,255,252,0.98)";
  ctx.strokeStyle = "rgba(40,60,48,0.75)"; ctx.lineWidth = 1.5;
  ctx.beginPath(); roundRectPath(ctx, bx - bw / 2, by - bh / 2, bw, bh, 12); ctx.fill(); ctx.stroke();
  // Tail pointing down toward Tommy.
  const tailX = geo.tailX;
  const bubbleBelow = by - bh / 2 > topY; // placed under him (near screen top)
  const tailBaseY = bubbleBelow ? by - bh / 2 + 1 : by + bh / 2 - 1;
  const tailTipY = bubbleBelow ? Math.max(4, by - bh / 2 - 12)
    : Math.min(canvasH - 4, by + bh / 2 + 12);
  ctx.beginPath();
  ctx.moveTo(tailX - 8, tailBaseY);
  ctx.lineTo(tailX + 8, tailBaseY);
  ctx.lineTo(clamp(sx, tailX - 14, tailX + 14), tailTipY);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#33402f";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const textTop = by - bh / 2 + 10 + lineHeight / 2;
  shown.forEach((part, i) => ctx.fillText(part, bx, textTop + i * lineHeight, bw - 20));
  if (footer) {
    ctx.font = `600 ${Math.max(10, fontSize - 3)}px ui-monospace, monospace`;
    ctx.fillStyle = "#8a7f63";
    ctx.fillText(footer, bx, by + bh / 2 - 10 - footerH / 2 + 4, bw - 20);
  }
}

function drawThoughtBubble(ctx, sx, sy, spriteH, bob, px, c) {
  const text = String(c.bubble ?? "");
  const canvasW = ctx.canvas.clientWidth || 360;
  const canvasH = ctx.canvas.clientHeight || 640;
  const safe = bubbleSafeArea(canvasW, canvasH);
  const maxWidth = Math.max(72, Math.min(220, safe.maxWidth));
  // Never silently truncate a thought: wrap (breaking long words),
  // widen, and shrink the font until every line fits the safe height.
  const maxBubbleH = Math.max(48, Math.min(canvasH - safe.top - safe.bottom, visibleCanvasHeight(canvasH) * 0.22));
  let fontSize = Math.max(9, 6.2 * px);
  let lines = [], lineHeight = Math.max(11, 7.2 * px);
  for (;;) {
    ctx.font = `bold ${fontSize}px ui-monospace, monospace`;
    lines = wrapBubbleText(t => ctx.measureText(t).width, text, maxWidth - 16);
    lineHeight = Math.max(9, fontSize * 1.25);
    if (lines.length * lineHeight + 8 <= maxBubbleH || fontSize <= 7) break;
    fontSize = Math.max(7, fontSize - 1);
  }
  // Fuller thoughts show in full whenever they fit the existing bubble
  // height cap (the font already shrank to try); only a thought too long
  // even at the smallest font is ellipsised, at the last line that fits
  // rather than at an arbitrary four lines.
  const maxLines = Math.max(4, Math.floor((maxBubbleH - 8) / lineHeight));
  if (lines.length > maxLines)
    lines = [...lines.slice(0, maxLines - 1), lines[maxLines - 1].slice(0, 24) + "…"];
  const bw = Math.min(maxWidth, Math.max(28, ...lines.map(part => ctx.measureText(part).width + 16)));
  const bh = Math.max(16, lines.length * lineHeight + 8);
  const bx = clamp(sx, safe.left + bw / 2,
    Math.max(safe.left + bw / 2, ctx.canvas.clientWidth - safe.right - bw / 2));
  const by = clamp(sy - bob - spriteH - bh * 0.7, safe.top + bh / 2,
    Math.max(safe.top + bh / 2, ctx.canvas.clientHeight - safe.bottom - bh / 2));
  ctx.fillStyle = c.thought ? "rgba(240,246,255,0.96)" : "rgba(255,255,252,0.96)";
  ctx.strokeStyle = "rgba(40,60,48,0.65)"; ctx.lineWidth = 1;
  ctx.beginPath(); roundRectPath(ctx, bx - bw / 2, by - bh / 2, bw, bh, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = text.includes("♥") ? "#ff5d85" : "#4a5a4a";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  lines.forEach((part, i) => ctx.fillText(part, bx, by - (lines.length - 1) * lineHeight / 2 + i * lineHeight, bw - 12));
}

function drawCreature(ctx, sx, sy, s, c, time, selected, caretakerLooking, showBubble = true, bubbleSink = null) {
  const grow = c.age < 90 ? 0.58 + (c.age / 90) * 0.42 : 1;
  const px = Math.max(s * 0.68, 0.92) * grow;
  const moving = !caretakerLooking && c.state !== "idle" && c.state !== "sleep";
  const body = c.embodiment?.body || {};
  const attention = c.embodiment?.attention || {};
  const sleeping = c.state === "sleep"; // awake indoors is not sleeping
  const breathe = Math.sin(body.breathPhase || time * 2) * (sleeping ? 0.55 : 0.22) * px;
  const excitedBounce = (body.butterflies || 0) > 45 && !sleeping
    ? Math.abs(Math.sin(time * 7 + c.id)) * 1.6 * px : 0;
  const tiredDroop = (body.fatigue || 0) > 62 && !sleeping ? 0.8 * px : 0;
  const shiverX = body.shivering ? Math.sin(time * 42 + c.id * 7) * 0.55 * px : 0;
  const bob = (moving ? Math.abs(Math.sin(c.bobPhase)) * 2.2 * px
    : Math.sin(time * 2 + c.id) * 0.35 * px) + breathe + excitedBounce - tiredDroop;
  sx += shiverX;
  const spriteW = SPRITE_W * px, spriteH = SPRITE_H * px;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath();
  ctx.ellipse(sx, sy + 1.5 * px, spriteW * 0.34, 2.4 * px, 0, 0, Math.PI * 2);
  ctx.fill();
  if (selected) {
    ctx.strokeStyle = "#ffe27a"; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.ellipse(sx, sy + 1.5 * px, spriteW * 0.52, 4.4 * px, 0, 0, Math.PI * 2);
    ctx.stroke(); ctx.setLineDash([]);
  }
  const f = c.feelings || {};
  const feeling = f.fear > 55 ? "scared" : f.sadness > 58 ? "sad"
    : f.love > 68 ? "in love" : f.joy > 78 ? "joyful"
    : f.loneliness > 65 ? "lonely" : "content";
  if (caretakerLooking) {
    ctx.save();
    ctx.translate(sx, sy - bob - 1.4 * px);
    ctx.rotate(-0.055);
    drawThrongletSprite(ctx, 0, 0, px, {
      tint: c.tint, flip: c.facing < 0, blink: false,
      moving: false, phase: c.bobPhase, feeling, lookUp: true,
      earPerk: true,
    });
    ctx.restore();
  } else {
    drawThrongletSprite(ctx, sx, sy - bob, px, {
      tint: c.tint, flip: c.facing < 0,
      blink: c.state === "sleep" || c.blinkTimer < 0,
      moving, phase: c.bobPhase, feeling,
      earPerk: (attention.earPerkTimer || 0) > 0 || (attention.startleTimer || 0) > 0,
      earDroop: sleeping || (body.fatigue || 0) > 62 || body.shivering,
    });
  }
  // Floating feeling indicators.
  const indicator = feeling === "in love" ? ["♥", "#ff5d85"]
    : feeling === "sad" ? ["😭", "#7ec8f2"]
    : feeling === "joyful" ? ["✦", "#ffe27a"]
    : feeling === "scared" ? ["!", "#ff8a5c"] : null;
  if (indicator && Math.sin(time * 1.7 + c.id * 2.3) > 0.35 && c.bubbleTimer <= 0 && !(c.replyBubbleTimer > 0)) {
    ctx.fillStyle = indicator[1];
    ctx.font = `bold ${Math.max(9, 7 * px)}px ui-monospace, monospace`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(indicator[0], sx + spriteW * 0.34,
      sy - bob - spriteH - 4 * px + Math.sin(time * 3 + c.id) * 1.5);
  }
  // Bubbles are NEVER drawn here, inside the depth-sorted entity pass:
  // entities sorted after Tommy (carousel, structures, berries) used
  // to paint straight over his words. They are collected and drawn
  // last, topmost, after the whole world (see drawWorld).
  if (c.replyBubbleTimer > 0 && c.replyBubble) {
    if (bubbleSink) bubbleSink.push({ kind: "reply", sx, sy, spriteH, bob, c });
    else drawReplyBubble(ctx, sx, sy, spriteH, bob, c, time);
  } else if (showBubble && c.bubbleTimer > 0 && c.bubble) {
    if (bubbleSink) { bubbleSink.push({ kind: "thought", sx, sy, spriteH, bob, px, c }); return; }
    drawThoughtBubble(ctx, sx, sy, spriteH, bob, px, c);
  }
}

function drawEgg(ctx, sx, sy, s, egg) {
  const wob = Math.sin(egg.wobble) * (egg.hatchIn < 8 ? 0.16 : 0.04);
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath(); ctx.ellipse(sx, sy + s, 5.5 * s, 2 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3f7a34"; ctx.lineWidth = Math.max(1, 1.2 * s);
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(sx + i * 2.6 * s, sy + s);
    ctx.lineTo(sx + i * 3.4 * s, sy - 2.5 * s);
    ctx.stroke();
  }
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(wob);
  ctx.fillStyle = "#f4d364";
  ctx.beginPath(); ctx.ellipse(0, -5.5 * s, 4.6 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(175,73,30,0.65)";
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc((hash(egg.id * 17 + i) - 0.5) * 6 * s,
      -(3 + hash(egg.id * 29 + i) * 6) * s, 1.1 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (egg.hatchIn < 8) {
    ctx.strokeStyle = "#8a6a4a"; ctx.lineWidth = Math.max(1, s);
    ctx.beginPath();
    ctx.moveTo(-3.4 * s, -7 * s); ctx.lineTo(-s, -5.4 * s);
    ctx.lineTo(1.2 * s, -7.4 * s); ctx.lineTo(3.4 * s, -5.8 * s);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHouse(ctx,sx,sy,s,time,occupied,condition=100){
  ctx.save();
  const bob=Math.sin(time*1.2)*0.35*s;
  ctx.fillStyle="rgba(0,0,0,0.22)";ctx.beginPath();ctx.ellipse(sx,sy+2*s,17*s,6*s,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#9a6741";ctx.fillRect(sx-12*s,sy-18*s+bob,24*s,18*s);
  ctx.fillStyle="#c9824d";ctx.beginPath();ctx.moveTo(sx-16*s,sy-17*s+bob);ctx.lineTo(sx,sy-31*s+bob);ctx.lineTo(sx+16*s,sy-17*s+bob);ctx.closePath();ctx.fill();
  ctx.fillStyle="#5a392c";ctx.fillRect(sx-4*s,sy-11*s+bob,8*s,11*s);
  // Warm window glow while Tommy is inside, so his disappearance
  // reads clearly as "he went in" rather than a bug.
  if(occupied){
    const glow=ctx.createRadialGradient(sx,sy-11*s+bob,2*s,sx,sy-11*s+bob,17*s);
    glow.addColorStop(0,"rgba(255,205,110,0.5)");glow.addColorStop(1,"rgba(255,205,110,0)");
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(sx,sy-11*s+bob,17*s,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle=occupied?"#ffd97a":"#c9b489";
  ctx.fillRect(sx-10*s,sy-13*s+bob,4*s,4*s);ctx.fillRect(sx+6*s,sy-13*s+bob,4*s,4*s);
  ctx.fillStyle="#ffe8a8";ctx.font=`bold ${Math.max(8,8*s)}px sans-serif`;ctx.textAlign="center";
  if(condition<72){ctx.strokeStyle="rgba(40,26,18,0.85)";ctx.lineWidth=1.4*s;ctx.beginPath();
    ctx.moveTo(sx-8*s,sy-24*s+bob);ctx.lineTo(sx-4*s,sy-17*s+bob);ctx.lineTo(sx-7*s,sy-10*s+bob);ctx.stroke();
    ctx.fillStyle="#ffd97a";ctx.font=`bold ${Math.max(8,7*s)}px sans-serif`;ctx.fillText("🔧",sx+13*s,sy-24*s+bob);}
  ctx.fillText(occupied?"🏠":"⌂",sx,sy-35*s+bob);ctx.restore();
}
function drawFood(ctx, sx, sy, s, id) {
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.beginPath(); ctx.ellipse(sx, sy + s, 4.5 * s, 1.7 * s, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 3; i++) {
    const px = sx + (hash(id * 7 + i) - 0.5) * 7 * s;
    const py = sy - (2 + hash(id * 11 + i) * 3) * s;
    ctx.fillStyle = i === 0 ? "#e23b4e" : "#c92a3e";
    ctx.beginPath(); ctx.arc(px, py, 2.7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillRect(px - 1.2 * s, py - 1.6 * s, 1.2 * s, 1.2 * s);
  }
  ctx.fillStyle = "#3a9a4c";
  ctx.beginPath();
  ctx.ellipse(sx + 1.5 * s, sy - 6 * s, 2.6 * s, 1.3 * s, -0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawCarousel(ctx,sx,sy,scale,time,spinning=false,condition=100){
 const angle=spinning?time*2.35:0;
 ctx.save();
 ctx.fillStyle="rgba(20,35,25,.3)";ctx.beginPath();ctx.ellipse(sx,sy+5*scale,27*scale,9*scale,0,0,Math.PI*2);ctx.fill();
 // sturdy centre column and raised golden platform
 ctx.fillStyle="#85552f";ctx.fillRect(sx-3*scale,sy-20*scale,6*scale,22*scale);
 ctx.fillStyle="#d79d4e";ctx.beginPath();ctx.ellipse(sx,sy-18*scale,25*scale,8*scale,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#f7d77d";ctx.beginPath();ctx.ellipse(sx,sy-20*scale,24*scale,8*scale,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle="#9d5c35";ctx.lineWidth=2*scale;ctx.beginPath();ctx.ellipse(sx,sy-20*scale,24*scale,8*scale,0,0,Math.PI*2);ctx.stroke();
 for(let n=0;n<6;n++){
  const a=angle+n*Math.PI/3,x=sx+Math.cos(a)*18*scale,y=sy-20*scale+Math.sin(a)*6*scale;
  ctx.strokeStyle="#f6e8b7";ctx.lineWidth=1.7*scale;ctx.beginPath();ctx.moveTo(sx,sy-20*scale);ctx.lineTo(x,y-9*scale);ctx.stroke();
  ctx.fillStyle=["#e65b68","#5b9ed1","#f2c94c","#8bc47b","#b58bd0","#f19b55"][n];
  ctx.fillRect(x-3.8*scale,y-12*scale,7.6*scale,12*scale);
  ctx.fillStyle="#fff1c9";ctx.fillRect(x-1.8*scale,y-10*scale,3.6*scale,2.2*scale);
  ctx.fillStyle="#6e4b35";ctx.fillRect(x-1.2*scale,y-2*scale,2.4*scale,5*scale);
 }
 // striped central canopy
 ctx.fillStyle="#f6e5b4";ctx.beginPath();ctx.moveTo(sx,sy-46*scale);ctx.lineTo(sx-17*scale,sy-29*scale);ctx.lineTo(sx+17*scale,sy-29*scale);ctx.closePath();ctx.fill();
 ctx.fillStyle="#d95761";ctx.beginPath();ctx.moveTo(sx,sy-46*scale);ctx.lineTo(sx-6*scale,sy-29*scale);ctx.lineTo(sx+2*scale,sy-29*scale);ctx.closePath();ctx.fill();
 ctx.fillStyle="#ffe27a";ctx.beginPath();ctx.arc(sx,sy-46*scale,3.5*scale,0,Math.PI*2);ctx.fill();
 if(condition<72){ctx.fillStyle="#ffd97a";ctx.font=`bold ${Math.max(9,8*scale)}px sans-serif`;ctx.textAlign="center";ctx.fillText("🔧",sx+20*scale,sy-38*scale);}
 // tiny lights around the rim twinkle while it is moving
 for(let n=0;n<8;n++){const a=n*Math.PI/4+angle;ctx.fillStyle=spinning?"#fff4a8":"#e9c979";ctx.beginPath();ctx.arc(sx+Math.cos(a)*23*scale,sy-20*scale+Math.sin(a)*7*scale,1.3*scale,0,Math.PI*2);ctx.fill();}
 ctx.restore();
}

export function drawWorld(ctx, v, w, particles, time, selectedId, caretakerLooking = false) {
  // Reduced motion: decorative animation freezes; Tommy still lives.
  if (typeof window !== "undefined" && window.__throngReducedMotion) time = 0;
  const season = seasonOf(w);
  const eco = w.ecosystem || {};
  const grad = ctx.createLinearGradient(0, 0, 0, v.h);
  grad.addColorStop(0, "#17463a");
  grad.addColorStop(0.55, "#1e5540");
  grad.addColorStop(1, "#143d31");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, v.w, v.h);
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = i % 3 === 0 ? "rgba(90,180,110,0.16)" : "rgba(10,40,30,0.25)";
    const sz = 3 + hash(i) * 7;
    ctx.fillRect(hash(i * 3.1) * v.w, hash(i * 7.7) * v.h, sz, sz * 0.7);
  }
  // Grass diamond tiles (checkered muted greens with blotches) + river
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!insideClearing(x+.5,y+.5,.5)) continue;
      const { sx, sy } = project(v, x + 0.5, y + 0.5);
      const blotch = hash(Math.floor(x / 4) * 13 + Math.floor(y / 4) * 7);
      let fill;
      if (isRiver(x + 0.5, y + 0.5)) fill = (x + y) % 2 === 0 ? "#1d46d8" : "#1a3fc4";
      else if (season === "winter") fill = (x + y) % 2 === 0 ? "#7d9a84" : "#74917c";
      else if (season === "autumn") fill = (x + y) % 2 === 0 ? "#6d7f3a" : "#647637";
      else if (season === "spring") fill = (x + y) % 2 === 0 ? "#63a24c" : "#5a9645";
      else if (blotch > 0.78) fill = (x + y) % 2 === 0 ? "#527f3d" : "#4c7838";
      else if (blotch < 0.16) fill = (x + y) % 2 === 0 ? "#67984e" : "#609148";
      else fill = (x + y) % 2 === 0 ? "#5b8c45" : "#548240";
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(sx, sy - v.th / 2 - 0.6);
      ctx.lineTo(sx + v.tw / 2 + 0.6, sy);
      ctx.lineTo(sx, sy + v.th / 2 + 0.6);
      ctx.lineTo(sx - v.tw / 2 - 0.6, sy);
      ctx.closePath(); ctx.fill();
    }
  }
  // A continuous water ribbon ties the diamond tiles into one river.
  // The river centre runs off the map's top edge (negative x for
  // small y), so ribbon and sparkles are clipped to the map diamond
  // itself: visual only, framing/zoom/layout untouched.
  ctx.save();
  ctx.beginPath();
  for (const [cx, cy] of [[0, 0], [COLS, 0], [COLS, ROWS], [0, ROWS]]) {
    const p = project(v, cx, cy);
    if (cx === 0 && cy === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
  }
  ctx.closePath(); ctx.clip();
  ctx.strokeStyle = "#2459d9"; ctx.lineWidth = Math.max(5, v.tw * (0.2 + (eco.riverLevel ?? 50) / 100 * 0.28));
  ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.beginPath();
  for (let y = 0; y <= ROWS; y += 0.25) {
    const p = project(v, riverCenter(y), y);
    if (y === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
  }
  ctx.stroke(); ctx.strokeStyle = "rgba(112,174,255,0.42)"; ctx.lineWidth = Math.max(1.5, v.tw * 0.055); ctx.stroke();
  ctx.fillStyle = "rgba(140,190,255,0.75)";
  for (let y = 0; y < ROWS; y++) {
    const { sx, sy } = project(v, riverCenter(y + 0.5) + (hash(y * 5) - 0.5) * 0.8, y + 0.5);
    ctx.fillRect(sx - 3 + ((time * 14 + y * 23) % 16) * 0.2, sy - 1, 5, 1.6);
  }
  ctx.restore();
  // v192 his bridge: planks grow with build progress, full span once built.
  {
    const progress = bridgeBuilt(w) ? 1
      : Math.max(0, Math.min(1, (Number(w.bridge?.progress) || 0) / 100));
    if (progress > 0) {
      const planks = Math.max(1, Math.round(progress * 9));
      for (let i = 0; i < planks; i++) {
        const t = i / 8;
        const bx = BRIDGE_EAST.x + (BRIDGE_WEST.x - BRIDGE_EAST.x) * t;
        const p = project(v, bx, BRIDGE_EAST.y);
        ctx.fillStyle = i % 2 ? "#8a5a33" : "#9c6a3d";
        ctx.save(); ctx.translate(p.sx, p.sy); ctx.rotate(0.42);
        ctx.fillRect(-v.tw * 0.16, -v.th * 0.22, v.tw * 0.32, v.th * 0.44);
        ctx.restore();
      }
      for (const end of [BRIDGE_EAST, BRIDGE_WEST]) {
        const p = project(v, end.x, end.y);
        ctx.fillStyle = "#6e4525";
        ctx.fillRect(p.sx - 2, p.sy - v.th * 0.55, 4, v.th * 0.7);
      }
    }
  }
  for (let i = 0; i < 260; i++) {
    const gx = hash(i * 1.37) * COLS, gy = hash(i * 2.91) * ROWS;
    if (!insideClearing(gx,gy,.6) || isRiver(gx, gy)) continue;
    const { sx, sy } = project(v, gx, gy);
    if (i % 9 === 0) {
      ctx.fillStyle = i % 18 === 0 ? "#ffd7e8" : "#fff3a6";
      ctx.fillRect(sx - 1.4, sy - 3, 2.8, 2.8);
    } else {
      ctx.strokeStyle = "rgba(46,102,42,0.8)"; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(sx - 2, sy - 4);
      ctx.moveTo(sx, sy); ctx.lineTo(sx + 2, sy - 4.5);
      ctx.stroke();
    }
  }
  // Worn paths: the land remembers where his paws go (v98).
  for (const [key, wear] of Object.entries(eco.paths || {})) {
    if (!(wear > 0.18)) continue;
    const [px, py] = key.split(":").map(Number);
    if (!Number.isFinite(px) || !Number.isFinite(py) || isRiver(px + 0.5, py + 0.5)) continue;
    const p = project(v, px + 0.5, py + 0.5);
    ctx.fillStyle = `rgba(150,124,82,${(wear * 0.34).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(p.sx, p.sy, v.tw * 0.3, v.th * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Berry patches: tended bushes whose size/colour show growth & health.
  for (const patch of (eco.patches || [])) {
    const p = project(v, patch.x, patch.y);
    const scale = (v.tw / 30) * (0.55 + (patch.growth ?? 50) / 110);
    ctx.fillStyle = "rgba(25,45,34,.22)";
    ctx.beginPath(); ctx.ellipse(p.sx, p.sy + 2 * scale, 9 * scale, 3.4 * scale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = (patch.health ?? 80) < 40 ? "#6d7a3a"
      : season === "winter" ? "#3d6b52" : season === "autumn" ? "#8a6a2e" : "#2f7d45";
    for (const [ox, oy, r] of [[0, -6, 7], [-6, -3, 5], [6, -3, 5]]) {
      ctx.beginPath(); ctx.arc(p.sx + ox * scale, p.sy + oy * scale, r * scale, 0, Math.PI * 2); ctx.fill();
    }
    if ((patch.fruit ?? 0) > 0.6 && season !== "winter") {
      ctx.fillStyle = "#e23b4e";
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(p.sx + (hash(patch.x * 7 + i) - 0.5) * 11 * scale,
          p.sy - (3 + hash(patch.y * 11 + i) * 6) * scale, 1.5 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // Snow cover settles over the clearing in winter.
  if ((eco.snowCover ?? 0) > 8) {
    ctx.fillStyle = `rgba(238,246,255,${Math.min(0.34, (eco.snowCover / 100) * 0.4).toFixed(3)})`;
    ctx.fillRect(0, 0, v.w, v.h);
  }
  // Living sky: darkness/dusk tint and rain over the clearing (under
  // creatures and bubbles, so Tommy and his words stay readable).
  const env = w.environment || {};
  const light = Number.isFinite(env.light) ? env.light : 0.85;
  if (light < 0.82) {
    ctx.fillStyle = `rgba(10,18,54,${((0.82 - light) * 0.42).toFixed(3)})`;
    ctx.fillRect(0, 0, v.w, v.h);
  }
  // Real sun and moon (v142): drawn only while truly above the
  // caretaker's horizon, placed by real azimuth/altitude. East is to
  // the right, south centre, west left, as if facing south; altitude
  // lifts the body from the land's horizon toward the top of the sky.
  {
    const skyPoint = (azimuth, altitude) => {
      const x = v.w * (0.5 - Math.sin((azimuth - 180) * Math.PI / 180) * 0.42);
      const horizonY = v.h * 0.21;
      const y = horizonY - Math.max(0, Math.min(65, altitude)) / 65 * (v.h * 0.145);
      return { x: Math.max(34, Math.min(v.w - 34, x)), y: Math.max(88, y) };
    };
    const cloudDim = 1 - Math.max(0, Math.min(100, env.cloudCover ?? 0)) / 100 * 0.55;
    // Stars only in real twilight/night, fading as the sun climbs.
    const sunAlt = Number.isFinite(env.sunAltitude) ? env.sunAltitude : 20;
    if (sunAlt < -4) {
      ctx.save();
      ctx.fillStyle = "rgba(255,255,240,0.9)";
      const starAlpha = Math.max(0, Math.min(1, (-sunAlt - 4) / 10));
      for (let i = 0; i < 42; i++) {
        const sx = hash(i * 17.3) * v.w, sy = 70 + hash(i * 23.7) * v.h * 0.34;
        ctx.globalAlpha = starAlpha * (0.25 + hash(i * 5.1) * 0.6);
        ctx.fillRect(sx, sy, 1.6, 1.6);
      }
      ctx.restore();
    }
    if (env.sunVisible) {
      const { x, y } = skyPoint(env.sunAzimuth ?? 180, env.sunAltitude ?? 0);
      const low = Math.max(0, Math.min(1, 1 - (env.sunAltitude ?? 0) / 18));
      ctx.save();
      ctx.globalAlpha = cloudDim;
      const glow = ctx.createRadialGradient(x, y, 4, x, y, 58);
      glow.addColorStop(0, low > 0.5 ? "rgba(255,170,70,0.75)" : "rgba(255,230,140,0.7)");
      glow.addColorStop(1, "rgba(255,210,100,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, 58, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2);
      ctx.fillStyle = low > 0.5 ? "#ffb84d" : "#ffe27a"; ctx.fill();
      ctx.beginPath(); ctx.arc(x - 4, y - 4, 6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,230,0.85)"; ctx.fill();
      ctx.restore();
    }
    if (env.moonVisible) {
      const { x: mx, y: my } = skyPoint(env.moonAzimuth ?? 180, env.moonAltitude ?? 0);
      const mr = 17;
      const illum = Math.max(0, Math.min(1, env.moonIllumination ?? 0.5));
      const phase = ((env.moonPhase ?? 0.5) % 1 + 1) % 1;
      // Waxing lights the right side, waning the left (flipped in the
      // southern hemisphere); the terminator ellipse gives the true
      // crescent/gibbous shape for the real illumination.
      const litRight = (phase < 0.5) === ((env.skyLatitudeSign ?? 1) >= 0);
      ctx.save();
      ctx.globalAlpha = cloudDim * (sunAlt > 0 ? 0.55 : sunAlt > -8 ? 0.8 : 1);
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = sunAlt > 0 ? "rgba(70,110,95,0.35)" : "rgba(24,32,64,0.92)";
      ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
      ctx.fillStyle = "#e8e4c8";
      ctx.fillRect(litRight ? mx : mx - mr, my - mr, mr, mr * 2);
      ctx.beginPath();
      ctx.ellipse(mx, my, Math.max(0.1, mr * Math.abs(2 * illum - 1)), mr, 0, 0, Math.PI * 2);
      ctx.fillStyle = illum >= 0.5 ? "#e8e4c8"
        : sunAlt > 0 ? "rgba(70,110,95,0.35)" : "rgba(24,32,64,0.92)";
      ctx.fill();
      ctx.restore();
    }
  }
  if (env.weather === "snow") {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 90; i++) {
      const rx = ((hash(i * 4.3) * (v.w + 60) + time * (10 + (env.wind || 0) * 26)) % (v.w + 60)) - 30;
      const ry = (hash(i * 8.7) * v.h + time * 42) % v.h;
      ctx.beginPath(); ctx.arc(rx + Math.sin(time * 2 + i) * 4, ry, 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (season === "autumn" && env.weather !== "rain" && env.weather !== "storm") {
    for (let i = 0; i < 26; i++) {
      const rx = ((hash(i * 5.9) * (v.w + 60) + time * (16 + (env.wind || 0) * 30)) % (v.w + 60)) - 30;
      const ry = (hash(i * 6.3) * v.h + time * 30) % v.h;
      ctx.fillStyle = i % 2 ? "rgba(216,138,53,0.8)" : "rgba(184,84,46,0.8)";
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(time + i);
      ctx.fillRect(-2.4, -1.2, 4.8, 2.4); ctx.restore();
    }
  }
  // Small life: birds, insects, fish — ambient, subtle, under bubbles.
  {
    const small = eco.smallLife || {};
    const unit0 = v.tw / 30;
    if ((small.birds ?? 0) > 0.3 && light > 0.35) {
      ctx.strokeStyle = "rgba(30,45,40,0.75)"; ctx.lineWidth = Math.max(1.2, unit0 * 0.9);
      for (let i = 0; i < Math.round(small.birds * 4); i++) {
        const bx = ((hash(i * 13.7) * (v.w + 120) + time * (26 + i * 7)) % (v.w + 120)) - 60;
        const by = v.h * (0.14 + hash(i * 3.3) * 0.2) + Math.sin(time * 2 + i * 2) * 6;
        const flap = Math.sin(time * 9 + i * 2.4) * 3.4 * unit0;
        ctx.beginPath();
        ctx.moveTo(bx - 5 * unit0, by - flap); ctx.lineTo(bx, by);
        ctx.lineTo(bx + 5 * unit0, by - flap); ctx.stroke();
      }
    }
    if ((small.insects ?? 0) > 0.4 && light > 0.4) {
      ctx.fillStyle = "rgba(255,240,170,0.85)";
      for (let i = 0; i < Math.round(small.insects * 10); i++) {
        const gx = 4 + hash(i * 7.1) * 16, gy = 4 + hash(i * 9.4) * 16;
        if (!insideClearing(gx,gy,.6) || isRiver(gx, gy)) continue;
        const p = project(v, gx + Math.sin(time * 1.7 + i * 3) * 0.35,
          gy + Math.cos(time * 1.3 + i * 2) * 0.35);
        ctx.beginPath(); ctx.arc(p.sx, p.sy - 8 * unit0, 1.3, 0, Math.PI * 2); ctx.fill();
      }
    }
    if ((small.fish ?? 0) > 0.4) {
      ctx.fillStyle = "rgba(190,225,255,0.8)";
      for (let i = 0; i < Math.round(small.fish * 5); i++) {
        const fy = 10 + ((hash(i * 11.3) * (ROWS-11) + time * 0.14) % (ROWS-11));
        const p = project(v, riverCenter(fy) + Math.sin(time * 2 + i * 4) * 0.35, fy);
        ctx.beginPath(); ctx.ellipse(p.sx, p.sy, 3.2 * unit0, 1.4 * unit0, 0.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  if (env.weather === "rain" || env.weather === "drizzle" || env.weather === "storm") {
    const drops = env.weather === "storm" ? 150 : env.weather === "rain" ? 110 : 55;
    const slant = 3 + (env.wind || 0.25) * 7;
    ctx.strokeStyle = env.weather === "rain" ? "rgba(170,205,255,0.5)" : "rgba(170,205,255,0.34)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 0; i < drops; i++) {
      const rx = ((hash(i * 3.7) * (v.w + 80) + time * (24 + (env.wind || 0) * 40)) % (v.w + 80)) - 40;
      const ry = ((hash(i * 9.1) * v.h + time * (env.weather === "storm" ? 430 : env.weather === "rain" ? 330 : 190)) % v.h);
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + slant, ry + (env.weather === "rain" ? 13 : 8));
    }
    ctx.stroke();
  }
  // Depth-sorted entities
  const unit = v.tw / 30;
  const ents = [];
  const removed = new Set(w.removedScenery || []);
  for (const t of BORDER_TREES) if (!removed.has(`tree:${t.seed}`)) ents.push({ d: t.x + t.y, k: "tree", x: t.x, y: t.y, s: t.s * unit * 1.02, seed: t.seed, dark: t.y < -1.2 || t.x > COLS + 1.2, border: true });
  for (const r of BORDER_ROCKS) if (!removed.has(`rock:${r.seed}`) && r.x >= 0 && r.x <= COLS && r.y >= 0 && r.y <= ROWS) ents.push({ d: r.x + r.y, k: "rock", x: r.x, y: r.y, s: r.s * unit * 0.95, seed: r.seed, border: true });
  for (const p of w.placed) ents.push({ d: p.x + p.y, k: p.kind, x: p.x, y: p.y, s: unit * (p.kind === "tree" ? 1 : 0.9), seed: p.seed, dark: false });
  for (const house of (w.houses||[])) ents.push({d:house.x+house.y,k:"house",o:house});
  if(w.carousel) ents.push({d:w.carousel.x+w.carousel.y,k:"carousel",o:w.carousel});
  for (const structure of (w.technology?.structures||[])) ents.push({d:structure.x+structure.y,k:"technology",o:structure});
  for (const robot of (w.technology?.robots||[])) ents.push({d:robot.x+robot.y,k:"robot",o:robot});
  for (const f of w.foods) ents.push({ d: f.x + f.y, k: "food", o: f });
  for (const site of (w.projectSites || [])) ents.push({ d: site.x + site.y - 0.01, k: "projectSite", o: site });
  for (const e of w.eggs) ents.push({ d: e.x + e.y, k: "egg", o: e });
  for (const c of w.creatures) ents.push({ d: c.x + c.y, k: "creature", o: c });
  ents.sort((a, b) => a.d - b.d);
  let visibleThoughtBubbles = 0;
  const deferredBubbles = []; // drawn last, topmost (v92)
  for (const e of ents) {
    if (e.k === "tree") { const p = project(v, e.x, e.y); drawTree(ctx, p.sx, p.sy, e.s, e.seed, e.dark, season); }
    else if (e.k === "rock") { const p = project(v, e.x, e.y); drawRock(ctx, p.sx, p.sy, e.s, e.seed); }
    else if (e.k === "house") { const p=project(v,e.o.x,e.o.y); drawHouse(ctx,p.sx,p.sy,unit*1.15,time,(w.creatures||[]).some(c=>c.insideHouseId===e.o.id),e.o.condition??100); }
    else if(e.k==="carousel"){const p=project(v,e.o.x,e.o.y);drawCarousel(ctx,p.sx,p.sy,unit*1.05,time,(w.creatures||[]).some(c=>(c.carouselRideTimer||0)>0),e.o.condition??100);}
    else if (e.k === "robot") {
      const p=project(v,e.o.x,e.o.y),scale=unit;
      ctx.save();ctx.fillStyle="rgba(25,45,34,.25)";ctx.beginPath();ctx.ellipse(p.sx,p.sy+2*scale,7*scale,3*scale,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=e.o.role==="cleaner"?"#8fc8ad":e.o.role==="researcher"?"#8fb9e8":e.o.role==="builder"?"#d5a86c":"#aab7c2";
      ctx.fillRect(p.sx-5*scale,p.sy-9*scale,10*scale,8*scale);
      ctx.fillStyle="#263746";ctx.fillRect(p.sx-3*scale,p.sy-7*scale,2*scale,2*scale);ctx.fillRect(p.sx+1*scale,p.sy-7*scale,2*scale,2*scale);
      ctx.strokeStyle="#526777";ctx.lineWidth=1.5*scale;ctx.strokeRect(p.sx-5*scale,p.sy-9*scale,10*scale,8*scale);
      ctx.fillStyle="#f4df9a";ctx.fillRect(p.sx-1*scale,p.sy-12*scale,2*scale,3*scale);
      if((e.o.condition??100)<72||e.o.task==="repairing"){ctx.fillStyle="#ffd97a";ctx.font=`bold ${Math.max(8,7*scale)}px sans-serif`;ctx.textAlign="center";ctx.fillText("🔧",p.sx+8*scale,p.sy-12*scale);}
      ctx.restore();
    }
    else if (e.k === "technology") {
      const p=project(v,e.o.x,e.o.y), scale=unit;
      ctx.save();ctx.fillStyle="rgba(25,45,34,.28)";
      ctx.beginPath();ctx.ellipse(p.sx,p.sy+3*scale,13*scale,5*scale,0,0,Math.PI*2);ctx.fill();
      if(e.o.kind==="farm"){
        ctx.fillStyle="#79512f";ctx.fillRect(p.sx-10*scale,p.sy-5*scale,20*scale,7*scale);
        ctx.strokeStyle="#4d8b3e";ctx.lineWidth=2*scale;
        for(let n=-7;n<=7;n+=7){ctx.beginPath();ctx.moveTo(p.sx+n*scale,p.sy-5*scale);ctx.lineTo(p.sx+(n-2)*scale,p.sy-12*scale);ctx.stroke();}
        ctx.fillStyle="#e34a58";for(let n=-5;n<=5;n+=10){ctx.beginPath();ctx.arc(p.sx+n*scale,p.sy-9*scale,2.3*scale,0,Math.PI*2);ctx.fill();}
      } else if(e.o.kind==="windmill"||e.o.kind==="water-wheel"){
        ctx.fillStyle="#8a623e";ctx.fillRect(p.sx-2*scale,p.sy-18*scale,4*scale,19*scale);
        ctx.strokeStyle="#e8d6a7";ctx.lineWidth=2*scale;ctx.beginPath();ctx.arc(p.sx,p.sy-17*scale,9*scale,0,Math.PI*2);ctx.stroke();
        for(let n=0;n<4;n++){const a=n*Math.PI/2+time*.25;ctx.beginPath();ctx.moveTo(p.sx,p.sy-17*scale);ctx.lineTo(p.sx+Math.cos(a)*9*scale,p.sy-17*scale+Math.sin(a)*9*scale);ctx.stroke();}
      } else {
        ctx.fillStyle=e.o.kind==="robot"?"#8799a6":"#c7a65b";
        ctx.fillRect(p.sx-8*scale,p.sy-12*scale,16*scale,12*scale);
        ctx.fillStyle="#f7e7ae";ctx.fillRect(p.sx-4*scale,p.sy-9*scale,3*scale,3*scale);ctx.fillRect(p.sx+2*scale,p.sy-9*scale,3*scale,3*scale);
        ctx.strokeStyle="#684f34";ctx.lineWidth=2*scale;ctx.strokeRect(p.sx-8*scale,p.sy-12*scale,16*scale,12*scale);
        if((e.o.condition??100)<72){ctx.fillStyle="#ffd97a";ctx.font=`bold ${Math.max(8,7*scale)}px sans-serif`;ctx.textAlign="center";ctx.fillText("🔧",p.sx+11*scale,p.sy-14*scale);}
      }
      ctx.restore();
    }
    else if (e.k === "food") { const p = project(v, e.o.x, e.o.y); drawFood(ctx, p.sx, p.sy, unit * 1.15, e.o.id); }
    else if (e.k === "projectSite") {
      const p = project(v, e.o.x, e.o.y), scale = unit;
      ctx.save();
      ctx.fillStyle = "rgba(60,45,25,.28)";
      ctx.beginPath(); ctx.ellipse(p.sx, p.sy + 2*scale, 11*scale, 4.5*scale, 0, 0, Math.PI*2); ctx.fill();
      // Little tended patch: soil, sprouts/stones grow with progress.
      ctx.fillStyle = e.o.kind === "garden" ? "#6d4c2f" : "#7a6a4d";
      ctx.beginPath(); ctx.ellipse(p.sx, p.sy, 10*scale, 4*scale, 0, 0, Math.PI*2); ctx.fill();
      const pips = Math.max(1, Math.min(5, e.o.progress || 1));
      for (let n = 0; n < pips; n++) {
        const px = p.sx + (n - (pips - 1) / 2) * 4.2 * scale;
        ctx.fillStyle = e.o.kind === "garden" || e.o.kind === "decorate" ? "#58b368" : "#d8c49a";
        ctx.beginPath(); ctx.arc(px, p.sy - (2 + (n % 2) * 2) * scale, 1.8 * scale, 0, Math.PI*2); ctx.fill();
        if (e.o.done || e.o.kind === "decorate") {
          ctx.fillStyle = "#ff9ec4";
          ctx.beginPath(); ctx.arc(px, p.sy - (4.5 + (n % 2) * 2) * scale, 1.2 * scale, 0, Math.PI*2); ctx.fill();
        }
      }
      ctx.font = `${Math.max(11, unit * 6)}px sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(e.o.icon || "🌱", p.sx, p.sy - 11 * scale);
      ctx.restore();
    }
    else if (e.k === "egg") { const p = project(v, e.o.x, e.o.y); drawEgg(ctx, p.sx, p.sy, unit * 1.2, e.o); }
    else if(e.o.insideHouseId) {
      // Hidden while indoors — he is inside the house, not gone.
      // Gentle cue only: he fades through the doorway on entry, the
      // windows glow warm while he is in, and his reply bubble still
      // shows above the house so talking to him indoors works.
      const house=(w.houses||[]).find(h=>h.id===e.o.insideHouseId);
      const door=house?project(v,house.x+1.05,house.y+0.55):project(v,e.o.x,e.o.y);
      const sinceIn=(w.simTime||0)-(e.o.houseEnteredAt??-99);
      if(sinceIn<0.7){
        ctx.save();ctx.globalAlpha=Math.max(0,1-sinceIn/0.7);
        drawCreature(ctx,door.sx,door.sy,unit*0.92,e.o,time,false,caretakerLooking,false);
        ctx.restore();
      }
      if(e.o.replyBubbleTimer>0&&e.o.replyBubble){
        deferredBubbles.push({kind:"reply",sx:door.sx,sy:door.sy-18*unit,spriteH:SPRITE_H*unit*0.92,bob:0,c:e.o});
      }
    }
    else if((e.o.carouselRideTimer||0)>0 && w.carousel) {
      const base=project(v,w.carousel.x,w.carousel.y),a=time*2.35;
      const riderX=base.sx+Math.cos(a)*18*unit;
      const riderY=base.sy-20*unit+Math.sin(a)*6*unit-9*unit;
      const showBubble=e.o.bubbleTimer>0&&!!e.o.bubble&&visibleThoughtBubbles<5;
      if(showBubble)visibleThoughtBubbles++;
      drawCreature(ctx,riderX,riderY,unit*0.9,e.o,time,e.o.id===selectedId,caretakerLooking,showBubble,deferredBubbles);
      ctx.save();ctx.fillStyle="#fff4a8";ctx.font=`bold ${Math.max(10,unit*5)}px sans-serif`;ctx.textAlign="center";ctx.fillText("✦",riderX+8*unit,riderY-16*unit);ctx.restore();
    }
    else { const p = project(v, e.o.x, e.o.y); const replying = e.o.replyBubbleTimer > 0; const showBubble = replying || (e.o.bubbleTimer > 0 && !!e.o.bubble && visibleThoughtBubbles < 5); if (showBubble && !replying) visibleThoughtBubbles++;
      // Fade back in through the doorway when he steps out.
      const sinceOut=(w.simTime||0)-(e.o.houseExitedAt??-99);
      if(sinceOut<0.7){ctx.save();ctx.globalAlpha=Math.max(0.15,sinceOut/0.7);
        drawCreature(ctx, p.sx, p.sy, unit * 0.92, e.o, time, e.o.id === selectedId, caretakerLooking, showBubble, deferredBubbles);
        ctx.restore();}
      else drawCreature(ctx, p.sx, p.sy, unit * 0.92, e.o, time, e.o.id === selectedId, caretakerLooking, showBubble, deferredBubbles); }
  }
  // Small signs mark communities the Thronglets founded on their own.
  for(const settlement of (w.settlements||[])) {
    if ((w.creatures||[]).some(c => Math.hypot(c.x-settlement.x,c.y-settlement.y) < 1.6)) continue;
    const p=project(v,settlement.x,settlement.y), scale=Math.max(0.75,v.tw/30);
    ctx.save();ctx.fillStyle="rgba(28,54,35,0.82)";
    ctx.beginPath();ctx.arc(p.sx,p.sy-8*scale,7*scale,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#ffe27a";ctx.font=`bold ${Math.max(10,9*scale)}px ui-monospace, monospace`;
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("⌂",p.sx,p.sy-8*scale);ctx.restore();
  }
  // Quiet little grave mounds remain after the colony has cleaned the site.
  for (const grave of (w.graves || [])) {
    const p = project(v, grave.x, grave.y), scale = v.tw / 30;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(p.sx, p.sy + 1.5 * scale, 8 * scale, 3 * scale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#806b55";
    ctx.beginPath(); ctx.ellipse(p.sx, p.sy - 1.5 * scale, 7 * scale, 3.8 * scale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d8c49a";
    ctx.fillRect(p.sx - 0.8 * scale, p.sy - 8 * scale, 1.6 * scale, 7 * scale);
    ctx.fillRect(p.sx - 3.5 * scale, p.sy - 6 * scale, 7 * scale, 1.5 * scale);
    ctx.restore();
  }
  // Temporary impact marks disappear when the colony finishes its burial.
  for (const mark of (w.splats || []).filter(mark => (mark.age || 0) < 12)) {
    const p = project(v, mark.x, mark.y);
    const scale = v.tw / 30;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - (mark.age || 0) / 12);
    ctx.fillStyle = "#a91f32";
    ctx.beginPath();
    ctx.ellipse(p.sx, p.sy, 8 * scale, 3.6 * scale, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d44750";
    for (let i = 0; i < 5; i++) {
      const a = i * 2.399 + mark.id * 0.31;
      const r = (4 + (i % 3) * 2.2) * scale;
      ctx.beginPath();
      ctx.arc(p.sx + Math.cos(a) * r, p.sy + Math.sin(a) * r * 0.5,
        1.3 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const p of particles) {
    const s = project(v, p.x, p.y);
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.font = `bold ${Math.max(10, unit * 13)}px ui-monospace, monospace`;
    ctx.fillText(p.glyph, s.sx, s.sy - unit * 22);
  }
  ctx.globalAlpha = 1;
  const vg = ctx.createRadialGradient(v.w / 2, v.h / 2, Math.min(v.w, v.h) * 0.42,
    v.w / 2, v.h / 2, Math.max(v.w, v.h) * 0.78);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(4,20,16,0.34)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, v.w, v.h);
  // TOPMOST LAYER (v92): speech/thought bubbles draw after the entire
  // world — entities, scenery, settlements, particles and vignette —
  // so no carousel, crate, berry or rock can ever paint over Tommy's
  // words. Only the DOM toolbar/buttons sit above the canvas.
  for (const b of deferredBubbles) {
    if (b.kind === "reply") drawReplyBubble(ctx, b.sx, b.sy, b.spriteH, b.bob, b.c, time);
    else drawThoughtBubble(ctx, b.sx, b.sy, b.spriteH, b.bob, b.px, b.c);
  }
}
