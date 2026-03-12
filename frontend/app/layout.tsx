import type { Metadata } from "next";
import "./globals.css";
import { LikeProvider } from "@/lib/LikeContext";
import { UserProvider } from "@/lib/UserContext";
import { CompletedProvider } from "@/lib/CompletedContext";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "広大シラバス - 広島大学シラバス口コミサイト",
  description:
    "広島大学のシラバスを検索・閲覧し、口コミを投稿できるサービスです。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        <LikeProvider>
          <UserProvider>
            <CompletedProvider>
              <Header />
              <main className="min-h-[calc(100vh-56px)]">{children}</main>
            </CompletedProvider>
          </UserProvider>
        </LikeProvider>
      </body>
    </html>
  );
}
