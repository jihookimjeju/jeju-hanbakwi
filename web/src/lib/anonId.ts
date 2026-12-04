// 로그인 안 한 사람의 풍덩이 무료 3번을 세려고 브라우저마다 만드는 임의 id 입니다. (docs/api.md 의 X-Anon-Id)
// 이름 · 이메일과 이어지지 않는 아무 글자이고, 서버는 이것을 해시로만 적습니다.
// 저장소는 인자로 받아 테스트에서 가짜를 넣습니다.
import type { KeyStorage } from "./aiKey";

export const ANON_ID_STORAGE = "jeju-hanbakwi:anon-id";

/** 서버가 받는 모양과 같습니다: 영문 · 숫자 · _ · - 16~64자. 틀리면 서버는 IP 로만 셉니다. */
export function isAnonIdShape(id: string): boolean {
  return /^[A-Za-z0-9_-]{16,64}$/.test(id);
}

/** 보관한 id 를 읽고, 없거나 모양이 틀리면 새로 만들어 보관합니다.
 *  저장소를 쓸 수 없어도(사생활 보호 모드 등) 이번 방문에서 쓸 id 는 돌려줍니다. */
export function loadOrCreateAnonId(storage: KeyStorage, makeId: () => string = () => crypto.randomUUID()): string {
  try {
    const saved = storage.getItem(ANON_ID_STORAGE);
    if (saved && isAnonIdShape(saved)) return saved;
  } catch {
    // 읽지 못하면 새로 만듭니다
  }
  const id = makeId();
  try {
    storage.setItem(ANON_ID_STORAGE, id);
  } catch {
    // 보관하지 못해도 이번에는 씁니다 (서버는 IP 로도 세요)
  }
  return id;
}
