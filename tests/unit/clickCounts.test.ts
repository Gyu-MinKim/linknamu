import { describe, expect, it } from "vitest";
import {
  receiveCounts,
  settleClick,
  startClick,
  visibleCount,
  type ClickCounts,
} from "@/lib/clickCounts";

const shown = (state: ClickCounts, id = "a") => visibleCount(state[id]);
const loaded = receiveCounts({}, { a: 5 });

function clickTimes(state: ClickCounts, times: number) {
  for (let i = 0; i < times; i++) state = startClick(state, "a");
  return state;
}

describe("초기 클릭 수", () => {
  it("조회 전에는 0이 아니라 모르는 상태다", () => {
    expect(shown({})).toBeUndefined();
  });

  it("조회한 값을 그대로 보여준다", () => {
    expect(shown(loaded)).toBe(5);
  });

  it("한 번도 눌리지 않은 링크의 0은 모르는 상태와 구분한다", () => {
    expect(shown(receiveCounts({}, { a: 0 }))).toBe(0);
  });
});

describe("클릭 직후", () => {
  it("응답을 기다리지 않고 1을 더해 보여준다", () => {
    expect(shown(startClick(loaded, "a"))).toBe(6);
  });

  it("연속으로 누르면 누른 만큼 더해 보여준다", () => {
    expect(shown(clickTimes(loaded, 3))).toBe(8);
  });

  it("기존 값을 모르면 숫자를 지어내지 않는다", () => {
    expect(shown(startClick({}, "a"))).toBeUndefined();
  });

  it("원래 상태를 바꾸지 않는다", () => {
    startClick(loaded, "a");
    expect(shown(loaded)).toBe(5);
  });
});

describe("저장 결과", () => {
  it("성공하면 서버가 알려준 값을 보여준다", () => {
    expect(shown(settleClick(startClick(loaded, "a"), "a", 6))).toBe(6);
  });

  it("그사이 다른 방문자가 누른 횟수도 반영한다", () => {
    expect(shown(settleClick(startClick(loaded, "a"), "a", 9))).toBe(9);
  });

  it("실패하면 먼저 올린 1을 되돌린다", () => {
    expect(shown(settleClick(startClick(loaded, "a"), "a"))).toBe(5);
  });

  it("값을 모르는 상태에서 실패하면 계속 모르는 상태다", () => {
    expect(shown(settleClick(startClick({}, "a"), "a"))).toBeUndefined();
  });

  it("실패한 뒤 다시 조회하면 실제 값으로 맞춘다", () => {
    // 저장은 됐지만 응답만 끊긴 경우
    const failed = settleClick(startClick(loaded, "a"), "a");
    expect(shown(receiveCounts(failed, { a: 6 }))).toBe(6);
  });
});

describe("비동기 응답 순서", () => {
  it.each([
    { order: [6, 7, 8] },
    { order: [8, 7, 6] },
    { order: [7, 8, 6] },
  ])("응답이 $order 순서로 와도 숫자가 흔들리지 않는다", ({ order }) => {
    let state = clickTimes(loaded, 3);
    for (const count of order) {
      state = settleClick(state, "a", count);
      expect(shown(state)).toBe(8);
    }
  });

  it("3번 중 1번만 실패하면 그만큼만 줄어든다", () => {
    let state = clickTimes(loaded, 3);
    state = settleClick(state, "a", 6);
    state = settleClick(state, "a");
    expect(shown(state)).toBe(7);
    state = settleClick(state, "a", 7);
    expect(shown(state)).toBe(7);
  });

  it("클릭 전에 보낸 조회 응답이 늦게 와도 무시한다", () => {
    const saved = settleClick(startClick({}, "a"), "a", 6);
    expect(shown(receiveCounts(saved, { a: 5 }))).toBe(6);
  });

  it("응답을 기다리는 중에 조회 결과가 와도 누른 횟수를 유지한다", () => {
    expect(shown(receiveCounts(startClick(loaded, "a"), { a: 5 }))).toBe(6);
  });
});

describe("여러 링크", () => {
  it("한 링크의 클릭과 실패가 다른 링크에 영향을 주지 않는다", () => {
    let state = receiveCounts({}, { a: 1, b: 2 });
    state = startClick(startClick(state, "a"), "b");
    state = settleClick(state, "a");
    expect([shown(state, "a"), shown(state, "b")]).toEqual([1, 3]);
  });
});

describe("무작위 순서", () => {
  // 같은 seed는 항상 같은 순서를 만든다. 실패하면 메시지의 seed로 simulate를 다시 부르면 된다
  function simulate(seed: number) {
    let value = seed;
    const random = () => (value = (value * 48271) % 2147483647) / 2147483647;
    const at = `seed=${seed}`;

    let server = Math.floor(random() * 9);
    let state = receiveCounts({}, { a: server });
    let clicksLeft = 1 + Math.floor(random() * 7);
    let othersClicked = false;
    let anyFailed = false;
    const requests: { sent: boolean; count?: number }[] = [];

    while (clicksLeft > 0 || requests.length > 0) {
      const dice = random();
      if (clicksLeft > 0 && dice < 0.4) {
        const before = shown(state)!;
        state = startClick(state, "a");
        expect(shown(state), at).toBe(before + 1);
        requests.push({ sent: false });
        clicksLeft -= 1;
      } else if (dice < 0.5) {
        server += 1;
        othersClicked = true;
      } else if (requests.length > 0) {
        const index = Math.floor(random() * requests.length);
        const request = requests[index];
        if (!request.sent) {
          // 20%는 저장 실패, 10%는 저장됐지만 응답이 끊긴다
          const result = random();
          request.sent = true;
          if (result >= 0.2) server += 1;
          if (result >= 0.3) request.count = server;
        } else {
          requests.splice(index, 1);
          anyFailed ||= request.count === undefined;
          state = settleClick(state, "a", request.count);
        }
      }
      expect(shown(state), at).toBeGreaterThanOrEqual(0);
    }

    // 모두 끝난 뒤에는 실제보다 큰 숫자를 보여주지 않는다
    expect(shown(state), at).toBeLessThanOrEqual(server);
    if (!othersClicked && !anyFailed) expect(shown(state), at).toBe(server);
    expect(shown(receiveCounts(state, { a: server })), at).toBe(server);
  }

  it("2,000가지 순서에서 마지막 숫자가 서버 값과 맞는다", () => {
    for (let seed = 1; seed <= 2000; seed++) simulate(seed);
  });
});
