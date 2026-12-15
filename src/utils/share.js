export async function shareCafe(cafe, url, browser = navigator) {
  if (browser.share) {
    try {
      await browser.share({ title: cafe.name + ' — CebuCafe Finder', text: cafe.description, url });
      return '';
    } catch (error) {
      if (error.name === 'AbortError') return '';
    }
  }
  try {
    await browser.clipboard.writeText(url);
    return 'Link copied to clipboard.';
  } catch {
    return 'Sharing is unavailable. Copy the link below.';
  }
}
