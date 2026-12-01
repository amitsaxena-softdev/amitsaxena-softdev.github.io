/** The favicon, drawn from the colour tokens (src/lib/icons.ts). */
import type { APIRoute } from 'astro';
import { iconSvg } from '../lib/icons';
import { lightColours } from '../lib/tokens';

export const GET: APIRoute = () =>
  new Response(iconSvg(lightColours()), { headers: { 'Content-Type': 'image/svg+xml' } });
