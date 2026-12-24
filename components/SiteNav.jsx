"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";

const links=[["/","Home"],["/projects","Projects"],["/research-lab","Research Lab"],["/about","About"],["/resume","Resume"]];
export default function SiteNav(){
  const pathname=usePathname();
  return <header className="site-header"><div className="nav-shell nav-only">
    <nav aria-label="Main navigation">{links.map(([href,label])=>{
      const active=pathname===href||(href!=="/"&&pathname.startsWith(href+"/"));
      return <Link key={href} href={href} aria-current={active?"page":undefined} className={active?"active":undefined}>{label}</Link>;
    })}</nav>
  </div></header>;
}
