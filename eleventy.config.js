import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export default function (eleventyConfig) {
  for (const dir of ['css', 'js', 'images']) {
    eleventyConfig.addPassthroughCopy(`src/${dir}`);
  }

  // Adds ?v=<content hash> so browsers and Cloudflare, which keep CSS and JS for
  // hours, fetch a new copy as soon as the file changes.
  eleventyConfig.addFilter('versioned', (url) => {
    const hash = createHash('sha256').update(readFileSync(`src${url}`)).digest('hex');
    return `${url}?v=${hash.slice(0, 10)}`;
  });

  // Every page uses the shared layout and keeps its .html URL (/about.html, not /about/).
  eleventyConfig.addGlobalData('layout', 'base.njk');
  eleventyConfig.addGlobalData('permalink', '{{ page.filePathStem }}.html');

  return {
    dir: { input: 'src', output: '_site' },
    htmlTemplateEngine: 'njk',
  };
}
