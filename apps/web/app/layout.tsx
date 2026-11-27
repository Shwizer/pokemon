import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pokeland Legends Lab",
  description: "Phòng nghiên cứu dữ liệu và PvP Pokeland Legends",
};
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>{children}</body></html>;
}
