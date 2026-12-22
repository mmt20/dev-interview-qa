export const TRACK_SLUGS = ['frontend', 'backend', 'devops'] as const;
export type TrackSlug = (typeof TRACK_SLUGS)[number];
