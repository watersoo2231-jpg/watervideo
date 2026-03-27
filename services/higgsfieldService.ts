
/**
 * Higgsfield AI 이미지 생성 서비스
 * - 고품질 캐릭터 일관성 유지
 * - 캐릭터/스타일 참조 이미지 지원
 * - 텍스트 기반 화풍 설명(stylePrompt) 지원
 *
 * API 엔드포인트: CONFIG.HIGGSFIELD_BASE_URL/v1/image/generate
 * 인증: Authorization: Bearer {apiKey}
 */

import { CONFIG, HIGGSFIELD_STYLE_CATEGORIES, HiggsfieldStyleId, ImageModelId } from '../config';
import { ReferenceImages } from '../types';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// ─────────────────────────────────────────────
// 안전 필터 (민감한 키워드 → 안전한 대체어)
// ─────────────────────────────────────────────
const KEYWORD_ALTERNATIVES: Record<string, string[]> = {
  'x-ray': ['transparent cutaway', 'see-through', 'translucent'],
  'x-ray view': ['transparent cutaway view', 'see-through view', 'cross-section view'],
  'xray': ['transparent', 'see-through', 'translucent'],
  'dissection': ['cross-section', 'cutaway'],
  'anatomy': ['internal structure', 'inner components'],
  'surgical': ['precise', 'detailed'],
  'explosion': ['burst', 'rapid expansion', 'dramatic surge'],
  'bomb': ['impact', 'dramatic event'],
  'crash': ['sharp decline', 'sudden drop'],
  'naked': ['bare', 'exposed', 'uncovered'],
  'blood': ['red liquid', 'crimson'],
  'death': ['end', 'decline', 'fall'],
  'kill': ['eliminate', 'end', 'stop'],
};

function sanitizePrompt(prompt: string, attemptIndex: number = 0): string {
  let sanitized = prompt.toLowerCase();
  let result = prompt;

  for (const [keyword, alternatives] of Object.entries(KEYWORD_ALTERNATIVES)) {
    const regex = new RegExp(keyword, 'gi');
    if (regex.test(sanitized)) {
      const altIndex = attemptIndex % alternatives.length;
      result = result.replace(regex, alternatives[altIndex]);
      sanitized = result.toLowerCase();
    }
  }

  return result;
}

// ─────────────────────────────────────────────
// API 키 관리
// ─────────────────────────────────────────────
export function getHiggsfieldApiKey(): string | null {
  const envKey = import.meta.env?.VITE_HIGGSFIELD_API_KEY;
  if (envKey && envKey.length > 10) return envKey;
  return localStorage.getItem(CONFIG.STORAGE_KEYS.HIGGSFIELD_API_KEY) || null;
}

export function setHiggsfieldApiKey(key: string): void {
  localStorage.setItem(CONFIG.STORAGE_KEYS.HIGGSFIELD_API_KEY, key);
}

// ─────────────────────────────────────────────
// 이미지 모델 선택
// ─────────────────────────────────────────────
export function getSelectedHiggsfieldModel(): ImageModelId {
  const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.IMAGE_MODEL);
  return (saved as ImageModelId) || CONFIG.DEFAULT_IMAGE_MODEL;
}

// ─────────────────────────────────────────────
// 화풍 스타일 관리
// ─────────────────────────────────────────────
export function getSelectedHiggsfieldStyle(): HiggsfieldStyleId {
  const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.HIGGSFIELD_STYLE);
  return (saved as HiggsfieldStyleId) || 'higgsfield-none';
}

export function setSelectedHiggsfieldStyle(id: HiggsfieldStyleId): void {
  localStorage.setItem(CONFIG.STORAGE_KEYS.HIGGSFIELD_STYLE, id);
}

export function getHiggsfieldStylePrompt(): string {
  const styleId = getSelectedHiggsfieldStyle();

  if (styleId === 'higgsfield-none') return '';

  if (styleId === 'higgsfield-custom') {
    return localStorage.getItem(CONFIG.STORAGE_KEYS.HIGGSFIELD_CUSTOM_STYLE) || '';
  }

  for (const category of HIGGSFIELD_STYLE_CATEGORIES) {
    const style = category.styles.find(s => s.id === styleId);
    if (style) return style.prompt;
  }

  return '';
}

// ─────────────────────────────────────────────
// 이미지 URL → base64 변환
// ─────────────────────────────────────────────
async function fetchImageAsBase64(url: string): Promise<string> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// base64 데이터 URL에서 순수 base64 추출
function extractBase64(dataUrl: string): string {
  if (dataUrl.startsWith('data:')) {
    return dataUrl.split(',')[1] || dataUrl;
  }
  return dataUrl;
}

// ─────────────────────────────────────────────
// 메인 이미지 생성 함수
// ─────────────────────────────────────────────
export async function generateHiggsfieldImage(
  visualPrompt: string,
  referenceImages: ReferenceImages,
  apiKey?: string
): Promise<string | null> {
  const key = apiKey || getHiggsfieldApiKey();
  if (!key) {
    console.warn('[Higgsfield] API 키가 없습니다.');
    return null;
  }

  const modelId = getSelectedHiggsfieldModel();
  const MAX_SANITIZE_ATTEMPTS = 3;
  const MAX_RETRY_ATTEMPTS = 3;

  for (let sanitizeAttempt = 0; sanitizeAttempt < MAX_SANITIZE_ATTEMPTS; sanitizeAttempt++) {
    const currentPrompt = sanitizeAttempt === 0
      ? visualPrompt
      : sanitizePrompt(visualPrompt, sanitizeAttempt - 1);

    if (sanitizeAttempt > 0) {
      console.log(`[Higgsfield] 키워드 대체 시도 ${sanitizeAttempt}: 프롬프트 수정됨`);
    }

    // stylePrompt: referenceImages.stylePrompt (커스텀) > 저장된 프리셋 > 없음
    const styleText = referenceImages.stylePrompt?.trim()
      || (referenceImages.style.length === 0 ? getHiggsfieldStylePrompt() : '');

    // 최종 프롬프트 조합
    let finalPrompt = currentPrompt;
    if (styleText) {
      finalPrompt = `${currentPrompt}\n\n[STYLE]\n${styleText}`;
    }

    // 요청 바디 구성
    const body: Record<string, unknown> = {
      prompt: finalPrompt,
      aspect_ratio: '16:9',
      model: modelId,
    };

    // 캐릭터 참조 이미지
    if (referenceImages.character && referenceImages.character.length > 0) {
      body.character_images = referenceImages.character.map(img => extractBase64(img));
      body.character_strength = referenceImages.characterStrength / 100;
    }

    // 스타일 참조 이미지
    if (referenceImages.style && referenceImages.style.length > 0) {
      body.style_images = referenceImages.style.map(img => extractBase64(img));
      body.style_strength = referenceImages.styleStrength / 100;
    }

    // 재시도 루프
    for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
      try {
        console.log(`[Higgsfield] 이미지 생성 시도 ${attempt}/${MAX_RETRY_ATTEMPTS} (sanitize: ${sanitizeAttempt})`);

        const response = await fetch(`${CONFIG.HIGGSFIELD_BASE_URL}/v1/image/generate`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        });

        // 인증 에러 - 재시도 없음
        if (response.status === 401) {
          throw new Error('Higgsfield API 키가 유효하지 않습니다');
        }

        // 요청 형식 에러 - 재시도 없음
        if (response.status === 422) {
          const errText = await response.text();
          console.error('[Higgsfield] 422 요청 형식 오류:', errText);
          throw new Error('Higgsfield 요청 형식 오류');
        }

        // Rate Limit
        if (response.status === 429) {
          const delay = 5000 * attempt;
          console.warn(`[Higgsfield] Rate limit (429). ${delay}ms 대기 후 재시도...`);
          await wait(delay);
          continue;
        }

        // 서버 에러 - 지수 백오프 재시도
        if (response.status >= 500) {
          const delay = 3000 * attempt;
          console.warn(`[Higgsfield] 서버 에러 (${response.status}). ${delay}ms 대기 후 재시도...`);
          await wait(delay);
          continue;
        }

        // Content policy 에러 → sanitize 재시도
        if (response.status === 400) {
          const errText = await response.text();
          if (errText.includes('content') || errText.includes('blocked') || errText.includes('policy')) {
            console.warn('[Higgsfield] Content policy 에러. 프롬프트 수정 후 재시도...');
            break; // sanitize 루프로 이동
          }
          throw new Error(`Higgsfield 요청 오류 (400): ${errText}`);
        }

        if (!response.ok) {
          throw new Error(`Higgsfield API 오류 (${response.status})`);
        }

        const data = await response.json();

        // 응답 형식 처리 (여러 패턴 지원)
        let imageData: string | null = null;

        if (data.image_base64) {
          // base64 직접 반환
          const base64 = data.image_base64.startsWith('data:')
            ? data.image_base64
            : `data:image/png;base64,${data.image_base64}`;
          imageData = base64;
        } else if (data.image_url) {
          // URL → base64 변환
          imageData = await fetchImageAsBase64(data.image_url);
        } else if (data.images && data.images[0]?.url) {
          // images[0].url 패턴
          imageData = await fetchImageAsBase64(data.images[0].url);
        } else if (data.images && data.images[0]?.base64) {
          const b64 = data.images[0].base64;
          imageData = b64.startsWith('data:') ? b64 : `data:image/png;base64,${b64}`;
        } else if (data.output && typeof data.output === 'string') {
          // output 필드 패턴 (일부 API)
          imageData = data.output.startsWith('http')
            ? await fetchImageAsBase64(data.output)
            : `data:image/png;base64,${data.output}`;
        }

        if (!imageData) {
          console.error('[Higgsfield] 응답에 이미지 데이터 없음:', JSON.stringify(data).substring(0, 200));
          throw new Error('응답에 이미지 데이터 없음');
        }

        console.log('[Higgsfield] 이미지 생성 완료');
        return imageData;

      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : String(error);

        // 즉시 throw 에러 (재시도 없음)
        if (
          errMsg.includes('유효하지 않습니다') ||
          errMsg.includes('요청 형식 오류') ||
          errMsg.includes('응답에 이미지 데이터 없음')
        ) {
          throw error;
        }

        // Content policy → sanitize 루프로 이동
        if (errMsg.includes('content') || errMsg.includes('policy') || errMsg.includes('blocked')) {
          console.warn('[Higgsfield] Content policy. sanitize 재시도...');
          break;
        }

        if (attempt < MAX_RETRY_ATTEMPTS) {
          const delay = 3000 * attempt;
          console.warn(`[Higgsfield] 오류 발생 (${errMsg}). ${delay}ms 대기 후 재시도... (${attempt}/${MAX_RETRY_ATTEMPTS})`);
          await wait(delay);
        } else {
          console.error('[Higgsfield] 최대 재시도 횟수 초과:', errMsg);
          throw error;
        }
      }
    }
  }

  console.error('[Higgsfield] 모든 재시도 실패');
  return null;
}

/**
 * Higgsfield 이미지→영상 변환
 * POST https://api.higgsfield.ai/v1/generations
 */
export async function generateHiggsfieldVideo(
  imageBase64OrUrl: string,
  motionPrompt: string,
  apiKey?: string
): Promise<string | null> {
  const key = apiKey || getHiggsfieldApiKey();
  if (!key) {
    console.warn('[Higgsfield] API 키가 설정되지 않았습니다');
    return null;
  }

  try {
    console.log(`[Higgsfield] 영상 생성 시작: "${motionPrompt.slice(0, 50)}..."`);

    // image_url 또는 base64 data URL 준비
    const imageInput = imageBase64OrUrl.startsWith('http')
      ? imageBase64OrUrl
      : `data:image/png;base64,${imageBase64OrUrl}`;

    const requestBody: Record<string, unknown> = {
      task: 'image-to-video',
      input_image: imageInput,
      prompt: motionPrompt,
    };

    const response = await fetch(`${CONFIG.HIGGSFIELD_BASE_URL}/v1/generations`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Higgsfield] 영상 API 에러 (${response.status}):`, errorText.slice(0, 200));
      return null;
    }

    const result = await response.json();
    console.log('[Higgsfield] 영상 응답:', JSON.stringify(result).slice(0, 300));

    // 동기 응답: video_url 또는 url
    const videoUrl: string | null =
      result.video_url ||
      result.url ||
      result.video?.url ||
      result.output?.url ||
      result.results?.videos?.[0]?.url ||
      null;

    if (videoUrl) {
      console.log(`[Higgsfield] 영상 생성 완료: ${videoUrl}`);
      return videoUrl;
    }

    // 비동기 응답: requestId/id 로 폴링
    const requestId: string | null =
      result.requestId ||
      result.id ||
      result.generation_id ||
      null;

    if (requestId) {
      console.log(`[Higgsfield] 비동기 영상 생성 - requestId: ${requestId}`);
      return await pollHiggsfieldVideo(requestId, key);
    }

    console.error('[Higgsfield] 영상 응답에서 URL 또는 requestId를 찾을 수 없음');
    return null;
  } catch (error: any) {
    console.error('[Higgsfield] 영상 생성 실패:', error.message);
    return null;
  }
}

/**
 * Higgsfield 비동기 영상 생성 폴링
 */
async function pollHiggsfieldVideo(
  requestId: string,
  apiKey: string,
  maxAttempts = 30,
  intervalMs = 3000
): Promise<string | null> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    await new Promise(resolve => setTimeout(resolve, intervalMs));

    try {
      // 상태 확인 엔드포인트 (여러 패턴 시도)
      const statusResponse = await fetch(`${CONFIG.HIGGSFIELD_BASE_URL}/v1/generations/${requestId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!statusResponse.ok) {
        console.warn(`[Higgsfield] 폴링 ${attempt}/${maxAttempts} 실패 (${statusResponse.status})`);
        continue;
      }

      const statusResult = await statusResponse.json();
      console.log(`[Higgsfield] 폴링 ${attempt}/${maxAttempts}:`, JSON.stringify(statusResult).slice(0, 200));

      const status = statusResult.status || statusResult.state || '';
      const videoUrl: string | null =
        statusResult.video_url ||
        statusResult.url ||
        statusResult.video?.url ||
        statusResult.output?.url ||
        statusResult.results?.videos?.[0]?.url ||
        null;

      if (videoUrl || status.toLowerCase() === 'succeed' || status.toLowerCase() === 'completed') {
        console.log(`[Higgsfield] 영상 폴링 완료: ${videoUrl}`);
        return videoUrl;
      }

      if (status.toLowerCase() === 'failed' || status.toLowerCase() === 'error') {
        console.error('[Higgsfield] 영상 생성 실패 상태:', statusResult);
        return null;
      }

      console.log(`[Higgsfield] 영상 생성 중... (${status || 'processing'})`);
    } catch (err: any) {
      console.warn(`[Higgsfield] 폴링 ${attempt} 오류:`, err.message);
    }
  }

  console.error('[Higgsfield] 영상 생성 타임아웃 (90초)');
  return null;
}
