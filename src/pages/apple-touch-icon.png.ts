/**
 * The icon for home screens on iPhone and iPad: 180 × 180, square, because iOS rounds the corners
 * itself and would fill transparent ones with black.
 */
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { iconSvg } from '../lib/icons';
import { lightColours } from '../lib/tokens';

export const GET: APIRoute = async () =>
  new Response(
    new Uint8Array(
      await sharp(Buffer.from(iconSvg(lightColours(), false)), { density: 1620 })
        .resize(180, 180)
        .png()
        .toBuffer(),
    ),
    { headers: { 'Content-Type': 'image/png' } },
  );
