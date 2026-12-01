// 해양 축제는 메뉴를 줄이면서 '바다 이야기' 화면 안으로 옮겼습니다. 예전 주소로 들어오면 그쪽으로 보냅니다.
import { redirect } from "next/navigation";

export default function FestivalsPage() {
  redirect("/coast/story#festivals");
}
