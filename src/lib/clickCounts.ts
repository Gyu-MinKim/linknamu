// 링크별 클릭 수 화면 상태. 서버가 확인한 값과 아직 응답을 기다리는 값을 나눠 둔다
type Entry = {
  confirmed?: number; // 서버가 알려준 가장 큰 값. 없으면 아직 모르는 상태이며, 0과 구분한다
  expected?: number; // 응답을 기다리는 동안 먼저 보여주는 값
  pending: number; // 응답을 기다리는 클릭 수
};

export type ClickCounts = Record<string, Entry>;

const EMPTY: Entry = { pending: 0 };

// 클릭 수는 늘기만 하므로, 늦게 도착한 예전 응답은 큰 값을 남겨 무시한다
const latest = (a: number | undefined, b: number) => Math.max(a ?? 0, b);

// 기다리는 클릭이 없으면 항상 서버가 확인한 값만 보여준다
export function visibleCount({ confirmed, expected }: Entry = EMPTY) {
  if (confirmed === undefined || expected === undefined) return confirmed;
  return Math.max(confirmed, expected);
}

// 서버에서 조회한 값을 반영
export function receiveCounts(
  state: ClickCounts,
  counts: Record<string, number>,
): ClickCounts {
  const next = { ...state };
  for (const [id, count] of Object.entries(counts)) {
    const entry = next[id] ?? EMPTY;
    next[id] = { ...entry, confirmed: latest(entry.confirmed, count) };
  }
  return next;
}

// 클릭 직후. 기존 값을 알 때만 먼저 올려 보여준다
export function startClick(state: ClickCounts, id: string): ClickCounts {
  const entry = state[id] ?? EMPTY;
  const shown = visibleCount(entry);
  return {
    ...state,
    [id]: {
      ...entry,
      expected: shown === undefined ? undefined : shown + 1,
      pending: entry.pending + 1,
    },
  };
}

// 응답 도착. count가 없으면 저장에 실패한 것이므로 먼저 올린 1을 되돌린다
export function settleClick(
  state: ClickCounts,
  id: string,
  count?: number,
): ClickCounts {
  const entry = state[id] ?? EMPTY;
  const pending = Math.max(entry.pending - 1, 0);
  const saved = count !== undefined;
  const expected =
    saved || entry.expected === undefined ? entry.expected : entry.expected - 1;

  return {
    ...state,
    [id]: {
      confirmed: saved ? latest(entry.confirmed, count) : entry.confirmed,
      expected: pending > 0 ? expected : undefined,
      pending,
    },
  };
}
