'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TYPE_DATA, AXIS_LABELS } from '@/lib/type-data';
import { AnalysisResult, PersonalityType } from '@/lib/types';
import { scoreToPercentage } from '@/lib/scoring';

export default function ResultContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const typeCode = searchParams.get('type') || '';
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [copied, setCopied] = useState(false);

  const typeInfo: PersonalityType | undefined = TYPE_DATA[typeCode];

  useEffect(() => {
    const stored = sessionStorage.getItem('reels-result');
    if (stored) {
      setResult(JSON.parse(stored));
    }
  }, []);

  if (!typeInfo) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center">
          <p className="text-lg mb-4">유효하지 않은 유형입니다.</p>
          <button
            onClick={() => router.push('/')}
            className="text-[var(--accent)] underline"
          >
            테스트 하러 가기
          </button>
        </div>
      </main>
    );
  }

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/result?type=${typeCode}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/result?type=${typeCode}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `릴스 인격 테스트: ${typeInfo.name}`,
          text: `나의 릴스 인격 유형은 "${typeInfo.name}" (${typeCode})! 너도 해봐!`,
          url,
        });
      } catch {
        // User cancelled share
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <main className="min-h-screen px-6 py-12 flex flex-col items-center">
      <div className="w-full max-w-lg">
        {/* Type Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="rounded-3xl p-8 mb-8 text-center relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${typeInfo.color.primary}, ${typeInfo.color.accent}20)`,
            border: `1px solid ${typeInfo.color.accent}40`,
          }}
        >
          <div
            className="absolute inset-0 opacity-10"
            style={{
              background: `radial-gradient(circle at 50% 0%, ${typeInfo.color.accent}, transparent 70%)`,
            }}
          />
          <div className="relative z-10">
            <p className="text-sm opacity-60 mb-2 tracking-widest">릴스 인격 유형</p>
            <h1
              className="text-5xl sm:text-6xl font-black mb-3 tracking-wider"
              style={{ color: typeInfo.color.accent }}
            >
              {typeCode}
            </h1>
            <h2 className="text-2xl sm:text-3xl font-bold mb-4" style={{ color: typeInfo.color.text }}>
              {typeInfo.name}
            </h2>
            <p className="text-sm opacity-80" style={{ color: typeInfo.color.text }}>
              {typeInfo.shortDesc}
            </p>
          </div>
        </motion.div>

        {/* Axis Breakdown */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[var(--surface)] rounded-2xl p-6 mb-8"
          >
            <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-4">축별 분석</h3>
            {(Object.keys(AXIS_LABELS) as Array<keyof typeof AXIS_LABELS>).map((axis) => {
              const label = AXIS_LABELS[axis];
              const score = result.scores[axis];
              const pct = scoreToPercentage(score);

              return (
                <div key={axis} className="mb-4 last:mb-0">
                  <div className="flex justify-between text-xs mb-1">
                    <span className={score < 0 ? 'text-[var(--accent)] font-bold' : 'text-[var(--text-secondary)]'}>
                      {label.negative}
                    </span>
                    <span className="text-[var(--text-secondary)]">{label.label}</span>
                    <span className={score >= 0 ? 'text-emerald-400 font-bold' : 'text-[var(--text-secondary)]'}>
                      {label.positive}
                    </span>
                  </div>
                  <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden relative">
                    <motion.div
                      className="absolute top-0 h-full rounded-full"
                      style={{
                        left: `${Math.min(pct, 50)}%`,
                        width: `${Math.abs(pct - 50)}%`,
                        backgroundColor: score < 0 ? '#ff3366' : '#34d399',
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.abs(pct - 50)}%` }}
                      transition={{ delay: 0.5, duration: 0.8 }}
                    />
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-[var(--background)] z-10"
                      style={{ left: `${pct}%`, transform: 'translate(-50%, -50%)' }}
                    />
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}

        {/* Description */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-8"
        >
          <h3 className="text-lg font-bold mb-3">당신의 인격 분석</h3>
          {typeInfo.longDesc.split('\n\n').map((paragraph, i) => (
            <p key={i} className="text-[var(--text-secondary)] text-sm leading-relaxed mb-3">
              {paragraph}
            </p>
          ))}

          <div className="mt-4">
            <h4 className="text-sm font-medium mb-2">특성</h4>
            <ul className="space-y-1">
              {typeInfo.traits.map((trait, i) => (
                <li key={i} className="text-[var(--text-secondary)] text-sm flex items-start gap-2">
                  <span className="text-[var(--accent)]">•</span>
                  {trait}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        {/* AI Reasoning */}
        {result?.reasoning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-[var(--surface)] rounded-2xl p-6 mb-8"
          >
            <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-2">AI의 판단 근거</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{result.reasoning}</p>
            {result.contentSummary && (
              <>
                <h4 className="text-sm font-medium text-[var(--text-secondary)] mt-4 mb-2">발견된 콘텐츠</h4>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{result.contentSummary}</p>
              </>
            )}
          </motion.div>
        )}

        {/* Share */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="space-y-3 mb-6"
        >
          <h3 className="text-center text-sm text-[var(--text-secondary)] mb-3">친구한테 공유하기</h3>
          <div className="flex gap-3">
            <button
              onClick={handleShare}
              className="flex-1 bg-[var(--accent)] text-white font-bold py-3 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-transform"
            >
              공유하기
            </button>
            <button
              onClick={handleCopyLink}
              className="flex-1 bg-[var(--surface)] border border-[var(--border)] text-white font-bold py-3 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-transform"
            >
              {copied ? '복사됨!' : '링크 복사'}
            </button>
          </div>
        </motion.div>

        {/* Retry */}
        <button
          onClick={() => {
            sessionStorage.removeItem('reels-images');
            sessionStorage.removeItem('reels-result');
            router.push('/upload');
          }}
          className="w-full text-[var(--text-secondary)] text-sm py-3 hover:text-white transition-colors"
        >
          다시 해보기
        </button>
      </div>
    </main>
  );
}
