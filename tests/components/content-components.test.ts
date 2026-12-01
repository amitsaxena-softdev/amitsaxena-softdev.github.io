/** Components that show content: sections, jobs and degrees, skills, and the email button. */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import * as cheerio from 'cheerio';
import { beforeAll, describe, expect, test } from 'vitest';
import EmailReveal from '../../src/components/EmailReveal.astro';
import EntryList from '../../src/components/EntryList.astro';
import Section from '../../src/components/Section.astro';
import SkillGroups from '../../src/components/SkillGroups.astro';
import { encodeAddress } from '../../src/lib/email';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

const text = ($element: { text(): string }) => $element.text().replace(/\s+/g, ' ').trim();

describe('Section', () => {
  test('shows its number and is labelled by its heading', async () => {
    const $ = cheerio.load(
      await container.renderToString(Section, {
        props: { id: 'work', number: 3, title: 'Work' },
        slots: { default: '<p>Body</p>' },
      }),
    );
    expect($('section#work').attr('aria-labelledby')).toBe('work-title');
    expect(text($('h2#work-title'))).toBe('Work');
    expect(text($('.label'))).toBe('03');
    expect($('.label').attr('aria-hidden')).toBe('true');
    expect(text($('.section__body'))).toBe('Body');
  });
});

describe('EntryList', () => {
  const entries = [
    {
      title: 'Tester',
      organisation: 'Example GmbH',
      location: 'Berlin, Germany',
      start: '2025-10',
      endText: 'present',
      points: ['Tested things', 'Wrote reports'],
    },
    {
      title: 'Intern',
      organisation: 'Sample AG',
      location: 'Hamburg, Germany',
      start: '2024-07',
      end: '2024-09',
      points: ['Learned the trade'],
    },
  ];

  test('lists the entries in the given order, each with a heading', async () => {
    const $ = cheerio.load(await container.renderToString(EntryList, { props: { entries } }));
    expect(
      $('ol > li h3')
        .toArray()
        .map((heading) => text($(heading))),
    ).toEqual(['Tester', 'Intern']);
  });

  test('shows where, when (with machine-readable dates) and the points', async () => {
    const $ = cheerio.load(await container.renderToString(EntryList, { props: { entries } }));
    const [current, past] = $('ol > li')
      .toArray()
      .map((item) => $(item));
    expect(text(current?.find('.entry__where') ?? $())).toBe('Example GmbH, Berlin, Germany');
    expect(text(current?.find('.entry__when') ?? $())).toBe('Oct 2025 – present');
    expect(current?.find('.entry__points li')).toHaveLength(2);
    expect(text(past?.find('.entry__when') ?? $())).toBe('Jul 2024 – Sep 2024');
    expect(
      past
        ?.find('time')
        .toArray()
        .map((time) => $(time).attr('datetime')),
    ).toEqual(['2024-07', '2024-09']);
  });
});

describe('SkillGroups', () => {
  test('is a definition list with one list of skills per group', async () => {
    const $ = cheerio.load(
      await container.renderToString(SkillGroups, {
        props: {
          groups: [
            { name: 'Group A', items: ['One', 'Two'] },
            { name: 'Group B', items: ['Three'] },
          ],
        },
      }),
    );
    expect(
      $('dl dt')
        .toArray()
        .map((term) => text($(term))),
    ).toEqual(['Group A', 'Group B']);
    expect(
      $('dl dd')
        .first()
        .find('li')
        .toArray()
        .map((item) => text($(item))),
    ).toEqual(['One', 'Two']);
  });
});

describe('EmailReveal', () => {
  const encoded = encodeAddress('someone', 'example.com');
  const render = async () => {
    const $ = cheerio.load(
      await container.renderToString(EmailReveal, {
        props: { encoded, label: 'Show the address', noScript: 'Turn on scripts' },
      }),
    );
    $('script').remove();
    return $;
  };

  test('carries the address only in encoded form', async () => {
    const $ = await render();
    expect($.html()).not.toContain('@');
    expect($('[data-email]').attr('data-email')).toBe(encoded);
  });

  test('offers a button, and a note for browsers that run no scripts', async () => {
    const $ = await render();
    expect($('[data-email] button').attr('type')).toBe('button');
    expect(text($('[data-email] button'))).toBe('Show the address');
    expect($('noscript').text()).toContain('Turn on scripts');
  });
});
