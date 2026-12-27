"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { roundButton } from "@/components/roundButton";

// QR코드 라이브러리가 첫 화면을 무겁게 하지 않도록 처음 열 때 불러온다
const ShareModal = dynamic(() => import("@/components/ShareModal"), {
  ssr: false,
});

export default function ShareButton({ title }: { title: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="페이지 공유"
        aria-haspopup="dialog"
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
      {open && <ShareModal title={title} onClose={() => setOpen(false)} />}
    </>
  );
}
