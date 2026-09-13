/**
 * Utility functions for downloading QR codes and branded store standee flyers.
 */

export interface DownloadStandeeOptions {
  campaignName: string;
  qrCanvasId: string;
  startDate?: string;
  endDate?: string;
  brandName?: string;
  subtitle?: string;
  filename?: string;
}

/**
 * Safely draw a rounded rectangle on a canvas context (cross-browser compatible).
 */
function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Triggers a browser file download from a canvas element.
 */
export function downloadCanvasAsPng(
  canvasOrId: HTMLCanvasElement | string,
  filename: string
): void {
  const canvas =
    typeof canvasOrId === 'string'
      ? (document.getElementById(canvasOrId) as HTMLCanvasElement)
      : canvasOrId;

  if (!canvas) {
    console.error(`Canvas element not found: ${canvasOrId}`);
    return;
  }

  const url = canvas.toDataURL('image/png');
  const safeFilename = filename.endsWith('.png') ? filename : `${filename}.png`;
  const link = document.createElement('a');
  link.href = url;
  link.download = safeFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Triggers a browser file download from an SVG element.
 */
export function downloadSvgAsFile(
  svgOrId: SVGElement | string,
  filename: string
): void {
  const svg =
    typeof svgOrId === 'string'
      ? (document.getElementById(svgOrId) as unknown as SVGElement)
      : svgOrId;

  if (!svg) {
    console.error(`SVG element not found: ${svgOrId}`);
    return;
  }

  const svgData = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safeFilename = filename.endsWith('.svg') ? filename : `${filename}.svg`;
  const link = document.createElement('a');
  link.href = url;
  link.download = safeFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Downloads a high-resolution, pixel-sharp pure QR code PNG with clean white margin.
 */
export function downloadCleanQrPng(
  canvasOrId: HTMLCanvasElement | string,
  filename: string,
  options?: { padding?: number; title?: string }
): void {
  const sourceCanvas =
    typeof canvasOrId === 'string'
      ? (document.getElementById(canvasOrId) as HTMLCanvasElement)
      : canvasOrId;

  if (!sourceCanvas) {
    console.error(`Source canvas not found: ${canvasOrId}`);
    return;
  }

  const padding = options?.padding ?? 40;
  const qrDimension = Math.max(sourceCanvas.width, 600);
  const titleHeight = options?.title ? 70 : 0;
  const totalWidth = qrDimension + padding * 2;
  const totalHeight = qrDimension + padding * 2 + titleHeight;

  const canvas = document.createElement('canvas');
  canvas.width = totalWidth;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Solid white background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, totalWidth, totalHeight);

  // Optional top title
  if (options?.title) {
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(options.title, totalWidth / 2, padding + 15);
  }

  // Draw QR code with crisp edges
  const qrTop = options?.title ? padding + titleHeight - 10 : padding;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sourceCanvas, padding, qrTop, qrDimension, qrDimension);

  downloadCanvasAsPng(canvas, filename);
}

/**
 * Generates and downloads a complete, premium branded counter standee / promotional flyer.
 */
export function downloadBrandedStandeeCard({
  campaignName,
  qrCanvasId,
  startDate,
  endDate,
  brandName = 'THE EYE LAND OPTICALS',
  subtitle = 'Scan with your phone camera to spin & win instant prizes!',
  filename,
}: DownloadStandeeOptions): void {
  const qrCanvas = document.getElementById(qrCanvasId) as HTMLCanvasElement;
  if (!qrCanvas) {
    console.error(`Source QR canvas not found: ${qrCanvasId}`);
    return;
  }

  const width = 800;
  const height = 1100;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Luxury Navy background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#0c1524');
  bgGrad.addColorStop(0.5, '#131f33');
  bgGrad.addColorStop(1, '#090e17');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Outer gold accent border
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, width - 60, height - 60);

  // Inner subtle gold frame
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Brand Name Pill
  const pillW = 440;
  const pillH = 46;
  const pillX = (width - pillW) / 2;
  const pillY = 70;

  ctx.fillStyle = 'rgba(212, 175, 55, 0.14)';
  ctx.beginPath();
  drawRoundRect(ctx, pillX, pillY, pillW, pillH, 23);
  ctx.fill();

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Brand text inside pill
  ctx.fillStyle = '#f3cf65';
  ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`★   ${brandName.toUpperCase()}   ★`, width / 2, pillY + pillH / 2);

  // Campaign Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxTitleWidth = width - 120;
  let displayTitle = campaignName;
  if (ctx.measureText(displayTitle).width > maxTitleWidth) {
    while (ctx.measureText(displayTitle + '...').width > maxTitleWidth && displayTitle.length > 5) {
      displayTitle = displayTitle.slice(0, -1);
    }
    displayTitle += '...';
  }
  ctx.fillText(displayTitle, width / 2, 165);

  // Subtitle
  ctx.fillStyle = '#94a3b8';
  ctx.font = '17px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(subtitle, width / 2, 210);

  // Center QR Box
  const boxSize = 460;
  const boxX = (width - boxSize) / 2;
  const boxY = 255;
  const radius = 24;

  // Box Shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 35;
  ctx.shadowOffsetY = 15;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  drawRoundRect(ctx, boxX, boxY, boxSize, boxSize, radius);
  ctx.fill();
  ctx.restore();

  // Box Gold Border
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  drawRoundRect(ctx, boxX, boxY, boxSize, boxSize, radius);
  ctx.stroke();

  // Draw QR code centered in the white box
  const qrPadding = 30;
  const targetQrSize = boxSize - qrPadding * 2;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    qrCanvas,
    boxX + qrPadding,
    boxY + qrPadding,
    targetQrSize,
    targetQrSize
  );

  // Instruction badges below QR box
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Point Phone Camera to Scan & Spin', width / 2, 765);

  ctx.fillStyle = '#f3cf65';
  ctx.font = '16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Instant Lucky Spin Wheel  •  Guaranteed Discounts & Gifts', width / 2, 802);

  // Validity dates pill
  if (startDate && endDate) {
    const valText = `Valid: ${startDate}  —  ${endDate}`;
    const vPillW = 400;
    const vPillH = 40;
    const vPillX = (width - vPillW) / 2;
    const vPillY = 845;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    drawRoundRect(ctx, vPillX, vPillY, vPillW, vPillH, 20);
    ctx.fill();

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(valText, width / 2, vPillY + vPillH / 2);
  }

  // Footer notes
  ctx.fillStyle = '#64748b';
  ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Show your winning coupon code at the store billing checkout to redeem.', width / 2, 940);
  ctx.fillText('© THE EYE LAND OPTICALS. Terms & Conditions apply.', width / 2, 968);

  const saveName =
    filename || `${campaignName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_standee.png`;
  downloadCanvasAsPng(canvas, saveName);
}
