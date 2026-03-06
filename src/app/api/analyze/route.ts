import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';
import { ANALYSIS_PROMPT } from '@/lib/prompt';
import { scoresToTypeCode } from '@/lib/scoring';
import { AxisScore } from '@/lib/types';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

function generateMockResult() {
  const randomScore = () => {
    const extreme = Math.random() > 0.5;
    const base = extreme ? 70 + Math.random() * 30 : 30 + Math.random() * 40;
    return Math.random() > 0.5 ? Math.round(base) : -Math.round(base);
  };

  const scores: AxisScore = {
    morality: randomScore(),
    thirst: randomScore(),
    intelligence: randomScore(),
    social: randomScore(),
  };

  const typeCode = scoresToTypeCode(scores);

  return {
    scores,
    typeCode,
    reasoning: '[목업 모드] API 키가 설정되지 않아 랜덤 결과를 생성했습니다. .env.local에 유효한 GEMINI_API_KEY를 설정하면 실제 AI 분석이 작동합니다.',
    contentSummary: '[목업 모드] 실제 분석에서는 업로드한 릴스 스크린샷의 콘텐츠를 AI가 분석하여 요약합니다.',
  };
}

export async function POST(request: NextRequest) {
  try {
    const { images } = await request.json() as {
      images: { data: string; mediaType: string }[];
    };

    if (!images || images.length < 3 || images.length > 5) {
      return NextResponse.json(
        { error: '3~5장의 이미지를 업로드해주세요.' },
        { status: 400 }
      );
    }

    // API 키가 없거나 기본값이면 목업 모드
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return NextResponse.json(generateMockResult());
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const contentParts: (
      | { inlineData: { data: string; mimeType: string } }
      | { text: string }
    )[] = [];

    images.forEach((img, i) => {
      contentParts.push({ text: `릴스 스크린샷 ${i + 1}:` });
      contentParts.push({
        inlineData: {
          data: img.data,
          mimeType: img.mediaType,
        },
      });
    });
    contentParts.push({ text: ANALYSIS_PROMPT });

    const result = await model.generateContent(contentParts);
    const responseText = result.response.text();

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: '분석 결과를 파싱할 수 없습니다.' },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(jsonMatch[0]) as {
      scores: AxisScore;
      reasoning: string;
      contentSummary: string;
    };

    const typeCode = scoresToTypeCode(parsed.scores);

    return NextResponse.json({
      scores: parsed.scores,
      typeCode,
      reasoning: parsed.reasoning,
      contentSummary: parsed.contentSummary,
    });
  } catch (error) {
    console.error('Analysis error:', error);

    // API 오류 시에도 목업 폴백
    const mockResult = generateMockResult();
    mockResult.reasoning = '[API 오류 폴백] API 호출에 실패하여 랜덤 결과를 생성했습니다. ' + (error instanceof Error ? error.message : '');
    return NextResponse.json(mockResult);
  }
}
