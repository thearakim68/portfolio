import { contrast, generator } from "./experiments";
const tau = 2 * Math.PI;
// Orthographic product illustration. Every layer shares the same projected axis.
// Light controls both the brushed finish and the contrast of the witness mark.
export function rotor(
  c: CanvasRenderingContext2D,
  angle: number,
  annotate = true,
) {
  const random = generator(89);
  c.save();
  c.setTransform(c.canvas.width / 720, 0, 0, c.canvas.height / 540, 0, 0);
  c.clearRect(0, 0, 720, 540);
  c.translate(360, 472);
  c.scale(1, 0.14);
  const shadow = c.createRadialGradient(0, 0, 0, 0, 0, 280);
  shadow.addColorStop(0, "#3e2e2290");
  shadow.addColorStop(0.6, "#55433230");
  shadow.addColorStop(1, "#6d544400");
  c.fillStyle = shadow;
  c.fillRect(-290, -290, 580, 580);
  c.scale(1, 1 / 0.14);
  c.translate(0, -203);
  c.rotate(-0.385);
  c.translate(0, -63);
  const color = (colors: string[], g: CanvasGradient) => {
    colors.forEach((x, i) => g.addColorStop(i / (colors.length - 1), x));
    return g;
  };
  const steel = [
    "#454545",
    "#f6f5f0",
    "#a9a8a4",
    "#6c6c68",
    "#d4d4d0",
    "#fff",
    "#c8c7c3",
    "#aaa9a4",
    "#666762",
    "#353533",
    "#50504f",
    "#999892",
    "#474646",
  ];
  const clay = [
    "#932d0b",
    "#fb6b2e",
    "#ce350b",
    "#e7450e",
    "#fd5c24",
    "#ff8142",
    "#eb400a",
    "#cb2e06",
    "#b42a04",
    "#922308",
    "#611606",
    "#922505",
    "#551605",
  ];
  const cone = (colors: string[], x = 0, y = 0, shift = 0) =>
    color(colors, c.createConicGradient(shift + angle * 0.012, x, y));
  const face = [
    "#777771",
    "#b8b8b2",
    "#f2f0eb",
    "#d1d0ca",
    "#aaa9a4",
    "#888782",
    "#bcbdb9",
    "#e9e8e4",
    "#fff",
    "#cfcfc9",
    "#959491",
    "#6e6e69",
    "#777771",
  ];
  function disk(r: number, y: number, paint: string | CanvasGradient, x = 0) {
    c.beginPath();
    c.ellipse(x, y, r, 0.58 * r, 0, 0, tau);
    c.fillStyle = paint;
    c.fill();
  }
  function layer(
    r: number,
    y: number,
    h: number,
    palette: string[],
    cap: string | CanvasGradient,
    ridges = false,
  ) {
    const paint = color(palette, c.createLinearGradient(-r, 0, r, 0));
    disk(r, y + h, paint);
    c.fillStyle = paint;
    c.fillRect(-r, y, r * 2, h);
    c.save();
    c.beginPath();
    c.ellipse(0, y + h, r, 0.58 * r, 0, 0, tau);
    c.clip();
    if (ridges) {
      for (let x = -r; x < r; x += 2.2) {
        const depth = Math.sqrt(r * r - x * x) * 0.58;
        c.fillStyle = random() > 0.4 ? "#0003" : "#fff3";
        c.fillRect(x, y + depth, 1, h);
      }
    } else
      for (let j = 0; j < h; j += 1.2) {
        c.beginPath();
        c.ellipse(0, y + j, r, 0.58 * r, 0, 0, Math.PI);
        c.lineWidth = random() * 0.8;
        c.strokeStyle = random() > 0.55 ? "#fff2" : "#0002";
        c.stroke();
      }
    c.restore();
    disk(r, y, cap);
  }
  const dark = [
    "#151511",
    "#433f39",
    "#171713",
    "#35322d",
    "#111",
    "#242322",
    "#121210",
  ];
  layer(239, 126, 12, steel, "#292722");
  layer(250, 108, 18, dark, "#eee");
  layer(258, 102, 9, steel, "#292928");
  layer(254, 89, 15, dark, "#111");
  layer(262, 41, 54, clay, "#fe7130", true);
  layer(257, 30, 14, dark, "#333");
  layer(265, 20, 14, steel, "#232320");
  layer(265, 0, 19, steel, "#fff");
  disk(264, -1, cone(steel));
  disk(260, -2, cone(face));
  // Fine concentric tool paths, anchored as the reflected highlights move.
  for (let r = 100; r < 260; r += 0.68) {
    c.beginPath();
    c.ellipse(0, -2, r, r * 0.58, 0, 0, tau);
    c.strokeStyle = random() > 0.48 ? "#fff3" : "#18151126";
    c.lineWidth = random() * 0.85;
    c.stroke();
  }
  for (const r of [246, 243, 154, 151, 145]) {
    c.beginPath();
    c.ellipse(0, -2, r, 0.58 * r, 0, 0, tau);
    c.strokeStyle = "#2228";
    c.lineWidth = 1;
    c.stroke();
    c.translate(0, 1);
    c.strokeStyle = "#fff9";
    c.stroke();
    c.translate(0, -1);
  }
  for (let i = 0; i < 180; i++) {
    const t = (i * tau) / 180,
      l = i % 5 === 0 ? 231 : 237;
    c.beginPath();
    c.moveTo(241 * Math.cos(t), 241 * 0.58 * Math.sin(t) - 2);
    c.lineTo(l * Math.cos(t), l * 0.58 * Math.sin(t) - 2);
    c.strokeStyle = i % 15 === 0 ? "#aa300e" : "#252522";
    c.lineWidth = i % 15 === 0 ? 3 : 1;
    c.stroke();
  }
  function hole(x: number, y: number, r: number) {
    disk(r + 3, y, cone(steel, x, y, 2), x);
    disk(
      r,
      y,
      color(
        ["#292926", "#55534e", "#171714", "#030302", "#1f1f1c", "#4e4d49"],
        c.createLinearGradient(x - r, y, x + r, y),
      ),
      x,
    );
    c.save();
    c.beginPath();
    c.ellipse(x, y, r, r * 0.58, 0, 0, tau);
    c.clip();
    disk(r, y + r * 0.69, cone(steel, x, y + r * 0.69, 2), x);
    disk(0.87 * r, y + r * 0.7, "#121210", x);
    c.restore();
  }
  for (let i = 0; i < 8; i++) {
    const t = ((i + 0.5) * tau) / 8;
    hole(193 * Math.cos(t), 193 * 0.58 * Math.sin(t) - 2, 26);
    if (i !== 1)
      hole(
        193 * Math.cos(t + tau / 16),
        193 * 0.58 * Math.sin(t + tau / 16) - 2,
        6,
      );
  }
  layer(125, -7, 6, dark, "#0d0c0b");
  layer(122, -24, 16, steel, cone(steel));
  disk(118, -25, cone(face, 0, -25, 2));
  disk(98, -25, "#96280b");
  disk(94, -25, cone(clay, 0, -25));
  disk(88, -25, "#eee");
  hole(0, -25, 83);
  c.save();
  c.scale(1, 0.58);
  c.font = "bold 11px Arial";
  c.fillStyle = "#262521";
  c.rotate(-Math.PI * 0.5);
  for (const [i, char] of [..."K T   /   0 1"].entries()) {
    c.save();
    c.rotate((i - 5) * 0.061);
    c.fillText(char, -3, -126);
    c.restore();
  }
  c.restore();
  if (!annotate) {
    c.restore();
    return;
  }
  const strength = contrast(angle);
  c.globalAlpha = strength;
  c.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.moveTo(18 + i, 84);
    c.lineTo(-2, 110 + i);
    c.lineTo(-34, 131 + i);
    c.lineWidth = i === 0 ? 4 : 1.6;
    c.strokeStyle = ["#373126", "#fff", "#1b1411"][i];
    c.stroke();
  }
  c.globalAlpha = 1;
  c.translate(-4, 108);
  c.rotate(0.385);
  c.strokeStyle = "#c43911";
  c.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    c.beginPath();
    c.moveTo(-40, -25);
    c.lineTo(-40, -37);
    c.lineTo(-28, -37);
    c.stroke();
  }
  c.restore();
}
