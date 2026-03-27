
/**
 * TubeGen AI 전역 설정 파일
 * 보안을 위해 민감한 API 키는 이곳에 직접 입력하지 마세요.
 * 앱 내의 [설정] 메뉴를 통해 입력하면 브라우저에 안전하게 보관됩니다.
 */

// 이미지 생성 모델 목록 (Higgsfield AI)
export const IMAGE_MODELS = [
  {
    id: 'higgsfield-v1',
    name: 'Higgsfield v1',
    provider: 'Higgsfield AI',
    pricePerImage: 0.04,
    description: '고품질 캐릭터 일관성, 참조 이미지 지원',
    speed: '보통'
  },
  {
    id: 'higgsfield-v2',
    name: 'Higgsfield v2',
    provider: 'Higgsfield AI',
    pricePerImage: 0.05,
    description: '최신 모델, 향상된 캐릭터 일관성',
    speed: '보통'
  },
] as const;

export type ImageModelId = typeof IMAGE_MODELS[number]['id'];

// Higgsfield 전용 스타일 카테고리 (기존 3가지 + 신규 7가지 = 총 10가지)
export const HIGGSFIELD_STYLE_CATEGORIES = [
  {
    id: 'illustration',
    name: '일러스트',
    styles: [
      {
        id: 'hf-crayon',
        name: '크레용 (기본)',
        prompt: 'Hand-drawn crayon and colored pencil illustration style, waxy texture with rough organic strokes, warm nostalgic colors, childlike charm with innocent atmosphere, visible pencil texture on outlines and fills, soft analog warmth, 2D flat composition'
      },
      {
        id: 'hf-watercolor',
        name: '수채화',
        prompt: 'Soft watercolor illustration style, gentle hand-drawn aesthetic, warm color palette by default, simple stick figure with white circle head and thin black line body, organic brush strokes with paint bleeding effects, soft diffused edges, analog texture'
      },
      {
        id: 'hf-korea-cartoon',
        name: '한국 경제 카툰',
        prompt: 'Korean economic cartoon style, digital illustration with clean bold black outlines, cel-shaded flat coloring, simple rounded stick figure character (white circle head, dot eyes), strong color contrasts with golden warm highlights vs cool gray tones, Korean text integration, modern webtoon infographic aesthetic, professional news graphic feel, dramatic lighting with sparkles and glow effects, 16:9 cinematic composition'
      },
      {
        id: 'hf-anime',
        name: '애니메이션',
        prompt: 'Anime art style, clean line art, vibrant colors, expressive characters, dynamic composition, studio quality animation cel'
      },
    ]
  },
  {
    id: 'cinematic',
    name: '시네마틱',
    styles: [
      {
        id: 'hf-cinematic-dark',
        name: '다크 시네마',
        prompt: 'Cinematic dark atmosphere, dramatic shadows, high contrast, film noir aesthetic, 35mm lens bokeh, ultra-realistic photography style'
      },
      {
        id: 'hf-cinematic-epic',
        name: '에픽 시네마',
        prompt: 'Epic cinematic style, sweeping landscapes, golden hour lighting, anamorphic lens flare, blockbuster movie quality, wide angle composition'
      },
    ]
  },
  {
    id: 'artistic',
    name: '아트',
    styles: [
      {
        id: 'hf-cyberpunk',
        name: '사이버펑크',
        prompt: 'Cyberpunk aesthetic, neon lights, dark futuristic city, holographic interfaces, rain-slicked streets, high-tech low-life atmosphere, vivid electric colors'
      },
      {
        id: 'hf-ancient-mural',
        name: '고대 벽화',
        prompt: 'Ancient mural painting style, cave art aesthetic, ochre and earth tones, primitive symbolic forms, textured stone background, historical illustration'
      },
      {
        id: 'hf-oil-painting',
        name: '유화',
        prompt: 'Classical oil painting style, rich impasto texture, dramatic chiaroscuro lighting, old masters technique, museum quality fine art'
      },
    ]
  },
  {
    id: 'infographic',
    name: '인포그래픽',
    styles: [
      {
        id: 'hf-flat-design',
        name: '플랫 디자인',
        prompt: 'Modern flat design illustration, clean geometric shapes, bold solid colors, minimalist composition, corporate infographic style, professional business visual'
      },
    ]
  }
] as const;

export type HiggsfieldStyleId = typeof HIGGSFIELD_STYLE_CATEGORIES[number]['styles'][number]['id'] | 'higgsfield-custom' | 'higgsfield-none';

// 가격 정보 (USD)
export const PRICING = {
  // 환율 (USD → KRW)
  USD_TO_KRW: 1450,

  // 이미지 생성 (Higgsfield AI)
  IMAGE: {
    'higgsfield-v1': 0.04,
    'higgsfield-v2': 0.05,
  },
  // TTS (ElevenLabs) - 글자당 가격
  TTS: {
    perCharacter: 0.00003,  // 약 $0.03/1000자 (추정)
  },
  // 영상 생성 (PixVerse)
  VIDEO: {
    perVideo: 0.15,  // $0.15/영상 (Higgsfield)
  }
} as const;

// USD를 KRW로 변환
export function toKRW(usd: number): number {
  return Math.round(usd * PRICING.USD_TO_KRW);
}

// KRW 포맷 (예: 1,234원)
export function formatKRW(usd: number): string {
  const krw = toKRW(usd);
  return krw.toLocaleString('ko-KR') + '원';
}

// ElevenLabs 자막(타임스탬프) 지원 모델 목록
export const ELEVENLABS_MODELS = [
  { id: 'eleven_multilingual_v2', name: 'Multilingual v2', description: '다국어 29개, 고품질 (기본값)', supportsTimestamp: true },
  { id: 'eleven_v3', name: 'Eleven v3', description: '최신 모델, 70개 언어, 고표현력', supportsTimestamp: true },
  { id: 'eleven_turbo_v2_5', name: 'Turbo v2.5', description: '빠른 속도, 32개 언어', supportsTimestamp: true },
  { id: 'eleven_flash_v2_5', name: 'Flash v2.5', description: '초고속 ~75ms, 32개 언어', supportsTimestamp: true },
  { id: 'eleven_turbo_v2', name: 'Turbo v2', description: '빠른 속도, 영어 최적화', supportsTimestamp: true },
  { id: 'eleven_monolingual_v1', name: 'Monolingual v1', description: '영어 전용 (레거시)', supportsTimestamp: false },
] as const;

export type ElevenLabsModelId = typeof ELEVENLABS_MODELS[number]['id'];

// ElevenLabs 안정적인 음성 목록 (긴 텍스트에도 에러 없음)
// 미리듣기는 API Key를 사용해 "테스트 목소리입니다" 문구로 생성됨
export const ELEVENLABS_DEFAULT_VOICES = [
  // 여성 음성 (Female) - 안정성 검증된 음성만
  { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel', gender: 'female' as const, accent: 'American', description: '⭐ 가장 안정적, 나레이션 최적화, 긴 텍스트 OK' },
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella', gender: 'female' as const, accent: 'American', description: '부드럽고 친근함, 대화형 콘텐츠에 적합' },
  { id: 'XB0fDUnXU5powFXDhCwa', name: 'Charlotte', gender: 'female' as const, accent: 'British', description: '세련된 영국식, 고급스러운 나레이션' },
  // 남성 음성 (Male) - 안정성 검증된 음성만
  { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam', gender: 'male' as const, accent: 'American', description: '⭐ 가장 안정적, 뉴스/다큐 스타일, 긴 텍스트 OK' },
  { id: 'TxGEqnHWrfWFTfGW9XjX', name: 'Josh', gender: 'male' as const, accent: 'American', description: '젊고 역동적, 유튜브/엔터테인먼트에 적합' },
  { id: 'yoZ06aMxZJJ28mfd3POQ', name: 'Sam', gender: 'male' as const, accent: 'American', description: '차분하고 신뢰감, 교육/설명 콘텐츠에 적합' },
] as const;

// 기본 음성 타입 정의
export type ElevenLabsDefaultVoice = typeof ELEVENLABS_DEFAULT_VOICES[number];
export type VoiceGender = 'male' | 'female';

export const CONFIG = {
  // 기본 설정값들 (키 제외)
  DEFAULT_VOICE_ID: "21m00Tcm4TlvDq8ikWAM",  // Rachel - 기본 음성 목록에 포함된 유효한 ID
  DEFAULT_ELEVENLABS_MODEL: "eleven_multilingual_v2" as ElevenLabsModelId,
  DEFAULT_IMAGE_MODEL: "higgsfield-v1" as ImageModelId,
  VIDEO_WIDTH: 1280,
  VIDEO_HEIGHT: 720,

  // Higgsfield AI API 베이스 URL (엔드포인트 변경 시 여기만 수정)
  HIGGSFIELD_BASE_URL: 'https://api.higgsfield.ai',

  // 로컬 스토리지 키 이름 (내부 관리용)
  STORAGE_KEYS: {
    ELEVENLABS_API_KEY: 'tubegen_el_key',
    ELEVENLABS_VOICE_ID: 'tubegen_el_voice',
    ELEVENLABS_MODEL: 'tubegen_el_model',
    IMAGE_MODEL: 'tubegen_image_model',
    // Higgsfield 전용 설정
    HIGGSFIELD_API_KEY: 'tubegen_hf_key',
    HIGGSFIELD_STYLE: 'tubegen_hf_style',
    HIGGSFIELD_CUSTOM_STYLE: 'tubegen_hf_custom_style',
    PROJECTS: 'tubegen_projects'
  },

  // 애니메이션 설정
  ANIMATION: {
    ENABLED_SCENES: 10,      // 앞 N개 씬을 애니메이션으로 변환
    VIDEO_DURATION: 5        // 생성 영상 길이 (초) - PixVerse v5.5
  }
};
