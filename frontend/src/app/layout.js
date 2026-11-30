import { Inter, JetBrains_Mono, Oxanium } from "next/font/google";
import "./globals.css";
import ThemeBootstrap from "@/components/shared/ThemeBootstrap";
const inter=Inter({variable:"--font-inter",subsets:["latin"]}); const oxanium=Oxanium({variable:"--font-oxanium",subsets:["latin"]}); const jetbrainsMono=JetBrains_Mono({variable:"--font-jetbrains-mono",subsets:["latin"]});
const siteIcon={url:"/site icon.webp",type:"image/webp",sizes:"800x318"};
export const metadata={title:"AM Security | Cybersecurity Awareness Training",description:"Build better security habits with practical, engaging cybersecurity awareness training.",icons:{icon:siteIcon,shortcut:siteIcon,apple:siteIcon}};
export default function RootLayout({children}){return <html lang="en" suppressHydrationWarning><head><ThemeBootstrap /></head><body className={`${inter.variable} ${oxanium.variable} ${jetbrainsMono.variable}`}>{children}</body></html>}
