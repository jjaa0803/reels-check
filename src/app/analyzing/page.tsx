'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

const PHASES = [
  { text: '릴스를 스캔하는 중...', duration: 2000 },
  { text: '당신의 어둠을 분석 중...', duration: 2000 },
  { text: '도덕성 측정 중...', duration: 1500 },
  { text: '성적 관심도 계산 중...', duration: 1500 },
  { text: '지적 수준 판별 중...', duration: 1500 },
  { text: '인격 유형 확정 중...', duration: 2000 },
];

const MIN_DISPLAY_TIME = 6000;

export default function AnalyzingPage() {
  const [phase, setPhase] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const startTime = useRef(Date.now());
  const apiDone = useRef(false);
  const resultRef = useRef<{ typeCode: string } | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('reels-images');
    if (!stored) {
      router.replace('/upload');
      return;
    }

    const images = JSON.parse(stored);

    fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ images }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || '분석 실패');
        }
        return res.json();
      })
      .then((data) => {
        sessionStorage.setItem('reels-result', JSON.stringify(data));
        resultRef.current = data;
        apiDone.current = true;
      })
      .catch((err) => {
        setError(err.message);
      });
  }, [router]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhase((prev) => {
        if (prev < PHASES.length - 1) return prev + 1;
        return prev;
      });
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const checkDone = setInterval(() => {
      if (apiDone.current && resultRef.current) {
        const elapsed = Date.now() - startTime.current;
        const remaining = Math.max(0, MIN_DISPLAY_TIME - elapsed);

        setTimeout(() => {
          router.push(`/result?type=${resultRef.current!.typeCode}`);
        }, remaining);

        clearInterval(checkDone);
      }
    }, 500);

    return () => clearInterval(checkDone);
  }, [router]);

  if (error) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6">
        <div className="text-center max-w-md">
          <p className="text-red-400 text-lg mb-4">{error}</p>
          <button
            onClick={() => router.push('/upload')}
            className="text-[var(--accent)] underline"
          >
            다시 시도하기
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(124,58,237,0.1)_0%,_transparent_70%)]" />

      <div className="text-center z-10">
        {/* Pulsing ring */}
        <motion.div
          className="w-24 h-24 mx-auto mb-8 rounded-full border-2 border-[var(--accent)]"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5],
            borderColor: ['#ff3366', '#7c3aed', '#ff3366'],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Phase text */}
        <AnimatePresence mode="wait">
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-lg font-medium mb-4"
          >
            {PHASES[phase].text}
          </motion.p>
        </AnimatePresence>

        {/* Progress dots */}
        <div className="flex gap-2 justify-center">
          {PHASES.map((_, i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full"
              animate={{
                backgroundColor: i <= phase ? '#ff3366' : '#2a2a2e',
              }}
              transition={{ duration: 0.3 }}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
