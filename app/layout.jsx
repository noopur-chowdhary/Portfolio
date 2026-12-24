import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/great-vibes/latin-400.css";
import "./globals.css";
import Link from "next/link";
import SiteNav from "../components/SiteNav";
import { profile, externalUrl } from "../lib/content.mjs";

export const metadata = {
  title: {default:"Noopur Chowdhary — Data Science & Machine Learning",template:"%s | Noopur Chowdhary"},
  description: "Machine learning systems, experiments, evaluation and engineering."
};
export default function RootLayout({children}){
  const p=profile();
  return <html lang="en"><body>
    <a className="skip" href="#main">Skip to content</a>
    <SiteNav/>{children}
    <footer className="site-footer wrap">
      <Link href="/" aria-label="Return home" className="footer-name">{p.name}</Link>
      <div>{externalUrl(p.linkedin_url)&&<a href={externalUrl(p.linkedin_url)} target="_blank" rel="noreferrer">LinkedIn</a>}{externalUrl(p.github_url)&&<a href={externalUrl(p.github_url)} target="_blank" rel="noreferrer">GitHub</a>}</div>
    </footer>
  </body></html>;
}
