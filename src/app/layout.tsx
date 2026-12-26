import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "김규민 | 링크",
  description: "컴퓨터정보공학부 학생 | AI 개발에 관심이 많아요",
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
