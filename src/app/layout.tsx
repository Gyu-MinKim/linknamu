import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { profile } from "@/lib/profile";

const title = `${profile.name} | 링크`;
const description = profile.bio.join(" | ");

// 미리보기 이미지(opengraph-image.png)는 자동으로 연결된다. 프로필을 바꾸면 이미지도 다시 만들어야 한다
export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    siteName: "링크나무",
    locale: "ko_KR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

// 화면이 그려지기 전에 저장된 테마(없으면 시스템 설정)를 적용해 깜빡임을 막는다
const themeScript = `(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
