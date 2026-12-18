import { initials, resultLine, type Award } from "@/data/awards";

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function fontFamily() {
  const display = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim();
  const body = getComputedStyle(document.documentElement).getPropertyValue("--font-body").trim();
  return {
    display: display || "sans-serif",
    body: body || "sans-serif",
  };
}

export function downloadCard(award: Award, totalVotes?: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1680;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const { display, body } = fontFamily();
  const width = canvas.width;
  const height = canvas.height;

  ctx.fillStyle = "#07060c";
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  roundRect(ctx, 36, 36, width - 72, height - 72, 56);
  ctx.clip();

  ctx.fillStyle = "#100e18";
  ctx.fillRect(0, 0, width, height);

  for (let offset = -height; offset < width + height; offset += 34) {
    const stripe = ctx.createLinearGradient(offset, 0, offset + height * 0.35, height);
    stripe.addColorStop(0, "rgba(255, 77, 180, 0.16)");
    stripe.addColorStop(0.35, `${award.accent}33`);
    stripe.addColorStop(0.7, "rgba(90, 220, 255, 0.14)");
    stripe.addColorStop(1, "rgba(255, 220, 120, 0.12)");
    ctx.fillStyle = stripe;
    ctx.fillRect(offset, 0, 18, height);
  }

  ctx.fillStyle = "rgba(255,255,255,0.28)";
  for (let y = 80; y < height; y += 28) {
    for (let x = 70; x < width; x += 28) {
      ctx.fillRect(x, y, 3, 3);
    }
  }

  const vignette = ctx.createRadialGradient(width / 2, height * 0.46, 80, width / 2, height * 0.46, 760);
  vignette.addColorStop(0, "rgba(6, 5, 12, 0.82)");
  vignette.addColorStop(1, "rgba(6, 5, 12, 0.15)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();

  const foil = ctx.createLinearGradient(0, 0, width, height);
  foil.addColorStop(0, "#fff6d8");
  foil.addColorStop(0.25, award.accent);
  foil.addColorStop(0.55, "#7cf0ff");
  foil.addColorStop(0.8, "#ff5ad1");
  foil.addColorStop(1, "#fff6d8");
  ctx.strokeStyle = foil;
  ctx.lineWidth = 14;
  roundRect(ctx, 46, 46, width - 92, height - 92, 48);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = award.accent;
  ctx.font = `600 34px ${body}`;
  ctx.fillText("ÅRETS 2026", width / 2, 220);
  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.font = `400 26px ${body}`;
  ctx.fillText("IT-kullet", width / 2, 268);

  const marks = award.winners.map((person) => initials(person.name)).join("   ·   ");
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 168px ${display}`;
  ctx.fillText(marks, width / 2, 620);

  ctx.font = `700 78px ${display}`;
  award.winners.forEach((person, index) => {
    ctx.fillText(person.name, width / 2, 820 + index * 96);
  });

  const nameBlock = 820 + award.winners.length * 96;
  ctx.fillStyle = award.accent;
  ctx.font = `600 40px ${body}`;
  ctx.fillText(award.title.toUpperCase(), width / 2, nameBlock + 80);

  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = `500 32px ${body}`;
  ctx.fillText(resultLine(award, totalVotes).toUpperCase(), width / 2, nameBlock + 140);

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `arets-2026-${award.id}.png`;
  link.click();
}
