import "./globals.css";
import Providers from "@/components/Providers";
import Header from "@/components/Header";

export const metadata = {
  title: "sciencemaxx",
  description: "An imageboard for scientific research, studies, and health discussion.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Header />
          <div className="container">{children}</div>
          <div className="footer">
            sciencemaxx — post studies, not vibes. Be evidence-based. Rules apply on /meta/.
          </div>
        </Providers>
      </body>
    </html>
  );
}
