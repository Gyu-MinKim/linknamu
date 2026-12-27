"use client";

import { useEffect, useState } from "react";
import LinkCard from "@/components/LinkCard";
import { links } from "@/lib/links";

type Counts = Record<string, number>;

// 응답이 늦게 도착해도 화면의 숫자가 줄어들지 않도록 큰 값을 남긴다
function merge(current: Counts, incoming: Counts) {
  const next = { ...current };
  for (const [id, count] of Object.entries(incoming)) {
    next[id] = Math.max(next[id] ?? 0, count);
  }
  return next;
}

export default function LinkList() {
  // 값이 없는 링크는 아직 클릭 수를 모르는 상태이며, 0과 구분한다
  const [counts, setCounts] = useState<Counts>({});
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/clicks", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: Counts) => {
        // 응답에 없는 링크는 아직 한 번도 눌리지 않은 것
        const zeros = Object.fromEntries(links.map(({ id }) => [id, 0]));
        setCounts((prev) => merge(prev, { ...zeros, ...data }));
      })
      .catch((error) => {
        setFailed(true);
        console.error("클릭 수를 불러오지 못했습니다:", error);
      });
  }, []);

  const handleClick = (id: string) => {
    // 기존 값을 알 때만 먼저 올린다. 모르면 서버 응답을 기다린다
    setCounts((prev) =>
      id in prev ? { ...prev, [id]: prev[id] + 1 } : prev,
    );

    // keepalive: 페이지를 벗어나도 요청이 끝까지 전송된다
    fetch("/api/clicks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
      keepalive: true,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: { count: number }) =>
        setCounts((prev) => merge(prev, { [id]: data.count })),
      )
      .catch((error) => console.error("클릭 수를 저장하지 못했습니다:", error));
  };

  return (
    <ul className="mt-10 flex flex-col gap-5">
      {links.map(({ id, icon, title, href }) => (
        <li key={id}>
          <LinkCard
            icon={icon}
            title={title}
            href={href}
            count={counts[id]}
            failed={failed}
            onClick={() => handleClick(id)}
          />
        </li>
      ))}
    </ul>
  );
}
