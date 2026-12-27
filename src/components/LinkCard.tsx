import LinkIcon, { type IconName } from "@/components/LinkIcon";

type LinkCardProps = {
  icon: IconName;
  title: string;
  href: string;
  count: number;
  onClick: () => void;
};

export default function LinkCard({
  icon,
  title,
  href,
  count,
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
      className="relative block w-full rounded-3xl border border-white/70 bg-white/40 px-16 py-5 text-center font-medium shadow-[0_8px_24px_-10px_rgba(150,80,40,0.25)] backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:bg-white/60 hover:shadow-[0_12px_28px_-10px_rgba(150,80,40,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 dark:focus-visible:outline-orange-400 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-white/10 dark:bg-white/5 dark:shadow-[0_8px_24px_-10px_rgba(0,0,0,0.6)] dark:hover:bg-white/10"
    >
      <LinkIcon
        name={icon}
        className="absolute left-6 top-1/2 h-6 w-6 -translate-y-1/2"
      />
      {title}
      {!isMail && <span className="sr-only"> (새 탭)</span>}
      <span className="absolute right-5 top-1/2 -translate-y-1/2 text-xs font-normal tabular-nums opacity-75">
        <span className="sr-only"> 클릭 </span>
        {count.toLocaleString("ko-KR")}회
      </span>
    </a>
  );
}
