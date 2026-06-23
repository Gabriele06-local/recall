import { describe, it, expect } from 'vitest';
import { fetchLinkMetadata } from '../src/utils/link.js';

describe('fetchLinkMetadata', () => {
  it('returns null metadata for invalid URL', async () => {
    const result = await fetchLinkMetadata('https://invalid.localhost.test');
    expect(result).toEqual({ title: null, favicon: null, preview: null });
  }, 10000);

  it('returns null metadata for non-existent domain', async () => {
    const result = await fetchLinkMetadata('https://thissitedoesnotexist99999.com');
    expect(result).toEqual({ title: null, favicon: null, preview: null });
  }, 10000);
});
