import { describe, it, expect } from 'vitest';
import { isUrl, extractDomain } from '@recall/shared';

describe('URL detection', () => {
  it('detects valid http URLs', () => {
    expect(isUrl('https://example.com')).toBe(true);
    expect(isUrl('http://example.com/path?q=1')).toBe(true);
  });

  it('rejects plain text', () => {
    expect(isUrl('hello world')).toBe(false);
    expect(isUrl('just some text')).toBe(false);
  });

  it('rejects invalid URLs', () => {
    expect(isUrl('not-a-url')).toBe(false);
    expect(isUrl('')).toBe(false);
  });

  it('detects https URLs', () => {
    expect(isUrl('https://github.com/user/repo')).toBe(true);
  });
});

describe('domain extraction', () => {
  it('extracts hostname from URL', () => {
    expect(extractDomain('https://www.example.com/path')).toBe('www.example.com');
  });

  it('handles URLs without protocol', () => {
    expect(extractDomain('example.com')).toBe('example.com');
  });
});
