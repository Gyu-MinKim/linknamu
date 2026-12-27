import KeycapPhoto from "@/components/KeycapPhoto";

type ProfileProps = {
  name: string;
  bio: string[];
  imageSrc: string;
};

export default function Profile({ name, bio, imageSrc }: ProfileProps) {
  return (
    <header className="flex flex-col items-center text-center">
      <KeycapPhoto src={imageSrc} name={name} />
      <h1 className="mt-6 text-2xl font-bold tracking-tight">{name}</h1>
      <div className="mt-2 break-keep text-[15px] leading-relaxed opacity-75">
        {bio.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </header>
  );
}
