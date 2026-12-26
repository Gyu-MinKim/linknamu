import LinkCard from "@/components/LinkCard";
import Profile from "@/components/Profile";
import ThemeToggle from "@/components/ThemeToggle";

const profile = {
  name: "김규민",
  bio: "컴퓨터정보공학부 학생 | AI 개발에 관심이 많아요",
  imageSrc: "/profile.jpg",
};

const links = [
  { title: "🐙 깃허브", href: "https://github.com/Gyu-MinKim" },
  { title: "⭐ 인스타그램", href: "https://instagram.com/gyuminkim4" },
  { title: "🔎 링크드인", href: "https://www.linkedin.com/in/규민-김-75532a458" },
  { title: "📥 이메일", href: "mailto:jerrygyuminkim@gmail.com" },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-7 pb-16 pt-8 sm:px-6 sm:pt-12">
      <div className="flex justify-end">
        <ThemeToggle />
      </div>
      <Profile {...profile} />
      <ul className="mt-10 flex flex-col gap-5">
        {links.map((link) => (
          <li key={link.title}>
            <LinkCard {...link} />
          </li>
        ))}
      </ul>
    </main>
  );
}
