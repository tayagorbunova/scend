import frauncesUrl from "./font-files/fraunces-latin.woff2?url";
import geistMonoUrl from "./font-files/geist-mono-latin.woff2?url";
import googleSansFlexUrl from "./font-files/google-sans-flex-latin.woff2?url";

type LocalFont = {
  family: string;
  src: string;
  weight: string;
  variable: string;
};

function localFont({ family, src, weight, variable }: LocalFont) {
  const className = variable.slice(2);
  const style = document.createElement("style");

  style.textContent = `
    @font-face { font-family: "${family}"; src: url("${src}") format("woff2"); font-weight: ${weight}; font-display: swap; }
    .${className} { ${variable}: "${family}"; }
  `;
  document.head.append(style);

  return { variable: className, style: { fontFamily: `"${family}"` } };
}

export const googleSansFlex = localFont({
  family: "Google Sans Flex",
  src: googleSansFlexUrl,
  weight: "400 500",
  variable: "--font-google-sans-flex",
});

export const geistMono = localFont({
  family: "Geist Mono",
  src: geistMonoUrl,
  weight: "400",
  variable: "--font-geist-mono",
});

export const fraunces = localFont({
  family: "Fraunces",
  src: frauncesUrl,
  weight: "100 900",
  variable: "--font-fraunces",
});
