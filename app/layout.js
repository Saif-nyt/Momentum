import "@fontsource-variable/inter";
import "@fontsource/instrument-serif/400.css";
import "./globals.css";

export const metadata = {
  title: "Momentum — Daily developer progress",
  description:
    "A calm, focused daily dashboard for job applications, interview prep, and full-stack practice.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F4F0" },
    { media: "(prefers-color-scheme: dark)", color: "#10110F" },
  ],
};

/** Applies a stored theme before paint so dark mode never flashes white. */
const themeScript = `(function(){try{var t=localStorage.getItem("momentum.theme");if(t==="dark"){document.documentElement.setAttribute("data-theme","dark");}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
