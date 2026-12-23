import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0a0a0a',
        border: '6px solid #262626',
        borderRadius: 38,
      }}
    >
      <svg width="112" height="112" viewBox="0 0 24 24" fill="none">
        <path
          d="M8.5 7 4 12l4.5 5"
          stroke="#ededed"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="m14.5 6.5-4 11" stroke="#ededed" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="18.25" cy="15.75" r="2.4" fill="#3291ff" />
      </svg>
    </div>,
    {
      ...size,
    },
  );
}
