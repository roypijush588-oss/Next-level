const cheerio = require('cheerio');
async function scrape(url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const html = await res.text();
    const $ = cheerio.load(html);
    $('script, style, nav, footer, iframe, img').remove();
    const text = $('body').text().replace(/\s+/g, ' ').trim();
    console.log(text.substring(0, 500));
  } catch (e) {
    console.error(e);
  }
}
scrape('https://en.wikipedia.org/wiki/Quantum_computing');
