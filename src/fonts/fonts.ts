import localFont from "next/font/local";

export const anton = localFont({
  src: "../../public/fonts/Anton.woff2",
  variable: "--font-anton",
  display: "swap",
  weight: "400",
});

export const syne = localFont({
  src: "../../public/fonts/Syne-ExtraBold.woff2",
  variable: "--font-syne",
  display: "swap",
  weight: "800",
});

export const pinyonScript = localFont({
  src: "../../public/fonts/PinyonScript.woff2",
  variable: "--font-pinyon",
  display: "swap",
  weight: "400",
});

export const inter = localFont({
  src: "../../public/fonts/Inter.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "400 700",
});
