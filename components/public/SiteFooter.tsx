import type { ReactNode } from "react";
import Link from "next/link";
import { ExternalLink, LogIn, Mail, MapPin, Phone } from "lucide-react";
import { GovContainer, TricolorStrip } from "@/components/public/gov-ui";
import { TripuraLogo } from "@/components/public/gov-icons";

const PORTAL_LINKS = [
  { href: "/about", label: "About the Department" },
  { href: "/modules", label: "Functional Divisions" },
  { href: "/schemes", label: "Programmes & Schemes" },
  { href: "/workflow", label: "Governance Framework" },
  { href: "/contact", label: "Contact & Support" },
];

const EXTERNAL_LINKS = [
  { label: "Government of Tripura", href: "https://tripura.gov.in" },
  { label: "National Portal of India", href: "https://www.india.gov.in" },
  { label: "Digital India", href: "https://www.digitalindia.gov.in" },
  { label: "RTI Online", href: "https://rtionline.gov.in" },
];

export function SiteFooter() {
  return (
    <footer
      id="site-footer"
      className="mt-auto border-t border-[var(--gov-line)] bg-[var(--gov-navy-950)] text-blue-100"
    >
      <TricolorStrip />
      <GovContainer className="py-12 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 sm:col-span-2 lg:col-span-5">
            <div className="flex items-start gap-4">
              <TripuraLogo size={60} />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-blue-300">
                  Government of Tripura
                </p>
                <p className="display text-xl font-bold text-white sm:text-2xl">
                  TFD Monitor
                </p>
                <p className="text-xs text-blue-200">
                  Integrated Digital Monitoring Portal
                </p>
                <p className="mt-1 text-xs text-blue-300/90">
                  Forest Department
                </p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-blue-200">
              Public information gateway for forest governance in Tripura.
              Authorised officers sign in to access jurisdiction-scoped monitoring
              workspaces, approvals, and document repositories.
            </p>
            <Link
              href="/login"
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-dim"
            >
              <LogIn className="size-4" />
              Officer login
            </Link>
          </div>

          <FooterColumn title="Portal" className="min-w-0 lg:col-span-3">
            <ul className="space-y-2.5">
              {PORTAL_LINKS.map((link) => (
                <li key={link.href}>
                  <FooterLink href={link.href}>{link.label}</FooterLink>
                </li>
              ))}
            </ul>
          </FooterColumn>

          <FooterColumn title="Contact & links" className="min-w-0 lg:col-span-4">
            <ul className="space-y-3 text-sm text-blue-200">
              <li className="flex gap-3 leading-relaxed">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  Office of the PCCF &amp; HoFF, Agartala, Tripura 799001
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="size-4 shrink-0 text-primary" />
                <span>0381-232-0000</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="size-4 shrink-0 text-primary" />
                <a
                  href="mailto:support@forest.tripura.gov.in"
                  className="break-all hover:text-white"
                >
                  support@forest.tripura.gov.in
                </a>
              </li>
            </ul>
            <p className="mt-6 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              External resources
            </p>
            <ul className="mt-2 space-y-1.5">
              {EXTERNAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-blue-200 transition-colors hover:text-white"
                  >
                    <ExternalLink className="size-3.5 shrink-0" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </FooterColumn>
        </div>
      </GovContainer>

      <div className="border-t border-white/10 bg-black/20">
        <GovContainer className="space-y-4 py-6 text-[12px] leading-relaxed text-blue-200">
          <p>
            © {new Date().getFullYear()} Government of Tripura. Content owned
            and maintained by the Forest Department.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {["Privacy Policy", "Terms of Use", "Accessibility", "Disclaimer"].map(
              (item) => (
                <span
                  key={item}
                  className="cursor-default hover:text-white"
                >
                  {item}
                </span>
              ),
            )}
          </div>
        </GovContainer>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h3 className="text-[13px] font-semibold uppercase tracking-[0.1em] text-white">
        {title}
      </h3>
      <span
        className="mt-2 block h-0.5 w-10 rounded-full bg-primary"
        aria-hidden
      />
      <div className="mt-4">{children}</div>
    </div>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="text-sm text-blue-200 transition-colors hover:text-white hover:underline hover:underline-offset-4"
    >
      {children}
    </Link>
  );
}