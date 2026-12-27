import Image from "next/image";

type ProfileProps = {
  name: string;
  bio: string[];
  imageSrc: string;
};

export default function Profile({ name, bio, imageSrc }: ProfileProps) {
  return (
    <header className="flex flex-col items-center text-center">
      <Image
        src={imageSrc}
        alt={`${name} 프로필 사진`}
        width={160}
        height={160}
        priority
        className="h-36 w-36 rounded-full object-cover shadow-[0_18px_40px_-12px_rgba(150,80,40,0.45)] ring-4 ring-white/80 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)] dark:ring-white/15"
      />
      <h1 className="mt-6 text-2xl font-bold tracking-tight">{name}</h1>
      <div className="mt-2 break-keep text-[15px] leading-relaxed opacity-75">
        {bio.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </header>
  );
}
