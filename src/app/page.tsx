import LinkList from "@/components/LinkList";
import Profile from "@/components/Profile";
import ThemeToggle from "@/components/ThemeToggle";

const profile = {
  name: "김규민",
  bio: "컴퓨터정보공학부 학생 | AI 개발에 관심이 많아요",
  imageSrc: "/profile.jpg",
};

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-7 pb-16 pt-8 sm:px-6 sm:pt-12">
      <div className="flex justify-end">
        <ThemeToggle />
      </div>
      <Profile {...profile} />
      <LinkList />
    </main>
  );
}
