import { ImageResponse } from 'next/og';
import { getAllQuestionParams, resolveQuestion } from '@/lib/content';

export const dynamicParams = false;
export const alt = 'dev-interview-qa interview question card';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export function generateStaticParams() {
  return getAllQuestionParams();
}

interface OgImageProps {
  params: Promise<{ locale: string; track: string; category: string; slug: string }>;
}

export default async function QuestionOgImage({ params }: OgImageProps) {
  const { locale, track, category, slug } = await params;
  const question = resolveQuestion(locale, track, category, slug);
  const title = question?.frontmatter.title ?? 'dev-interview-qa';
  const trackLabel = question ? `${question.track.title.en} · ${question.category.title.en}` : '';
  const levelLabel = question ? question.meta.level.toUpperCase() : '';

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#000000',
        color: '#ededed',
        padding: '64px',
        border: '1px solid #262626',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 28, fontWeight: 700, color: '#ededed' }}>dev-interview-qa</div>
        {levelLabel ? (
          <div
            style={{
              fontSize: 20,
              color: '#3291ff',
              border: '1px solid #3291ff',
              borderRadius: '999px',
              padding: '6px 18px',
            }}
          >
            {levelLabel}
          </div>
        ) : null}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {trackLabel ? <div style={{ fontSize: 24, color: '#a1a1a1' }}>{trackLabel}</div> : null}
        <div
          style={{
            fontSize: 60,
            fontWeight: 700,
            lineHeight: 1.15,
            color: '#ededed',
          }}
        >
          {title}
        </div>
      </div>

      <div
        style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: '#707070' }}
      >
        <div>MIT Code · CC BY 4.0 Content</div>
        <div>{`/${locale}/${track}/${category}/${slug}`}</div>
      </div>
    </div>,
    { ...size },
  );
}
