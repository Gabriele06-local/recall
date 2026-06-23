import { describe, it, expect } from 'vitest';
import { fetchLinkMetadata } from '../src/utils/link.js';

describe('link metadata extraction from real sites', () => {
  it('fetches metadata from example.com', async () => {
    const result = await fetchLinkMetadata('https://example.com/');
    expect(result.title).toBeTruthy();
    expect(result.favicon).toBeTruthy();
  }, 15000);

  it('handles redirects', async () => {
    const result = await fetchLinkMetadata('https://httpbin.org/redirect-to?url=https%3A%2F%2Fexample.com');
    expect(result).toBeDefined();
  }, 15000);
});
