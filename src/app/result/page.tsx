import { Suspense } from 'react';
import { Metadata } from 'next';
import { TYPE_DATA } from '@/lib/type-data';
import ResultContent from './result-content';

type Props = {
  searchParams: Promise<{ type?: string }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { type: typeCode } = await searchParams;
  const typeInfo = typeCode ? TYPE_DATA[typeCode] : undefined;

  if (!typeInfo) {
    return {
      title: '릴스 인격 테스트 | 결과',
      description: '인스타그램 릴스 스크린샷으로 알아보는 당신의 숨겨진 인격 유형',
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  return {
    title: `${typeInfo.name} (${typeCode}) | 릴스 인격 테스트`,
    description: typeInfo.shortDesc,
    openGraph: {
      title: `릴스 인격 유형: ${typeInfo.name}`,
      description: `나의 릴스 인격 유형은 "${typeInfo.name}" (${typeCode})! ${typeInfo.shortDesc}`,
      images: [`${baseUrl}/api/og?type=${typeCode}`],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `릴스 인격 유형: ${typeInfo.name}`,
      description: typeInfo.shortDesc,
      images: [`${baseUrl}/api/og?type=${typeCode}`],
    },
  };
}

export default function ResultPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-[var(--text-secondary)]">로딩 중...</p>
      </main>
    }>
      <ResultContent />
    </Suspense>
  );
}
