import LinkIcon, { type IconName } from "@/components/LinkIcon";

type LinkCardProps = {
  icon: IconName;
  title: string;
  href: string;
  count?: number;
  failed: boolean;
  onClick: () => void;
};

export default function LinkCard({
  icon,
  title,
  href,
  count,
  failed,
  onClick,
}: LinkCardProps) {
  // mailto 링크를 새 탭으로 열면 빈 탭이 남을 수 있어 현재 탭에서 처리합니다.
  const isMail = href.startsWith("mailto:");

  return (
    <a
      href={href}
      onClick={onClick}
      // 휠 버튼으로 새 탭에서 여는 경우도 센다
      onAuxClick={(event) => event.button === 1 && onClick()}
      target={isMail ? undefined : "_blank"}
      rel={isMail ? undefined : "noopener noreferrer"}
      className="relative block w-full touch-manipulation rounded-3xl border border-orange-900/10 bg-white/55 px-16 py-5 text-center font-medium shadow-[0_8px_24px_-10px_rgba(150,80,40,0.25)] backdrop-blur-xl transition duration-200 ease-out hover:-translate-y-0.5 hover:bg-white/75 hover:shadow-[0_12px_28px_-10px_rgba(150,80,40,0.35)] active:translate-y-0 active:scale-[0.98] active:duration-75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 motion-reduce:transform-none motion-reduce:transition-none dark:border-white/15 dark:bg-white/5 dark:shadow-[0_8px_24px_-10px_rgba(0,0,0,0.6)] dark:hover:bg-white/10 dark:focus-visible:outline-orange-400"
    >
      <LinkIcon
        name={icon}
        className="absolute left-6 top-1/2 h-6 w-6 -translate-y-1/2"
      />
      {title}
      {!isMail && <span className="sr-only"> (새 탭)</span>}
      {/* 값이 바뀌어도 자리가 흔들리지 않도록 오른쪽 끝에 고정한다 */}
      <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[13px] font-normal tabular-nums">
        <span className="sr-only"> 클릭 </span>
        {count !== undefined ? (
          <span className="opacity-80">{count.toLocaleString("ko-KR")}회</span>
        ) : failed ? (
          <span className="opacity-80">
            <span aria-hidden="true">–</span>
            <span className="sr-only">수를 불러오지 못함</span>
          </span>
        ) : (
          <>
            <span
              aria-hidden="true"
              className="block h-3 w-7 animate-pulse rounded-full bg-current opacity-20 motion-reduce:animate-none"
            />
            <span className="sr-only">수 불러오는 중</span>
          </>
        )}
      </span>
    </a>
  );
}
