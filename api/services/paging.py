"""커서 페이징에서 되풀이되는 계산. (docs/api.md 의 "커서 페이징")

목록 주소는 모두 같은 방법으로 "다음 묶음이 더 있는지"를 압니다.
  1) size 보다 하나 더(size + 1개) 가져온다.
  2) 하나 더 왔으면 뒤에 더 있다는 뜻이다. 그 하나는 버리고, 남은 것의 마지막 것으로 next_cursor 를 만든다.
  3) 하나 더 오지 않았으면 끝이다. next_cursor 는 None.
전체 개수를 세지 않아도 "더 보기" 단추를 보일지 알 수 있습니다.
"""


def cut_page(rows: list, size: int, cursor_of):
    """rows(최대 size + 1개)를 → (이번 묶음, next_cursor) 로 나눕니다. cursor_of: 한 줄 → 커서."""
    if len(rows) <= size:
        return rows, None
    page = rows[:size]
    return page, cursor_of(page[-1])
