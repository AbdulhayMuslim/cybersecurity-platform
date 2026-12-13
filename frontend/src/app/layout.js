import { Inter, JetBrains_Mono, Oxanium, Poppins } from "next/font/google";
import "./globals.css";
import ThemeBootstrap from "@/components/shared/ThemeBootstrap";
import { SignupCredentialsProvider } from "@/components/shared/SignupCredentials";
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const oxanium = Oxanium({ variable: "--font-oxanium", subsets: ["latin"] });
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});
const siteIcon = { url: "/icon.webp", type: "image/webp" };
export const metadata = {
  title: "AM Security | Cybersecurity Awareness Training",
  description:
    "Build better security habits with practical, engaging cybersecurity awareness training.",
  icons: { icon: siteIcon, shortcut: siteIcon, apple: siteIcon },
};
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeBootstrap />
      </head>
      <body
        className={`${inter.variable} ${oxanium.variable} ${jetbrainsMono.variable} ${poppins.variable} [&_a]:transition-[color,background-color,border-color,box-shadow,opacity,transform,translate,filter] [&_a]:duration-300! motion-reduce:[&_a]:transition-none`}
      >
        <SignupCredentialsProvider>{children}</SignupCredentialsProvider>
      </body>
    </html>
  );
}
