'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,51,102,0.15)_0%,_transparent_70%)]" />

      <motion.div
        className="text-center z-10 max-w-lg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <motion.p
          className="text-[var(--accent)] text-sm font-medium tracking-widest uppercase mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Algorithm Personality Test
        </motion.p>

        <motion.h1
          className="text-4xl sm:text-5xl font-bold leading-tight mb-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          당신의 릴스는
          <br />
          <span className="text-[var(--accent)]">거짓말을 하지 않는다</span>
        </motion.h1>

        <motion.p
          className="text-[var(--text-secondary)] text-base sm:text-lg mb-10 leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          릴스 추천 스크린샷 3~5장으로
          <br />
          당신의 진짜 인격을 까발립니다
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.0, type: 'spring', stiffness: 200 }}
        >
          <Link
            href="/upload"
            className="inline-block bg-[var(--accent)] hover:bg-[var(--accent)]/90 text-white font-bold text-lg px-10 py-4 rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,51,102,0.3)]"
          >
            인격 테스트 시작하기
          </Link>
        </motion.div>

        <motion.p
          className="text-[var(--text-secondary)] opacity-50 text-xs mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 1.5 }}
        >
          * 이 테스트는 재미를 위한 것이며 실제 심리 진단이 아닙니다
        </motion.p>
      </motion.div>
    </main>
  );
}
