import { afterEach, describe, expect, it, vi } from "vitest";

// API_URL 은 파일을 불러올 때 정해지므로, 환경변수를 바꾼 뒤 다시 불러옵니다.
async function loadApi(url: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_API_URL", url);
  return import("./api");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("fetchCoastPlaces", () => {
  it("GET /coast/spots 를 불러 화면 모양으로 바꾼다", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ items: [{ id: "bomok", num: 9, name: "보목포구", kind: "포구", area: "남쪽", sido_nm: "제주", gugun_nm: "서귀포시", beach_knd: "포구", beach_wid: null, beach_len: null, lat: 33.246, lng: 126.6, one_liner: "섶섬이 마주 보이는 작은 포구", plogging: false, view_only: "일터예요", story: null, dolphin: null, link_addr: "", link_nm: "", image_url: null, image_credit: null, image_source_url: null, image_is_example: false, source: "sample" }], total: 1 })),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { fetchCoastPlaces } = await loadApi("http://localhost:8000/");
    const places = await fetchCoastPlaces();
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/coast/spots"); // 끝의 / 는 하나로
    expect(places[0]).toMatchObject({ id: "bomok", lon: 126.6, viewOnly: "일터예요", photo: { url: "/coast/bomok.jpg" } }); // DB 에 사진이 없어 웹 사진으로 채움
  });

  it("서버가 오류를 돌려주면 오류를 던진다", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 500 })));
    const { fetchCoastPlaces } = await loadApi("http://localhost:8000");
    await expect(fetchCoastPlaces()).rejects.toThrow("500");
  });

  it("서버 주소가 없으면 부르지 않고 오류", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { fetchCoastPlaces } = await loadApi("");
    await expect(fetchCoastPlaces()).rejects.toThrow("NEXT_PUBLIC_API_URL");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("friendlyError", () => {
  it("연결 실패 · 시간 초과 · 그 밖의 오류를 쉬운 말로", async () => {
    const { friendlyError } = await loadApi("http://localhost:8000");
    expect(friendlyError(new TypeError("Failed to fetch"))).toBe("서버가 꺼져 있거나 닿지 않아요");
    expect(friendlyError(new DOMException("t", "TimeoutError"))).toBe("서버 응답이 너무 늦어요");
    expect(friendlyError(new Error("서버 응답 500"))).toBe("서버 응답 500");
    expect(friendlyError("?")).toBe("서버에 연결하지 못했어요");
  });
});

describe("askChat", () => {
  it("POST /chat 에 질문과 앞선 대화를 보내고 답을 돌려준다", async () => {
    const reply = { mode: "ai", answer: "월정리해변에서 카약", spots: [{ id: "woljeong", name: "월정리해변" }], links: [] };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(reply)));
    vi.stubGlobal("fetch", fetchMock);
    const { askChat } = await loadApi("http://localhost:8000");
    const out = await askChat("월정리?", [{ role: "user", text: "안녕" }], { token: "tok", anonId: "anon-1234567890abcdef" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/chat");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/json", Authorization: "Bearer tok" }); // 로그인했으면 익명 id · 키 머리말 없음
    expect(JSON.parse(init.body)).toEqual({ message: "월정리?", history: [{ role: "user", text: "안녕" }] });
    expect(out).toEqual(reply);
  });

  it("내 키가 있으면 X-Gemini-Key 머리말로 보낸다 (주소에는 넣지 않음)", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}"));
    vi.stubGlobal("fetch", fetchMock);
    const { askChat } = await loadApi("http://localhost:8000");
    await askChat("a", [], { token: "tok", anonId: null }, "AIzaMyKey_123456789012345");
    const [url, init] = fetchMock.mock.calls[0];
    expect(init.headers["X-Gemini-Key"]).toBe("AIzaMyKey_123456789012345");
    expect(url).not.toContain("AIza");
  });

  it("무료를 다 쓰면(402) 까닭이 든 오류를 던진다", async () => {
    const body = { detail: { code: "free_used_up", message: "무료 3번을 다 썼어요." } };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status: 402 })));
    const { askChat } = await loadApi("http://localhost:8000");
    await expect(askChat("a", [], { token: null, anonId: "anon-1234567890abcdef" })).rejects.toMatchObject({ code: "free_used_up", message: "무료 3번을 다 썼어요." });
  });
});

describe("로그인 없이 묻기", () => {
  it("토큰이 없으면 익명 id 를 X-Anon-Id 로 보낸다 (Authorization 없음)", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ free_limit: 3, free_used: 0, free_left: 3 })));
    vi.stubGlobal("fetch", fetchMock);
    const { askChat, fetchChatUsage } = await loadApi("http://localhost:8000");
    await askChat("a", [], { token: null, anonId: "anon-1234567890abcdef" });
    await fetchChatUsage({ token: null, anonId: "anon-1234567890abcdef" });
    for (const [, init] of fetchMock.mock.calls) {
      expect(init.headers["X-Anon-Id"]).toBe("anon-1234567890abcdef");
      expect(init.headers.Authorization).toBeUndefined();
    }
  });
});

describe("fetchChatUsage · checkAiKey", () => {
  it("남은 횟수를 묻고, 키 확인은 키를 머리말로 보낸다", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ free_limit: 3, free_used: 1, free_left: 2 })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ valid: true })));
    vi.stubGlobal("fetch", fetchMock);
    const { fetchChatUsage, checkAiKey } = await loadApi("http://localhost:8000");
    expect((await fetchChatUsage({ token: "tok", anonId: null })).free_left).toBe(2);
    expect(await checkAiKey("tok", "AIzaMyKey_123456789012345")).toBe(true);
    expect(fetchMock.mock.calls[1][0]).toBe("http://localhost:8000/chat/key-check");
    expect(fetchMock.mock.calls[1][1].headers["X-Gemini-Key"]).toBe("AIzaMyKey_123456789012345");
  });
});

describe("동의 (fetchConsent · postConsent · deleteConsent)", () => {
  it("토큰을 보내 상태를 묻고, 동의는 필수 둘 + 버전, 철회는 DELETE", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(async () => new Response(JSON.stringify({ version: "v1", agreed: false, agreed_at: null })))
      .mockImplementationOnce(async () => new Response(JSON.stringify({ version: "v1", agreed: true, agreed_at: "t" })))
      .mockImplementationOnce(async () => new Response(JSON.stringify({ deleted: true })));
    vi.stubGlobal("fetch", fetchMock);
    const { fetchConsent, postConsent, deleteConsent } = await loadApi("http://localhost:8000");
    expect((await fetchConsent("tok")).agreed).toBe(false);
    expect((await postConsent("tok", "v1")).agreed).toBe(true);
    await deleteConsent("tok");
    const [[u1, i1], [, i2], [u3, i3]] = fetchMock.mock.calls;
    expect(u1).toBe("http://localhost:8000/consent");
    expect(i1.headers.Authorization).toBe("Bearer tok");
    expect(i2.method).toBe("POST");
    expect(JSON.parse(i2.body)).toEqual({ version: "v1", privacy: true, age14: true });
    expect(u3).toBe("http://localhost:8000/consent");
    expect(i3.method).toBe("DELETE");
  });

  it("방침이 바뀌었으면(409) 서버의 까닭을 그대로 던진다", async () => {
    const body = { detail: "방침이 바뀌었어요." };
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => new Response(JSON.stringify(body), { status: 409 })));
    const { postConsent } = await loadApi("http://localhost:8000");
    await expect(postConsent("tok", "old")).rejects.toThrow("방침이 바뀌었어요.");
  });
});

describe("관리자 주소", () => {
  it("토큰을 붙여 검색 · 고치기 · 지우기를 부른다", async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ items: [], total: 0 }))));
    vi.stubGlobal("fetch", fetchMock);
    const api = await loadApi("http://localhost:8000");
    await api.searchAdminSpots("tok", "함덕", "", "해변");
    await api.updateAdminSpot("tok", "hamdeok", { one_liner: "새 소개" });
    await api.deleteAdminSpot("tok", "hamdeok");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/admin/coast/spots?q=%ED%95%A8%EB%8D%95&kind=%ED%95%B4%EB%B3%80");
    expect(init.headers.Authorization).toBe("Bearer tok");
    expect(fetchMock.mock.calls[1][0]).toBe("http://localhost:8000/admin/coast/spots/hamdeok");
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ method: "PATCH", body: JSON.stringify({ one_liner: "새 소개" }) });
    expect(fetchMock.mock.calls[2][1].method).toBe("DELETE");
  });

  it("더 보기는 앞 묶음의 next_cursor 를 cursor 로 보낸다", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ items: [], total: 16, next_cursor: null })));
    vi.stubGlobal("fetch", fetchMock);
    const api = await loadApi("http://localhost:8000");
    const page = await api.searchAdminSpots("tok", "", "", "", "1:14:samyang", 10);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/admin/coast/spots?cursor=1%3A14%3Asamyang&size=10");
    expect(page.next_cursor).toBeNull();
  });

  it("403 이면 status 가 담긴 오류를 던진다", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: "관리자만 쓸 수 있습니다." }), { status: 403 })));
    const api = await loadApi("http://localhost:8000");
    await expect(api.searchAdminSpots("tok", "", "", "")).rejects.toMatchObject({ status: 403, message: "관리자만 쓸 수 있습니다." });
  });
});

describe("관리자 AI", () => {
  it("plan 은 지시를, apply 는 고른 바꿀 내용을 토큰과 함께 보낸다", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ summary: "s", changes: [], dropped: [] })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ results: [{ action: "delete", id: "dodu", ok: true, error: null }] })));
    vi.stubGlobal("fetch", fetchMock);
    const api = await loadApi("http://localhost:8000");
    expect((await api.planAdminAi("tok", "정리해 줘")).summary).toBe("s");
    const change = { action: "delete" as const, id: "dodu", fields: {}, reason: "" };
    expect((await api.applyAdminAi("tok", [change]))[0].ok).toBe(true);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/admin/ai/plan");
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: "POST", body: JSON.stringify({ instruction: "정리해 줘" }) });
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer tok");
    expect(fetchMock.mock.calls[1][1].body).toBe(JSON.stringify({ changes: [change] }));
  });

  it("키가 없으면(503) 서버 문구를 담은 오류", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: "서버에 Gemini 키가 없어 AI 에게 시킬 수 없어요." }), { status: 503 })));
    const api = await loadApi("http://localhost:8000");
    await expect(api.planAdminAi("tok", "x")).rejects.toMatchObject({ status: 503 });
  });
});
