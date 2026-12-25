import LinkCard from "@/components/LinkCard";
import Profile from "@/components/Profile";
import ThemeToggle from "@/components/ThemeToggle";

// 보여 주기용 더미 값입니다. 실제 내용으로 교체하세요.
const profile = {
  name: "홍길동",
  bio: "한 줄 소개를 여기에 적어 주세요",
  imageSrc: "/profile.svg",
};

const links = [
  { title: "GitHub", href: "https://github.com" },
  { title: "LinkedIn", href: "https://www.linkedin.com" },
  { title: "Blog", href: "https://example.com" },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-6 py-12">
      <div className="flex justify-end">
        <ThemeToggle />
      </div>
      <Profile {...profile} />
      <ul className="mt-8 flex flex-col gap-6">
        {links.map((link) => (
          <li key={link.title}>
            <LinkCard {...link} />
          </li>
        ))}
      </ul>
    </main>
  );
}
