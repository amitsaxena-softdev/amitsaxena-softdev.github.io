/**
 * Prepares a portrait for the site: turns it upright (as the camera recorded), crops a centred
 * square, scales it down to at most 800 × 800 pixels and removes all metadata: camera data,
 * GPS location, XMP, IPTC and the colour profile (pixels are converted to sRGB first).
 *
 * Usage: npm run photo -- path/to/photo.jpg
 * The result replaces the photo that src/content/site.yaml names (photo.src).
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { parse } from 'yaml';

/** Largest side of the prepared photo, in pixels. The site shows it at most 320 pixels wide. */
export const MAX_SIZE = 800;

/**
 * Writes a square JPEG without metadata.
 * @param {string} input path of the original photo
 * @param {string} output path of the prepared JPEG
 * @returns {Promise<number>} the side length of the result, in pixels
 */
export async function preparePhoto(input, output) {
  // rotate() without an angle applies the camera's orientation, then forgets it.
  const upright = await sharp(input).rotate().toBuffer({ resolveWithObject: true });
  const size = Math.min(upright.info.width, upright.info.height, MAX_SIZE);
  // sharp writes no metadata unless asked to, so the output has no EXIF, XMP or IPTC.
  await sharp(upright.data)
    .resize(size, size, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(output);
  return size;
}

async function main() {
  const input = process.argv[2];
  if (!input) {
    console.error('Usage: npm run photo -- path/to/photo.jpg');
    process.exit(1);
  }
  const root = fileURLToPath(new URL('../', import.meta.url));
  const site = parse(readFileSync(path.join(root, 'src/content/site.yaml'), 'utf8'));
  const output = path.join(root, 'src/content', site.photo.src);
  const size = await preparePhoto(path.resolve(input), output);
  console.log(`Saved ${path.relative(root, output)}: ${size} × ${size} pixels, metadata removed.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
