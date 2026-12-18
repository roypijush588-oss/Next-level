import * as cheerio from 'cheerio';

async function performScrapedResearch(query: string, maxResults = 3): Promise<string> {
  try {
    const res = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    });
    const html = await res.text();
    const $ = cheerio.load(html);
    const urls: string[] = [];
    $('.result').each((i, el) => {
      const url = $(el).find('.result__url').attr('href');
      if (url && !url.includes('ad_provider')) {
        if (url.startsWith('//duckduckgo.com/l/?uddg=')) {
          try {
            const actualUrl = decodeURIComponent(url.split('uddg=')[1].split('&')[0]);
            if (urls.length < maxResults) urls.push(actualUrl);
          } catch (e) {}
        }
      }
    });
    console.log("Found URLs:", urls);

    let fullContext = '';
    for (let i = 0; i < urls.length; i++) {
      try {
        const pageRes = await fetch(urls[i], { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } });
        const pageHtml = await pageRes.text();
        const page$ = cheerio.load(pageHtml);
        page$('script, style, nav, footer, iframe, img, noscript, header').remove();
        let text = page$('body').text().replace(/\s+/g, ' ').trim();
        if (text.length > 5000) text = text.substring(0, 5000) + '...';
        fullContext += `\n\n--- Source: ${urls[i]} ---\n${text}\n`;
      } catch (err) {
        console.log("Scrape error for", urls[i], err);
      }
    }
    return fullContext;
  } catch (err) {
    console.error("DDG Search error:", err);
    return "";
  }
}

performScrapedResearch("spacex starship latest news").then(res => console.log(res.length));
