const WORDS_PER_MINUTE = 200;

/** Estimated minutes to read a post's Markdown/MDX source, counting only its prose. */
export function readingTime(source = '') {
  const words = source
    .replace(/^import .*$/gm, '')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ') // display equations
    .replace(/\$[^$\n]+\$/g, ' x ') // inline math reads as one word
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ') // components and HTML tags
    .replace(/\]\([^)]*\)/g, ']') // link and image URLs
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
