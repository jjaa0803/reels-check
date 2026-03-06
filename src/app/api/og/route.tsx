import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { TYPE_DATA } from '@/lib/type-data';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  const typeCode = request.nextUrl.searchParams.get('type') || '';
  const typeInfo = TYPE_DATA[typeCode];

  if (!typeInfo) {
    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#0a0a0b',
            color: '#ffffff',
            fontSize: 40,
          }}
        >
          릴스 인격 테스트
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: `linear-gradient(135deg, ${typeInfo.color.primary}, #0a0a0b)`,
          position: 'relative',
        }}
      >
        {/* Accent glow */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `radial-gradient(circle at 50% 30%, ${typeInfo.color.accent}30, transparent 70%)`,
          }}
        />

        {/* Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1,
          }}
        >
          <div
            style={{
              fontSize: 24,
              color: '#ffffff80',
              letterSpacing: '0.2em',
              marginBottom: 16,
            }}
          >
            릴스 인격 유형
          </div>

          <div
            style={{
              fontSize: 96,
              fontWeight: 900,
              color: typeInfo.color.accent,
              letterSpacing: '0.15em',
              marginBottom: 8,
            }}
          >
            {typeCode}
          </div>

          <div
            style={{
              fontSize: 48,
              fontWeight: 700,
              color: typeInfo.color.text,
              marginBottom: 24,
            }}
          >
            {typeInfo.name}
          </div>

          <div
            style={{
              fontSize: 22,
              color: `${typeInfo.color.text}cc`,
              maxWidth: 700,
              textAlign: 'center',
              lineHeight: 1.5,
            }}
          >
            {typeInfo.shortDesc}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            position: 'absolute',
            bottom: 30,
            fontSize: 18,
            color: '#ffffff40',
          }}
        >
          나도 테스트하기 →
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
