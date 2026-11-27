import "./globals.css";
import Providers from "./providers";

export const metadata = { title: "Netflix Clone" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen overflow-x-hidden bg-zinc-900 text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
