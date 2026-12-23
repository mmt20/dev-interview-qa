import { Database, Layout, Terminal } from 'lucide-react';

interface TrackIconProps {
  track: string;
  className?: string;
}

const ICONS = {
  frontend: Layout,
  backend: Database,
  devops: Terminal,
};

export function TrackIcon({ track, className }: TrackIconProps) {
  const Icon = ICONS[track as keyof typeof ICONS] ?? Layout;
  return <Icon className={className} aria-hidden="true" />;
}
