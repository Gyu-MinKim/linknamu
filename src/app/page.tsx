import LinkList from "@/components/LinkList";
import Profile from "@/components/Profile";
import ShareButton from "@/components/ShareButton";
import ThemeToggle from "@/components/ThemeToggle";
import { profile } from "@/lib/profile";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-7 pb-16 pt-8 sm:px-6 sm:pt-12">
      <div className="flex justify-between">
        <ShareButton title={`${profile.name} | 링크`} />
        <ThemeToggle />
      </div>
      <Profile {...profile} />
      <LinkList />
    </main>
  );
}
