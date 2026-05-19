import type { ReactNode } from "react";
import "./platform.css";

export const metadata = {
  title: "DataDig Requirements",
  description: "Requirements-to-delivery workspace for AI builders"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
