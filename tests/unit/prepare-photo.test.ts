/** scripts/prepare-photo.mjs: `npm run photo` makes a square portrait without metadata. */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterAll, describe, expect, test } from 'vitest';
import { MAX_SIZE, preparePhoto } from '../../scripts/prepare-photo.mjs';

const dir = mkdtempSync(path.join(tmpdir(), 'prepare-photo-'));

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

/** A camera-like JPEG: plain colour, with EXIF data and, optionally, a rotation tag. */
async function cameraPhoto(name: string, width: number, height: number, orientation?: number) {
  const file = path.join(dir, name);
  const image = sharp({ create: { width, height, channels: 3, background: '#c08050' } });
  await (orientation ? image.withMetadata({ orientation }) : image)
    .withExif({ IFD0: { Copyright: 'Test', Software: 'Test camera' } })
    .jpeg()
    .toFile(file);
  return file;
}

async function prepared(input: string) {
  const output = path.join(dir, `prepared-${path.basename(input)}`);
  const size = await preparePhoto(input, output);
  return { size, ...(await sharp(output).metadata()) };
}

describe('preparePhoto', () => {
  test('the test photo really has metadata to remove', async () => {
    const { exif } = await sharp(await cameraPhoto('check.jpg', 100, 100)).metadata();
    expect(exif).toBeDefined();
  });

  test('crops a landscape photo to a centred square and removes all metadata', async () => {
    const result = await prepared(await cameraPhoto('landscape.jpg', 1000, 600));
    expect(result).toMatchObject({ size: 600, width: 600, height: 600, format: 'jpeg' });
    expect({ exif: result.exif, xmp: result.xmp, iptc: result.iptc }).toEqual({
      exif: undefined,
      xmp: undefined,
      iptc: undefined,
    });
  });

  test(`scales large photos down to ${MAX_SIZE} pixels`, async () => {
    const result = await prepared(await cameraPhoto('large.jpg', 1200, 1500));
    expect(result).toMatchObject({ width: MAX_SIZE, height: MAX_SIZE });
  });

  test('turns a rotated photo upright and drops the rotation tag', async () => {
    const result = await prepared(await cameraPhoto('rotated.jpg', 900, 500, 6));
    expect(result).toMatchObject({ width: 500, height: 500 });
    expect(result.orientation).toBeUndefined();
  });
});
