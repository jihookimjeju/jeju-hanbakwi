// 마을 해양레저 체험장: 주소의 ?spot=장소 를 읽어 그 장소 둘레만 보여 줍니다. (해안 지도에서 넘어올 때)
import { PageHero } from "@/components/PageHero";
import { VillageLeisure } from "@/components/VillageLeisure";
import { VILLAGE } from "@/lib/brand";

export const metadata = { title: VILLAGE.title };

export default async function VillagePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const spot = typeof query.spot === "string" ? query.spot : undefined;
  return (
    <div className="space-y-6">
      <PageHero title={VILLAGE.title} lead={VILLAGE.lead} crumbs={[{ href: "/coast/story", label: "바다 이야기" }]} />
      <VillageLeisure initialSpotId={spot} />
    </div>
  );
}
