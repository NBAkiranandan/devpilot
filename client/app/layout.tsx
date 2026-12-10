import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/providers/theme-provider";
import QueryProvider from "@/components/providers/query-provider";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600", "700"],
});

const geistHeading = Geist({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "DevPilot — AI-Powered GitHub Repository Analysis",
  description: "Connect your GitHub repositories, index your codebase, and chat with your code using retrieval-augmented generation.",
  keywords: ["AI", "GitHub", "code analysis", "RAG", "developer tools", "code chat"],
  authors: [{ name: "DevPilot" }],
  creator: "DevPilot",
  metadataBase: new URL("https://devpilot.dev"),
  openGraph: {
    title: "DevPilot — Chat with your codebase",
    description: "Connect GitHub, index repositories, and ask questions about your code with AI-powered answers and citations.",
    type: "website",
    siteName: "DevPilot",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "DevPilot — Chat with your codebase",
    description: "Connect GitHub, index repositories, and ask questions about your code with AI.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        geistHeading.variable,
      )}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <QueryProvider>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}