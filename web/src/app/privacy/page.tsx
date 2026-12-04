// 개인정보 처리방침 전문. 글은 lib/privacy.ts (docs/privacy-policy.md 와 같은 내용).
import { PRIVACY_CONTACT_URL, PRIVACY_EFFECTIVE, PRIVACY_VERSION, POLICY_INTRO, POLICY_SECTIONS } from "@/lib/privacy";

export const metadata = { title: "개인정보 처리방침" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 text-sm leading-relaxed">
      <section className="space-y-2">
        <h1 className="text-2xl font-extrabold md:text-3xl">개인정보 처리방침</h1>
        <p className="text-muted">
          버전 {PRIVACY_VERSION} · 시행일 {PRIVACY_EFFECTIVE}
        </p>
        <p className="rounded-card bg-mist p-3 text-muted">{POLICY_INTRO}</p>
      </section>

      {POLICY_SECTIONS.map((section) => (
        <section key={section.title} className="space-y-3">
          <h2 className="text-lg font-bold">{section.title}</h2>
          {section.table && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[32rem] border-collapse text-left text-xs">
                <thead>
                  <tr>
                    {section.table.head.map((h) => (
                      <th key={h} className="border border-line bg-mist px-2 py-1.5 font-bold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.table.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, i) => (
                        <td key={i} className="border border-line px-2 py-1.5 align-top">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {section.bullets && (
            <ul className="list-disc space-y-1 pl-5">
              {section.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <p>
        문의 창구:{" "}
        <a href={PRIVACY_CONTACT_URL} target="_blank" rel="noreferrer" className="font-semibold text-secondary underline">
          {PRIVACY_CONTACT_URL} ↗
        </a>
      </p>
    </div>
  );
}
