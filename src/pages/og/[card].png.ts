/**
 * Link preview images (Open Graph), one per page that has its own: the home page and each
 * project. Pages without one use the home page's. Drawn by src/lib/og.ts when the site is built.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { renderCard, type Card } from '../../lib/og';
import { getProjects, getSite } from '../../lib/site';
import { projectUrl } from '../../lib/urls';

export const getStaticPaths = (async () => {
  const [site, projects] = await Promise.all([getSite(), getProjects()]);
  const host = new URL(import.meta.env.SITE).host;
  const home: Card = {
    label: site.hero.eyebrow,
    title: site.name,
    text: site.hero.headline,
    address: host,
  };
  return [
    { params: { card: 'home' }, props: home },
    ...projects.map(({ id, data }) => ({
      params: { card: id },
      props: {
        label: site.name,
        title: data.title,
        text: data.summary,
        address: `${host}${projectUrl(id)}`,
      },
    })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute<Card> = async ({ props }) =>
  new Response(new Uint8Array(await renderCard(props)), {
    headers: { 'Content-Type': 'image/png' },
  });
