import { describe, expect, it } from 'vitest';
import { resolveSiteBaseUrl } from '@/config/site';

describe('resolveSiteBaseUrl', () => {
  it('prioritizes NEXT_PUBLIC_SITE_URL over platform URLs', () => {
    expect(
      resolveSiteBaseUrl({
        NEXT_PUBLIC_SITE_URL: 'https://docs.example.org/',
        RENDER_EXTERNAL_URL: 'https://dev-interview-qa.onrender.com',
        VERCEL_PROJECT_PRODUCTION_URL: 'dev-interview-qa.vercel.app',
        VERCEL_URL: 'dev-interview-qa-git-main.vercel.app',
      }),
    ).toBe('https://docs.example.org');
  });

  it('falls back to RENDER_EXTERNAL_URL when NEXT_PUBLIC_SITE_URL is unset or blank', () => {
    expect(
      resolveSiteBaseUrl({
        NEXT_PUBLIC_SITE_URL: '   ',
        RENDER_EXTERNAL_URL: 'https://dev-interview-qa.onrender.com///',
        VERCEL_PROJECT_PRODUCTION_URL: 'dev-interview-qa.vercel.app',
      }),
    ).toBe('https://dev-interview-qa.onrender.com');
  });

  it('falls back to VERCEL_PROJECT_PRODUCTION_URL then VERCEL_URL and prepends https://', () => {
    expect(
      resolveSiteBaseUrl({
        VERCEL_PROJECT_PRODUCTION_URL: 'dev-interview-qa.vercel.app/',
        VERCEL_URL: 'preview-123.vercel.app',
      }),
    ).toBe('https://dev-interview-qa.vercel.app');

    expect(
      resolveSiteBaseUrl({
        VERCEL_URL: 'preview-123.vercel.app',
      }),
    ).toBe('https://preview-123.vercel.app');
  });

  it('strips trailing slashes and falls back to the default placeholder URL', () => {
    expect(resolveSiteBaseUrl({ NEXT_PUBLIC_SITE_URL: 'http://localhost:3000/' })).toBe(
      'http://localhost:3000',
    );
    expect(resolveSiteBaseUrl({})).toBe('https://dev-interview-qa.example.com');
  });
});
