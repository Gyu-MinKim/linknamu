import type { IconName } from "@/components/LinkIcon";

type Link = { id: string; icon: IconName; title: string; href: string };

// id는 DB에 저장되는 키이므로 제목이나 주소를 바꿔도 그대로 두세요.
export const links: Link[] = [
  { id: "github", icon: "github", title: "깃허브", href: "https://github.com/Gyu-MinKim" },
  { id: "instagram", icon: "instagram", title: "인스타그램", href: "https://instagram.com/gyuminkim4" },
  { id: "linkedin", icon: "linkedin", title: "링크드인", href: "https://www.linkedin.com/in/규민-김-75532a458" },
  { id: "email", icon: "email", title: "이메일", href: "mailto:jerrygyuminkim@gmail.com" },
];
