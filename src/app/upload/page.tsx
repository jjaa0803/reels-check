'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

interface ImageFile {
  file: File;
  preview: string;
}

export default function UploadPage() {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const addFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const validFiles: ImageFile[] = [];

    for (const file of fileArray) {
      if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
        setError('JPEG, PNG, WebP 이미지만 업로드 가능합니다.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('파일 크기는 5MB 이하여야 합니다.');
        return;
      }
      validFiles.push({ file, preview: URL.createObjectURL(file) });
    }

    setImages(prev => {
      const combined = [...prev, ...validFiles];
      if (combined.length > 5) {
        setError('최대 5장까지 업로드할 수 있습니다.');
        return prev;
      }
      setError(null);
      return combined;
    });
  }, []);

  const removeImage = (index: number) => {
    setImages(prev => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
    setError(null);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async () => {
    if (images.length < 3) {
      setError('최소 3장의 스크린샷을 업로드해주세요.');
      return;
    }

    setIsConverting(true);
    try {
      const imageData = await Promise.all(
        images.map(async (img) => ({
          data: await fileToBase64(img.file),
          mediaType: img.file.type,
        }))
      );

      sessionStorage.setItem('reels-images', JSON.stringify(imageData));
      router.push('/analyzing');
    } catch {
      setError('이미지 처리 중 오류가 발생했습니다.');
      setIsConverting(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-12">
      <motion.div
        className="w-full max-w-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold mb-2">릴스 스크린샷 업로드</h1>
        <p className="text-[var(--text-secondary)] text-sm mb-8">
          인스타그램 &gt; 릴스 탭 &gt; 추천 피드를 스크린샷 찍어주세요 (3~5장)
        </p>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-[var(--border)] rounded-2xl p-8 text-center cursor-pointer hover:border-[var(--accent)] transition-colors mb-6"
        >
          <div className="text-4xl mb-3">📱</div>
          <p className="text-sm text-[var(--text-secondary)]">
            클릭하거나 이미지를 드래그하세요
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1 opacity-60">
            JPEG, PNG, WebP · 최대 5MB
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => e.target.files && addFiles(e.target.files)}
            className="hidden"
          />
        </div>

        {/* Preview Grid */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <AnimatePresence>
            {images.map((img, i) => (
              <motion.div
                key={img.preview}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="relative aspect-[9/16] rounded-xl overflow-hidden bg-[var(--surface)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.preview}
                  alt={`스크린샷 ${i + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage(i);
                  }}
                  className="absolute top-1 right-1 w-6 h-6 bg-black/70 rounded-full flex items-center justify-center text-white text-xs hover:bg-red-500 transition-colors"
                >
                  ✕
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Empty Slots */}
          {Array.from({ length: Math.max(0, 3 - images.length) }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="aspect-[9/16] rounded-xl border border-dashed border-[var(--border)] flex items-center justify-center"
            >
              <span className="text-[var(--text-secondary)] text-xs opacity-40">
                {images.length + i + 1}
              </span>
            </div>
          ))}
        </div>

        {/* Status */}
        <p className="text-sm text-[var(--text-secondary)] text-center mb-4">
          {images.length}/5장 업로드됨
          {images.length < 3 && ` (최소 ${3 - images.length}장 더 필요)`}
        </p>

        {/* Error */}
        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-red-400 text-sm text-center mb-4"
          >
            {error}
          </motion.p>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={images.length < 3 || isConverting}
          className="w-full bg-[var(--accent)] disabled:opacity-30 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          {isConverting ? '이미지 처리 중...' : '분석 시작'}
        </button>
      </motion.div>
    </main>
  );
}
