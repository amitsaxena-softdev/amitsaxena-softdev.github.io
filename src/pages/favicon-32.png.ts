/** The favicon as a 32 × 32 PNG, for browsers without SVG favicons. */
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { iconSvg } from '../lib/icons';
import { lightColours } from '../lib/tokens';

export const GET: APIRoute = async () =>
  new Response(
    new Uint8Array(
      await sharp(Buffer.from(iconSvg(lightColours())), { density: 288 })
        .resize(32, 32)
        .png()
        .toBuffer(),
    ),
    { headers: { 'Content-Type': 'image/png' } },
  );
