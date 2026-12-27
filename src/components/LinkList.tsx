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
  const [counts, setCounts] = useState<Counts>({});

  useEffect(() => {
    fetch("/api/clicks", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: Counts) => setCounts((prev) => merge(prev, data)))
      .catch((error) => console.error("클릭 수를 불러오지 못했습니다:", error));
  }, []);

  const handleClick = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));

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
            count={counts[id] ?? 0}
            onClick={() => handleClick(id)}
          />
        </li>
      ))}
    </ul>
  );
}
