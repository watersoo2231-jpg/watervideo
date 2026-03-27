
/**
 * 이미지 생성 서비스 (Higgsfield AI)
 * - Higgsfield AI를 사용한 고품질 이미지 생성
 * - 캐릭터/스타일 참조 이미지 지원
 */

import { CONFIG, ImageModelId } from '../config';
import { generateHiggsfieldImage, getSelectedHiggsfieldModel } from './higgsfieldService';
import { ScriptScene, ReferenceImages } from '../types';
import { getFinalVisualPrompt } from './prompts';

/**
 * 현재 선택된 이미지 모델 가져오기
 */
export function getSelectedImageModel(): ImageModelId {
  return getSelectedHiggsfieldModel();
}

/**
 * 이미지 생성 함수 (Higgsfield AI)
 * - 씬 데이터에서 비주얼 프롬프트 생성 후 Higgsfield 호출
 * - 참조 이미지 지원 (캐릭터/스타일)
 *
 * @param scene - 씬 데이터 (나레이션, 비주얼 프롬프트 등)
 * @param referenceImages - 분리된 참조 이미지 (캐릭터/스타일)
 * @returns base64 인코딩된 이미지 또는 null
 */
export async function generateImage(
  scene: ScriptScene,
  referenceImages: ReferenceImages
): Promise<string | null> {
  const modelId = getSelectedImageModel();
  const hasCharacterRef = referenceImages.character && referenceImages.character.length > 0;
  const hasStyleRef = referenceImages.style && referenceImages.style.length > 0;

  console.log(`[Image Service] 모델: ${modelId}`);
  console.log(`[Image Service] 캐릭터 참조: ${hasCharacterRef ? referenceImages.character.length + '개' : '없음'}`);
  console.log(`[Image Service] 스타일 참조: ${hasStyleRef ? referenceImages.style.length + '개' : '없음'}`);

  // 씬 분석 기반 최종 비주얼 프롬프트 생성
  const visualPrompt = getFinalVisualPrompt(scene, hasCharacterRef, undefined);

  return await generateHiggsfieldImage(visualPrompt, referenceImages);
}
