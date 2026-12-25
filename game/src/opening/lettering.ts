// The opening sets its own heavy slab letters, drawn as strokes and slabs on a 100-unit cap height,
// so the title looks the same on every machine and matches the typewriter face of the menu.

type Pen = CanvasRenderingContext2D;
interface Glyph { readonly width: number; readonly draw: (pen: Pen) => void }

const STEM = 21;
const SLAB = 13;

const slab = (pen: Pen, left: number, top: number, width: number): void => pen.fillRect(left, top, width, SLAB);
const stem = (pen: Pen, center: number, top = 0, bottom = 100): void => pen.fillRect(center - STEM / 2, top, STEM, bottom - top);
const stroke = (pen: Pen, width: number, path: () => void): void => {
  pen.lineWidth = width;
  pen.beginPath();
  path();
  pen.stroke();
};

const bowl = (pen: Pen, left: number, top: number, bottom: number, right: number): void => {
  const middle = (top + bottom) / 2;
  const half = (bottom - top) / 2;
  const shoulder = right - half * .86;
  pen.beginPath();
  pen.moveTo(left, top);
  pen.lineTo(shoulder, top);
  pen.ellipse(shoulder, middle, right - shoulder, half, 0, -Math.PI / 2, Math.PI / 2);
  pen.lineTo(left, bottom);
  pen.closePath();
  pen.moveTo(left, top + SLAB);
  pen.lineTo(left, bottom - SLAB);
  pen.lineTo(shoulder - 4, bottom - SLAB);
  pen.ellipse(shoulder - 4, middle, right - shoulder - STEM + 4, half - SLAB, 0, Math.PI / 2, -Math.PI / 2, true);
  pen.closePath();
  pen.fill('evenodd');
};

const GLYPHS: Readonly<Record<string, Glyph>> = {
  R: { width: 84, draw: (pen) => {
    stem(pen, 23); slab(pen, 2, 0, 34); slab(pen, 2, 87, 44);
    bowl(pen, 20, 0, 58, 78);
    pen.beginPath(); pen.moveTo(40, 50); pen.lineTo(64, 50); pen.lineTo(84, 100); pen.lineTo(60, 100); pen.fill();
    slab(pen, 60, 87, 26);
  } },
  E: { width: 76, draw: (pen) => {
    stem(pen, 23); slab(pen, 2, 0, 70); slab(pen, 2, 87, 72);
    slab(pen, 20, 43, 36);
    pen.fillRect(60, 0, 12, 30); pen.fillRect(62, 68, 12, 32); pen.fillRect(48, 34, 10, 31);
  } },
  D: { width: 84, draw: (pen) => { stem(pen, 23); slab(pen, 2, 0, 38); slab(pen, 2, 87, 38); bowl(pen, 20, 0, 100, 82); } },
  L: { width: 74, draw: (pen) => {
    stem(pen, 25); slab(pen, 2, 0, 46); slab(pen, 2, 87, 70); pen.fillRect(60, 62, 12, 38);
  } },
  G: { width: 86, draw: (pen) => {
    stroke(pen, STEM, () => pen.ellipse(44, 50, 32, 40, 0, -Math.PI * .3, -Math.PI * 1.7, true));
    pen.fillRect(60, 56, STEM, 41); slab(pen, 46, 52, 40); pen.fillRect(62, 2, 11, 30);
  } },
  V: { width: 88, draw: (pen) => {
    pen.beginPath(); pen.moveTo(10, 0); pen.lineTo(34, 0); pen.lineTo(48, 66); pen.lineTo(60, 0); pen.lineTo(78, 0); pen.lineTo(56, 100); pen.lineTo(36, 100); pen.fill();
    slab(pen, 0, 0, 42); slab(pen, 52, 0, 36);
  } },
  Y: { width: 86, draw: (pen) => {
    pen.beginPath(); pen.moveTo(8, 0); pen.lineTo(32, 0); pen.lineTo(45, 36); pen.lineTo(58, 0); pen.lineTo(76, 0); pen.lineTo(54, 60); pen.lineTo(33, 60); pen.fill();
    stem(pen, 43, 48); slab(pen, 0, 0, 40); slab(pen, 50, 0, 36); slab(pen, 22, 87, 42);
  } },
  O: { width: 88, draw: (pen) => stroke(pen, STEM, () => pen.ellipse(44, 50, 32, 41, 0, 0, Math.PI * 2)) },
  S: { width: 76, draw: (pen) => {
    stroke(pen, STEM - 3, () => {
      pen.moveTo(64, 30); pen.bezierCurveTo(60, 2, 12, 2, 13, 28); pen.bezierCurveTo(14, 54, 64, 44, 64, 72); pen.bezierCurveTo(64, 100, 14, 98, 11, 68);
    });
    pen.fillRect(60, 2, 10, 32); pen.fillRect(5, 66, 10, 32);
  } },
  M: { width: 104, draw: (pen) => {
    stem(pen, 21); stem(pen, 83);
    pen.beginPath(); pen.moveTo(10, 0); pen.lineTo(34, 0); pen.lineTo(52, 46); pen.lineTo(70, 0); pen.lineTo(94, 0); pen.lineTo(60, 78); pen.lineTo(44, 78); pen.fill();
    slab(pen, 0, 0, 32); slab(pen, 72, 0, 32); slab(pen, 0, 87, 42); slab(pen, 62, 87, 42);
  } },
  U: { width: 88, draw: (pen) => {
    stroke(pen, STEM, () => { pen.moveTo(21, 0); pen.lineTo(21, 62); pen.bezierCurveTo(21, 98, 67, 98, 67, 62); pen.lineTo(67, 0); });
    slab(pen, 2, 0, 38); slab(pen, 50, 0, 36);
  } },
  T: { width: 82, draw: (pen) => {
    stem(pen, 41); slab(pen, 3, 0, 76); pen.fillRect(3, 0, 12, 34); pen.fillRect(67, 0, 12, 34); slab(pen, 19, 87, 44);
  } },
  B: { width: 80, draw: (pen) => { stem(pen, 23); slab(pen, 2, 0, 36); slab(pen, 2, 87, 36); bowl(pen, 20, 0, 54, 72); bowl(pen, 20, 46, 100, 78); } },
  A: { width: 92, draw: (pen) => {
    pen.beginPath(); pen.moveTo(34, 0); pen.lineTo(58, 0); pen.lineTo(84, 100); pen.lineTo(60, 100); pen.lineTo(43, 28); pen.lineTo(28, 100); pen.lineTo(10, 100); pen.fill();
    slab(pen, 24, 58, 44); slab(pen, 22, 0, 32); slab(pen, 0, 87, 38); slab(pen, 52, 87, 40);
  } },
  J: { width: 72, draw: (pen) => {
    stroke(pen, STEM, () => { pen.moveTo(49, 0); pen.lineTo(49, 66); pen.bezierCurveTo(49, 98, 14, 98, 13, 66); });
    slab(pen, 28, 0, 42);
  } },
  ' ': { width: 46, draw: () => undefined },
};

const SPACING = 7;

export function measureLetters(text: string): number {
  return [...text].reduce((width, letter) => width + (GLYPHS[letter]?.width ?? 0) + SPACING, -SPACING);
}

/** Draws text with its cap height scaled to `height`, starting at the given left and top. */
export function drawLetters(pen: Pen, text: string, left: number, top: number, height: number, color: string): void {
  pen.save();
  pen.translate(left, top);
  pen.scale(height / 100, height / 100);
  pen.fillStyle = color;
  pen.strokeStyle = color;
  pen.lineCap = 'butt';
  pen.lineJoin = 'miter';
  for (const letter of text) {
    const glyph = GLYPHS[letter];
    if (!glyph) continue;
    glyph.draw(pen);
    pen.translate(glyph.width + SPACING, 0);
  }
  pen.restore();
}
