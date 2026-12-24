import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { PortfolioProvider } from "./context/PortfolioContext";
import { personal } from "./lib/data/personal";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display-sans",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-code-mono",
});

const SITE_URL = "https://portfolio-chandrasekhar.vercel.app";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Chandra Sekhar Rao | Frontend & Full-Stack Engineer",
  description:
    `Portfolio of Chandra Sekhar Rao, a software engineer with ${personal.yearsExperience}+ years of experience building modern web applications using React.js, JavaScript, Next.js, Node.js, Python and AWS.`,
  alternates: {
    canonical: SITE_URL,
  },
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Chandra Sekhar Rao | Frontend & Full-Stack Engineer",
    description:
      `Software engineer with ${personal.yearsExperience}+ years of experience building modern web applications using React.js, JavaScript, Next.js, Node.js, Python and AWS.`,
    url: SITE_URL,
    siteName: "Chandra Sekhar Rao — Portfolio",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Chandra Sekhar Rao | Frontend & Full-Stack Engineer",
    description:
      `Software engineer with ${personal.yearsExperience}+ years of experience building modern web applications using React.js, JavaScript, Next.js, Node.js, Python and AWS.`,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.theme;var isDark=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(isDark){document.documentElement.classList.add('dark')}}catch(e){}})();`,
          }}
        />
      </head>
      <body
        className={`${plusJakartaSans.variable} ${dmSans.variable} ${jetbrainsMono.variable} font-sans antialiased leading-relaxed overflow-x-hidden`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AuthProvider>
            <PortfolioProvider>{children}</PortfolioProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
