"use client";

import { roundButton } from "@/components/roundButton";
import { useEffect, useRef, useState } from "react";

export default function ShareButton({ title }: { title: string }) {
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const notify = (text: string) => {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(""), 3000);
  };

  const share = async () => {
    // 추적용 쿼리 문자열은 빼고 공유한다
    const url = window.location.origin + window.location.pathname;

    // 휴대폰에서는 공유창을 열고, 그 밖에서는 주소를 복사한다
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // 사용자가 공유창을 닫은 경우는 아무것도 하지 않는다
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      notify("주소를 복사했어요");
    } catch {
      notify("복사하지 못했어요. 주소창의 주소를 복사해 주세요");
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={share}
        aria-label="페이지 공유"
        className={roundButton}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[18px] w-[18px]"
        >
          <path d="M12 15V3m0 0L8 7m4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
        </svg>
      </button>
      {/* 알림 영역은 항상 두고(스크린 리더용), 내용은 가리지 않게 화면 아래에 띄운다 */}
      <p
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-6"
      >
        {message && (
          <span className="rounded-full bg-[var(--foreground)] px-4 py-2.5 text-center text-sm text-[var(--background)] shadow-lg">
            {message}
          </span>
        )}
      </p>
    </div>
  );
}
