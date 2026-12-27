"use client";

import { useEffect, useRef, useState } from "react";
import LinkCard from "@/components/LinkCard";
import {
  receiveCounts,
  settleClick,
  startClick,
  visibleCount,
  type ClickCounts,
} from "@/lib/clickCounts";
import { links } from "@/lib/links";

async function fetchCounts(): Promise<Record<string, number>> {
  const res = await fetch("/api/clicks", { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  // 응답에 없는 링크는 아직 한 번도 눌리지 않은 것
  const zeros = Object.fromEntries(links.map(({ id }) => [id, 0]));
  return { ...zeros, ...(await res.json()) };
}

async function saveClick(id: string): Promise<number> {
  // keepalive: 페이지를 벗어나도 요청이 끝까지 전송된다
  const res = await fetch("/api/clicks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
    keepalive: true,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { count } = await res.json();
  if (typeof count !== "number") throw new Error("클릭 수가 없는 응답");
  return count;
}

export default function LinkList() {
  const [counts, setCounts] = useState<ClickCounts>({});
  const [failed, setFailed] = useState(false);
  const inFlight = useRef(0);
  const needsSync = useRef(false);

  useEffect(() => {
    fetchCounts()
      .then((data) => setCounts((prev) => receiveCounts(prev, data)))
      .catch((error) => {
        setFailed(true);
        console.error("클릭 수를 불러오지 못했습니다:", error);
      });
  }, []);

  const handleClick = async (id: string) => {
    inFlight.current += 1;
    setCounts((prev) => startClick(prev, id));

    try {
      const count = await saveClick(id);
      setCounts((prev) => settleClick(prev, id, count));
    } catch (error) {
      setCounts((prev) => settleClick(prev, id));
      needsSync.current = true;
      console.error("클릭 수를 저장하지 못했습니다:", error);
    }

    inFlight.current -= 1;
    if (inFlight.current > 0 || !needsSync.current) return;

    // 저장은 됐는데 응답만 끊겼을 수도 있다. 모든 응답이 끝난 뒤 실제 값을 한 번 다시 확인한다
    needsSync.current = false;
    try {
      const data = await fetchCounts();
      setCounts((prev) => receiveCounts(prev, data));
    } catch (error) {
      console.error("클릭 수를 다시 확인하지 못했습니다:", error);
    }
  };

  return (
    <ul className="mt-10 flex flex-col gap-5">
      {links.map(({ id, icon, title, href }) => (
        <li key={id}>
          <LinkCard
            icon={icon}
            title={title}
            href={href}
            count={visibleCount(counts[id])}
            failed={failed}
            onClick={() => handleClick(id)}
          />
        </li>
      ))}
    </ul>
  );
}
