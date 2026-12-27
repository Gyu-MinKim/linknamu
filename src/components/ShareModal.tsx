"use client";

import { QRCodeCanvas } from "qrcode.react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { roundButton } from "@/components/roundButton";
import { siteUrl } from "@/lib/site";

const CLOSE_MS = 150; // globals.css의 .share-modal 닫힘 애니메이션과 같은 시간

const actionButton =
  "min-h-11 touch-manipulation rounded-2xl px-3 py-2.5 text-[15px] font-medium transition duration-200 active:scale-[0.98] active:duration-75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 motion-reduce:transform-none motion-reduce:transition-none dark:focus-visible:outline-orange-400";
const primaryButton = `${actionButton} bg-foreground text-background hover:opacity-90`;
const secondaryButton = `${actionButton} border border-orange-900/15 bg-white/60 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/15`;

type ShareModalProps = { title: string; onClose: () => void };

// 처음 열 때만 불러오며 브라우저에서만 렌더링된다 (ShareButton 참고)
export default function ShareModal({ title, onClose }: ShareModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pressedBackdrop = useRef(false);
  const messageTimer = useRef<ReturnType<typeof setTimeout>>();
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const [message, setMessage] = useState("");
  const [closing, setClosing] = useState(false);

  // 휴대폰처럼 터치로 쓰는 기기에서만 공유창 버튼을 보여준다
  const canShare =
    "share" in navigator && window.matchMedia("(pointer: coarse)").matches;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    // 뒤 화면의 스크롤을 막고, 스크롤바가 사라진 만큼 채워 화면이 밀리지 않게 한다
    const root = document.documentElement;
    const { overflow, paddingRight } = root.style;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;

    return () => {
      root.style.overflow = overflow;
      root.style.paddingRight = paddingRight;
      clearTimeout(messageTimer.current);
      clearTimeout(closeTimer.current);
    };
  }, []);

  // dialog.close()가 포커스를 공유 버튼으로 돌려놓고 onClose를 부른다
  const close = () => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = setTimeout(() => dialogRef.current?.close(), CLOSE_MS);
  };

  const notify = (text: string) => {
    clearTimeout(messageTimer.current);
    setMessage(text);
    messageTimer.current = setTimeout(() => setMessage(""), 3000);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(siteUrl);
      notify("주소를 복사했어요");
    } catch {
      notify("복사하지 못했어요. 위의 주소를 직접 복사해 주세요");
    }
  };

  const share = async () => {
    try {
      await navigator.share({ title, url: siteUrl });
    } catch (error) {
      // 사용자가 공유창을 닫은 경우는 아무것도 하지 않는다
      if (error instanceof Error && error.name === "AbortError") return;
      await copy();
    }
  };

  const download = () => {
    const failed = () => notify("이미지를 저장하지 못했어요");
    if (!canvasRef.current) return failed();

    canvasRef.current.toBlob((blob) => {
      if (!blob) return failed();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "linknamu-qr.png";
      link.click();
      // 바로 해제하면 저장이 취소되는 브라우저가 있다
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify("QR코드 저장을 시작했어요");
    }, "image/png");
  };

  // 안쪽을 드래그하다 바깥에서 놓은 경우는 닫지 않도록, 누른 곳도 바깥인지 확인한다
  const isBackdrop = (event: MouseEvent) => event.target === event.currentTarget;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="share-title"
      data-closing={closing || undefined}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onMouseDown={(event) => {
        pressedBackdrop.current = isBackdrop(event);
      }}
      onClick={(event) => {
        if (pressedBackdrop.current && isBackdrop(event)) close();
      }}
      className="share-modal m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto overscroll-contain rounded-3xl border border-orange-900/10 bg-background p-0 text-foreground shadow-[0_24px_60px_-16px_rgba(80,40,20,0.5)] dark:border-white/15"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 id="share-title" className="text-lg font-bold tracking-tight">
            공유하기
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="닫기"
            className={roundButton}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-5 w-5"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {/* 인식률을 위해 다크모드에서도 흰 배경에 진한 색을 쓰고, 규격대로 4칸의 여백을 둔다 */}
        <div className="mx-auto mt-4 w-full max-w-[15rem] overflow-hidden rounded-2xl border border-orange-900/10 bg-white">
          <QRCodeCanvas
            ref={canvasRef}
            value={siteUrl}
            size={1024}
            level="M"
            marginSize={4}
            bgColor="#ffffff"
            fgColor="#3d2f27"
            aria-label={`${siteUrl} 로 연결되는 QR코드`}
            style={{ display: "block", width: "100%", height: "auto" }}
          />
        </div>

        <p className="mt-4 break-keep text-center text-sm opacity-80">
          카메라로 스캔하면 바로 접속할 수 있어요
        </p>
        <p className="mt-1 select-all break-all text-center text-sm font-medium">
          {siteUrl}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button type="button" onClick={copy} className={primaryButton}>
            주소 복사
          </button>
          <button type="button" onClick={download} className={secondaryButton}>
            QR코드 저장
          </button>
          {canShare && (
            <button
              type="button"
              onClick={share}
              className={`${secondaryButton} col-span-2`}
            >
              다른 앱으로 공유
            </button>
          )}
        </div>
      </div>

      {/* 모달에 가려지지 않도록 dialog 안에 둔다. 영역은 스크린 리더를 위해 항상 유지한다 */}
      <p
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-6"
      >
        {message && (
          <span className="rounded-full bg-foreground px-4 py-2.5 text-center text-sm text-background shadow-lg">
            {message}
          </span>
        )}
      </p>
    </dialog>
  );
}
