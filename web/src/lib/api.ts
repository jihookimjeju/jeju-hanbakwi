// 서버(FastAPI)를 부르는 곳. 화면 파일은 fetch 를 직접 부르지 않고 여기 함수만 씁니다. (AGENTS.md)
// 서버 주소는 web/.env.local 의 NEXT_PUBLIC_API_URL (예: http://localhost:8000)
import type { ChatReply } from "./chat";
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
const CHAT_TIMEOUT_MS = 40000;
export async function askChat(message: string, history: { role: "user" | "bot"; text: string }[]): Promise<ChatReply> {
  if (!API_URL) throw new Error("서버 주소(NEXT_PUBLIC_API_URL)가 설정되지 않았어요.");
  const res = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history }),
    signal: AbortSignal.timeout(CHAT_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`서버 응답 ${res.status}`);
  return (await res.json()) as ChatReply;
}

/** 브라우저의 영어 오류 문구를 화면에 보여 줄 쉬운 말로 바꿉니다. */
export function friendlyError(err: unknown): string {
  if (err instanceof DOMException && err.name === "TimeoutError") return "서버 응답이 너무 늦어요";
  if (err instanceof TypeError) return "서버가 꺼져 있거나 닿지 않아요"; // fetch 가 연결 자체를 못 했을 때
  if (err instanceof Error) return err.message;
  return "서버에 연결하지 못했어요";
}
