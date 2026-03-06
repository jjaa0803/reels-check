export interface AxisScore {
  morality: number;     // -100 ~ +100 (음수=지옥, 양수=천국)
  thirst: number;       // -100 ~ +100 (음수=발정, 양수=금욕)
  intelligence: number; // -100 ~ +100 (음수=뇌사, 양수=현자)
  social: number;       // -100 ~ +100 (음수=관종, 양수=은둔)
}

export interface AnalysisResult {
  scores: AxisScore;
  typeCode: string;
  reasoning: string;
  contentSummary: string;
}

export interface PersonalityType {
  code: string;
  name: string;
  shortDesc: string;
  longDesc: string;
  traits: string[];
  color: {
    primary: string;
    accent: string;
    text: string;
  };
}

export interface UploadedImage {
  file: File;
  preview: string;
  base64: string;
  mediaType: string;
}
