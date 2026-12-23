export default function (eleventyConfig) {
  for (const dir of ['css', 'js', 'images']) {
    eleventyConfig.addPassthroughCopy(`src/${dir}`);
  }

  // Every page uses the shared layout and keeps its .html URL (/about.html, not /about/).
  eleventyConfig.addGlobalData('layout', 'base.njk');
  eleventyConfig.addGlobalData('permalink', '{{ page.filePathStem }}.html');

  return {
    dir: { input: 'src', output: '_site' },
    htmlTemplateEngine: 'njk',
  };
}
