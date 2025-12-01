import { describe, it, expect } from 'vitest';
import { parseAIResponse } from './parseAIResponse';

describe('parseAIResponse', () => {
  it('parses plain JSON', () => {
    const raw = '{"feedback":"Good job","rating":4}';
    const { parsed } = parseAIResponse(raw);
    expect(parsed.feedback).toBe('Good job');
    expect(parsed.rating).toBe(4);
  });

  it('parses code-fenced JSON', () => {
    const raw = '```json\n{"feedback":"Nice","rating":5}\n```';
    const { parsed } = parseAIResponse(raw);
    expect(parsed.feedback).toBe('Nice');
    expect(parsed.rating).toBe(5);
  });

  it('parses non-strict object style', () => {
    const raw = "Here is my thought:\n{ feedback: \"Helpful, but add details\", rating: 3 }\nThanks";
    const { parsed } = parseAIResponse(raw);
    expect(parsed.feedback).toBe('Helpful, but add details');
    expect(parsed.rating).toBe(3);
  });
});
