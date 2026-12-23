import { describe, expect, it, vi } from 'vitest';
import {
  checkSingleUrl,
  classifyHttpStatus,
  extractUniqueReferenceUrls,
  runLinkAudit,
} from '@/lib/content/link-check.core';

function mockResponse(status: number): Response {
  return new Response(null, { status });
}

describe('extractUniqueReferenceUrls', () => {
  it('deduplicates URLs across questions and sorts both URLs and question IDs', () => {
    const targets = extractUniqueReferenceUrls([
      {
        id: 'fe-js-closure',
        meta: {
          references: [
            { url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures' },
            { url: '  https://tc39.es/ecma262/  ' },
          ],
        },
      },
      {
        id: 'be-http-caching',
        meta: {
          references: [
            { url: 'https://tc39.es/ecma262/' },
            { url: 'https://www.rfc-editor.org/rfc/rfc9110' },
          ],
        },
      },
      {
        id: 'do-k8s-probes',
        meta: {
          references: [{ url: 'https://tc39.es/ecma262/' }, { url: '   ' }],
        },
      },
    ]);

    expect(targets).toEqual([
      {
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures',
        questionIds: ['fe-js-closure'],
      },
      {
        url: 'https://tc39.es/ecma262/',
        questionIds: ['be-http-caching', 'do-k8s-probes', 'fe-js-closure'],
      },
      {
        url: 'https://www.rfc-editor.org/rfc/rfc9110',
        questionIds: ['be-http-caching'],
      },
    ]);
  });
});

describe('classifyHttpStatus', () => {
  it('classifies 2xx-3xx as ok, auth/method/rate-limit codes as warn, and others as broken', () => {
    expect(classifyHttpStatus(200)).toBe('ok');
    expect(classifyHttpStatus(204)).toBe('ok');
    expect(classifyHttpStatus(301)).toBe('ok');
    expect(classifyHttpStatus(399)).toBe('ok');

    expect(classifyHttpStatus(401)).toBe('warn');
    expect(classifyHttpStatus(403)).toBe('warn');
    expect(classifyHttpStatus(405)).toBe('warn');
    expect(classifyHttpStatus(429)).toBe('warn');

    expect(classifyHttpStatus(400)).toBe('broken');
    expect(classifyHttpStatus(404)).toBe('broken');
    expect(classifyHttpStatus(410)).toBe('broken');
    expect(classifyHttpStatus(500)).toBe('broken');
    expect(classifyHttpStatus(503)).toBe('broken');
  });
});

describe('checkSingleUrl', () => {
  it.each([403, 405, 501])('falls back from HEAD to GET when HEAD returns %i', async (status) => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(mockResponse(status))
      .mockResolvedValueOnce(mockResponse(200));

    const result = await checkSingleUrl('https://example.com/docs', fetchImpl);

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(fetchImpl.mock.calls[0]?.[1]?.method).toBe('HEAD');
    expect(fetchImpl.mock.calls[1]?.[1]?.method).toBe('GET');
    expect(result).toEqual({
      url: 'https://example.com/docs',
      status: 200,
      method: 'GET',
      classification: 'ok',
      attempts: 2,
    });
  });

  it('retries once on transient 5xx and succeeds when the retry returns 200', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(mockResponse(503))
      .mockResolvedValueOnce(mockResponse(200));

    const result = await checkSingleUrl('https://example.com/flaky', fetchImpl);

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(result).toMatchObject({
      status: 200,
      classification: 'ok',
      attempts: 2,
    });
  });

  it('retries once on network error and reports broken if retry also fails', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new Error('socket hang up'))
      .mockRejectedValueOnce(new Error('ECONNRESET'));

    const result = await checkSingleUrl('https://example.com/down', fetchImpl);

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(result).toMatchObject({
      status: null,
      classification: 'broken',
      attempts: 2,
      error: 'ECONNRESET',
    });
  });

  it('recovers when a network error is followed by a 200 response', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new Error('temporary timeout'))
      .mockResolvedValueOnce(mockResponse(200));

    const result = await checkSingleUrl('https://example.com/slow', fetchImpl);

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(result).toMatchObject({
      status: 200,
      classification: 'ok',
      attempts: 2,
    });
  });
});

describe('runLinkAudit', () => {
  it('aggregates ok, warned, and broken results accurately', async () => {
    const fetchImpl = vi.fn<typeof fetch>(async (input, init) => {
      const url = String(input);
      if (url.endsWith('/ok')) return mockResponse(200);
      if (url.endsWith('/warn')) return mockResponse(init?.method === 'HEAD' ? 403 : 429);
      return mockResponse(404);
    });

    const summary = await runLinkAudit(
      [
        { url: 'https://example.com/ok', questionIds: ['fe-js-a'] },
        { url: 'https://example.com/warn', questionIds: ['be-http-b'] },
        { url: 'https://example.com/broken', questionIds: ['do-ci-c'] },
      ],
      { fetchImpl, concurrency: 2, timeoutMs: 5_000 },
    );

    expect(summary.total).toBe(3);
    expect(summary.ok).toBe(1);
    expect(summary.warned).toBe(1);
    expect(summary.broken).toBe(1);
    expect(summary.results.map((r) => r.classification)).toEqual(['ok', 'warn', 'broken']);
    expect(summary.results.map((r) => r.questionIds)).toEqual([
      ['fe-js-a'],
      ['be-http-b'],
      ['do-ci-c'],
    ]);
  });
});
