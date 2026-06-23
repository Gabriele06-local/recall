import { describe, it, expect } from 'vitest';
import { validateCreateNote, validateUpdateNote } from '@recall/shared';

describe('validateCreateNote', () => {
  it('passes with valid minimal input', () => {
    const result = validateCreateNote({ content: 'hello' });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('fails with empty content', () => {
    const result = validateCreateNote({ content: '' });
    expect(result.valid).toBe(false);
    expect(result.errors.content).toBeDefined();
  });

  it('fails with missing content', () => {
    const result = validateCreateNote({});
    expect(result.valid).toBe(false);
    expect(result.errors.content).toBeDefined();
  });

  it('fails with non-string content', () => {
    const result = validateCreateNote({ content: 123 });
    expect(result.valid).toBe(false);
  });

  it('passes with tags array', () => {
    const result = validateCreateNote({ content: 'hello', tags: ['work', 'ideas'] });
    expect(result.valid).toBe(true);
  });

  it('fails with non-array tags', () => {
    const result = validateCreateNote({ content: 'hello', tags: 'work' });
    expect(result.valid).toBe(false);
    expect(result.errors.tags).toBeDefined();
  });

  it('fails with non-string tags', () => {
    const result = validateCreateNote({ content: 'hello', tags: [123] });
    expect(result.valid).toBe(false);
    expect(result.errors.tags).toBeDefined();
  });

  it('fails with null', () => {
    const result = validateCreateNote(null);
    expect(result.valid).toBe(false);
  });
});

describe('validateUpdateNote', () => {
  it('passes with content update', () => {
    const result = validateUpdateNote({ content: 'updated content' });
    expect(result.valid).toBe(true);
  });

  it('passes with tags update', () => {
    const result = validateUpdateNote({ tags: ['new-tag'] });
    expect(result.valid).toBe(true);
  });

  it('fails with no fields', () => {
    const result = validateUpdateNote({});
    expect(result.valid).toBe(false);
  });

  it('fails with empty content', () => {
    const result = validateUpdateNote({ content: '' });
    expect(result.valid).toBe(false);
    expect(result.errors.content).toBeDefined();
  });
});
