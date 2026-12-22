export const SITE_CONFIG = {
  name: 'DevInterview',
  title: 'DevInterview — Technical Interview Q&A',
  description:
    'Open-source, Git-first interview preparation covering Frontend, Backend, and DevOps in English and Arabic.',
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dev-interview-qa.example.com',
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
