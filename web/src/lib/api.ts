// 서버(FastAPI)를 부르는 곳. 화면 파일은 fetch 를 직접 부르지 않고 여기 함수만 씁니다. (AGENTS.md)
// 서버 주소는 web/.env.local 의 NEXT_PUBLIC_API_URL (예: http://localhost:8000)
import { adminErrorFrom, searchQuery, type AdminSpotPage, type AiApplyResult, type AiChange, type AiPlan } from "./admin";
import { chatErrorFrom, type ChatReply, type ChatUsage } from "./chat";
import type { ConsentStatus } from "./consent";
import { placeFromApi, type CoastPlace, type CoastSpotDto } from "./coast-place";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/$/, "");

/** 서버가 응답하지 않을 때 오래 기다리지 않도록 몇 초 뒤 그만둡니다 */
const TIMEOUT_MS = 5000;

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  if (!API_URL) throw new Error("서버 주소(NEXT_PUBLIC_API_URL)가 설정되지 않았어요.");
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const res = await fetch(`${API_URL}${path}`, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
  if (!res.ok) throw new Error(`서버 응답 ${res.status}`);
  return (await res.json()) as T;
}

/** GET /coast/spots → 해안 장소 목록 (섬 한 바퀴 순서). 실패하면 오류를 던집니다. */
export async function fetchCoastPlaces(signal?: AbortSignal): Promise<CoastPlace[]> {
  const body = await getJson<{ items: CoastSpotDto[]; total: number }>("/coast/spots", signal);
  return body.items.map(placeFromApi);
}

/** POST /chat → 풍덩이 챗봇의 답. AI 는 생각할 시간이 필요해 다른 주소보다 오래 기다립니다. */
// 로그인했으면 토큰을, 안 했으면 브라우저의 익명 id(X-Anon-Id)를, 내 키가 있으면 키를 머리말에 넣습니다.
// 내 키는 이 요청에만 쓰이고 서버에 저장되지 않아요.
const CHAT_TIMEOUT_MS = 40000;
/** 풍덩이를 누가 묻는지: 로그인 토큰 또는 익명 id (docs/api.md 의 POST /chat) */
export interface ChatWho {
  token: string | null;
  anonId: string | null;
}
function chatHeaders(who: ChatWho, aiKey?: string | null): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (who.token) headers.Authorization = `Bearer ${who.token}`;
  else if (who.anonId) headers["X-Anon-Id"] = who.anonId;
  if (aiKey) headers["X-Gemini-Key"] = aiKey;
  return headers;
}

async function chatFetch<T>(path: string, init: RequestInit, timeoutMs = CHAT_TIMEOUT_MS): Promise<T> {
  if (!API_URL) throw new Error("서버 주소(NEXT_PUBLIC_API_URL)가 설정되지 않았어요.");
  const res = await fetch(`${API_URL}${path}`, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw chatErrorFrom(res.status, await res.json().catch(() => null));
  return (await res.json()) as T;
}

export function askChat(message: string, history: { role: "user" | "bot"; text: string }[], who: ChatWho, aiKey?: string | null): Promise<ChatReply> {
  return chatFetch<ChatReply>("/chat", { method: "POST", headers: chatHeaders(who, aiKey), body: JSON.stringify({ message, history }) });
}

/** GET /chat/usage → 남은 무료 횟수 */
export function fetchChatUsage(who: ChatWho): Promise<ChatUsage> {
  return chatFetch<ChatUsage>("/chat/usage", { headers: chatHeaders(who) }, TIMEOUT_MS);
}

/** POST /chat/key-check → 이 키로 Gemini 를 부를 수 있는지 (로그인 필요) */
export async function checkAiKey(token: string, aiKey: string): Promise<boolean> {
  const body = await chatFetch<{ valid: boolean }>("/chat/key-check", { method: "POST", headers: chatHeaders({ token, anonId: null }, aiKey) }, 15000);
  return body.valid;
}

/** GET /consent → 지금 방침에 동의했는지 (로그인 필요) */
export function fetchConsent(token: string): Promise<ConsentStatus> {
  return chatFetch<ConsentStatus>("/consent", { headers: chatHeaders({ token, anonId: null }) }, TIMEOUT_MS);
}

/** POST /consent → 동의를 기록 (필수 항목 둘 + 화면이 본 방침 버전) */
export function postConsent(token: string, version: string): Promise<ConsentStatus> {
  return chatFetch<ConsentStatus>(
    "/consent",
    { method: "POST", headers: chatHeaders({ token, anonId: null }), body: JSON.stringify({ version, privacy: true, age14: true }) },
    TIMEOUT_MS,
  );
}

/** DELETE /consent → 동의 철회: 동의 기록과 내 풍덩이 사용 기록을 지움 */
export async function deleteConsent(token: string): Promise<void> {
  await chatFetch<{ deleted: boolean }>("/consent", { method: "DELETE", headers: chatHeaders({ token, anonId: null }) }, TIMEOUT_MS);
}

// ---------------------------------------------------------------- 관리자 (/admin — 로그인 + 관리자만)
async function adminFetch<T>(token: string, path: string, init: RequestInit = {}, timeoutMs = TIMEOUT_MS): Promise<T> {
  if (!API_URL) throw new Error("서버 주소(NEXT_PUBLIC_API_URL)가 설정되지 않았어요.");
  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
  const res = await fetch(`${API_URL}${path}`, { ...init, headers, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw adminErrorFrom(res.status, await res.json().catch(() => null));
  return (await res.json()) as T;
}

/** GET /admin/me → 내가 관리자인지 */
export function fetchAdminMe(token: string): Promise<{ email: string | null; admin: boolean }> {
  return adminFetch(token, "/admin/me");
}

/** GET /admin/coast/spots → 해안 장소 검색 (q · area · kind) 한 묶음. cursor 는 앞 묶음의 next_cursor */
export function searchAdminSpots(token: string, q: string, area: string, kind: string, cursor: string | null = null, size: number | null = null): Promise<AdminSpotPage> {
  return adminFetch(token, `/admin/coast/spots${searchQuery(q, area, kind, cursor, size)}`);
}

/** POST /admin/coast/spots → 해안 장소 추가 */
export function createAdminSpot(token: string, body: Record<string, unknown>): Promise<CoastSpotDto> {
  return adminFetch(token, "/admin/coast/spots", { method: "POST", body: JSON.stringify(body) });
}

/** PATCH /admin/coast/spots/{id} → 바뀐 칸만 고치기 */
export function updateAdminSpot(token: string, id: string, fields: Record<string, unknown>): Promise<CoastSpotDto> {
  return adminFetch(token, `/admin/coast/spots/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(fields) });
}

/** POST /admin/ai/plan → AI 에게 시킨 바꿀 내용 미리 보기 (DB 는 그대로). AI 는 생각할 시간이 필요해 오래 기다립니다. */
export function planAdminAi(token: string, instruction: string): Promise<AiPlan> {
  return adminFetch(token, "/admin/ai/plan", { method: "POST", body: JSON.stringify({ instruction }) }, CHAT_TIMEOUT_MS);
}

/** POST /admin/ai/apply → 고른 바꿀 내용 반영. 줄마다 결과 */
export async function applyAdminAi(token: string, changes: AiChange[]): Promise<AiApplyResult[]> {
  const body = await adminFetch<{ results: AiApplyResult[] }>(token, "/admin/ai/apply", { method: "POST", body: JSON.stringify({ changes }) }, 15000);
  return body.results;
}

/** DELETE /admin/coast/spots/{id} → 지우기 */
export async function deleteAdminSpot(token: string, id: string): Promise<void> {
  await adminFetch(token, `/admin/coast/spots/${encodeURIComponent(id)}`, { method: "DELETE" });
}

/** 브라우저의 영어 오류 문구를 화면에 보여 줄 쉬운 말로 바꿉니다. */
export function friendlyError(err: unknown): string {
  if (err instanceof DOMException && err.name === "TimeoutError") return "서버 응답이 너무 늦어요";
  if (err instanceof TypeError) return "서버가 꺼져 있거나 닿지 않아요"; // fetch 가 연결 자체를 못 했을 때
  if (err instanceof Error) return err.message;
  return "서버에 연결하지 못했어요";
}
