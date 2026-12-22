const DEFAULT_SITE_URL = 'https://dev-interview-qa.example.com';

export interface SiteUrlEnv {
  NEXT_PUBLIC_SITE_URL?: string | undefined;
  RENDER_EXTERNAL_URL?: string | undefined;
  VERCEL_PROJECT_PRODUCTION_URL?: string | undefined;
  VERCEL_URL?: string | undefined;
}

function normalizeBaseUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function resolveSiteBaseUrl(env?: SiteUrlEnv): string {
  const candidates = env
    ? [
        env.NEXT_PUBLIC_SITE_URL,
        env.RENDER_EXTERNAL_URL,
        env.VERCEL_PROJECT_PRODUCTION_URL,
        env.VERCEL_URL,
      ]
    : [
        process.env.NEXT_PUBLIC_SITE_URL,
        process.env.RENDER_EXTERNAL_URL,
        process.env.VERCEL_PROJECT_PRODUCTION_URL,
        process.env.VERCEL_URL,
      ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return normalizeBaseUrl(candidate);
    }
  }

  return DEFAULT_SITE_URL;
}

export const SITE_CONFIG = {
  name: 'DevInterview',
  title: 'DevInterview — Technical Interview Q&A',
  description:
    'Open-source, Git-first interview preparation covering Frontend, Backend, and DevOps in English and Arabic.',
  baseUrl: resolveSiteBaseUrl(),
  licenses: {
    code: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
    content: {
      name: 'CC BY 4.0',
      url: 'https://creativecommons.org/licenses/by/4.0/',
    },
  },
} as const;
