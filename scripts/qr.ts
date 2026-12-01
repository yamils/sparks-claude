// A QR code as an inline SVG data URI, in the game's ink colour, for the printables and posters.
import QRCode from 'qrcode';
import { QR_URL } from '../src/share';

export async function qrDataUri(url = QR_URL, dark = '#2d2347') {
  const svg = await QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark, light: '#ffffff' } });
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

/** The QR block used everywhere: the code and a short call to action under it. */
export const qrBlock = (uri: string, label = 'Escaneá y jugá', size = '24mm') =>
  `<div class="qr" style="--qs:${size}"><img src="${uri}" alt=""><span>${label}</span></div>`;

export const QR_CSS = `.qr{display:flex;flex-direction:column;align-items:center;gap:1.2mm;background:#fff;border:.6mm solid #2d2347;border-radius:3mm;padding:3mm 3mm 1.6mm}
.qr img{width:var(--qs);height:var(--qs);display:block}.qr span{font-family:B,system-ui;font-weight:800;font-size:8.5pt;color:#2d2347;white-space:nowrap}`;
