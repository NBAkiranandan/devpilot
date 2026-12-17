import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
export const metadata: Metadata = {
  title: "DevPilot Intelligence · Repository workspace",
  description:
    "Explore GitHub repositories with contextual AI conversations and citations linked to the source.",
  openGraph: {
    title: "DevPilot Intelligence",
    description:
      "Ask questions about your GitHub repositories and follow citations back to the code.",
  },
};
export const viewport: Viewport = { interactiveWidget: "resizes-content" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={GeistSans.variable + " " + GeistMono.variable}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
