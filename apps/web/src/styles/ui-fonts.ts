import { Geist_Mono, Google_Sans_Flex } from "next/font/google";

export const googleSansFlex = Google_Sans_Flex({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-google-sans-flex",
});

export const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-geist-mono",
  preload: false,
});
