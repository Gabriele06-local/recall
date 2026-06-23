export interface LinkMetadata {
  title: string | null;
  favicon: string | null;
  preview: string | null;
}

export async function fetchLinkMetadata(url: string): Promise<LinkMetadata> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Recall/1.0 (Metadata Fetcher)',
        'Accept': 'text/html',
      },
    });
    clearTimeout(timeout);

    if (!response.ok) {
      return { title: null, favicon: null, preview: null };
    }

    const html = await response.text();
    const urlObj = new URL(url);

    const title = extractTitle(html);
    const favicon = extractFavicon(html, urlObj.origin);
    const preview = extractDescription(html);

    return { title, favicon, preview };
  } catch {
    return { title: null, favicon: null, preview: null };
  }
}

function extractTitle(html: string): string | null {
  const match = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return match ? match[1].trim().slice(0, 500) : null;
}

function extractFavicon(html: string, origin: string): string | null {
  const match = html.match(/<link[^>]*rel=["'](?:shortcut )?icon["'][^>]*href=["']([^"']+)["']/i);
  if (match) {
    const href = match[1];
    if (href.startsWith('http')) return href;
    if (href.startsWith('/')) return `${origin}${href}`;
    return `${origin}/${href}`;
  }
  return `${origin}/favicon.ico`;
}

function extractDescription(html: string): string | null {
  const match = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
  return match ? match[1].trim().slice(0, 500) : null;
}
