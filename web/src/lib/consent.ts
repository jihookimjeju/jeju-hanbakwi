// 개인정보 수집 · 이용 동의의 순수 함수. 화면 없이 테스트합니다. (서버 약속: docs/api.md 의 /consent)
import type { KeyStorage } from "./aiKey";
import { PRIVACY_VERSION } from "./privacy";

/** GET · POST /consent 의 응답 */
export interface ConsentStatus {
  version: string;
  agreed: boolean;
  agreed_at: string | null;
}

/** 필수 항목 둘이 모두 체크돼야 동의할 수 있어요. */
export function canAgree(privacy: boolean, age14: boolean): boolean {
  return privacy && age14;
}

// 로그인 전 동의 창에서 동의한 뒤 구글에 다녀오면 화면이 새로 열려요. 그 사이에 '이 버전에 동의했다'를 이 브라우저에 잠깐 적어 두고,
// 돌아와 로그인이 확인되면 서버에 기록한 뒤 지웁니다. (개인정보가 아닌 버전 글자뿐)
export const PENDING_KEY = "jeju-hanbakwi:consent-pending";

export function savePending(storage: KeyStorage, version = PRIVACY_VERSION): void {
  try {
    storage.setItem(PENDING_KEY, version);
  } catch {
    // 저장할 수 없으면 돌아온 뒤 동의 창이 한 번 더 떠요 (막히지는 않음)
  }
}

/** 지금 방침 버전에 대해 적어 둔 동의가 있는지 */
export function hasPending(storage: KeyStorage, version = PRIVACY_VERSION): boolean {
  try {
    return storage.getItem(PENDING_KEY) === version;
  } catch {
    return false;
  }
}

export function clearPending(storage: KeyStorage): void {
  try {
    storage.removeItem(PENDING_KEY);
  } catch {
    // 지울 수 없으면 다음에 같은 버전이면 다시 쓰일 뿐이에요
  }
}

/** 로그인한 뒤 어떻게 할지: 이미 동의 → 그대로 / 로그인 전에 동의해 둠 → 서버에 기록 / 아니면 동의 창 */
export type AfterLogin = "ready" | "record" | "ask";

export function afterLogin(status: ConsentStatus, pending: boolean): AfterLogin {
  if (status.agreed) return "ready";
  return pending ? "record" : "ask";
}
