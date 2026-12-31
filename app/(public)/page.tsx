import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Leaf,
  ShieldCheck,
  Sprout,
  TreePine,
} from "lucide-react";
import { ForestHero } from "@/components/public/ForestHero";
import { GovContainer } from "@/components/public/gov-ui";
import { SectionHeading } from "@/components/public/SectionHeading";
import { MODULES } from "@/lib/formats";
import { Button } from "@/components/ui/button";

const COMMITMENTS = [
  {
    title: "Conservation with accountability",
    description:
      "Supports disciplined administration—from protection and wildlife response to plantation works—without exposing live operational data on the public web.",
    icon: TreePine,
  },
  {
    title: "Tiered departmental governance",
    description:
      "Sequential verification across Beat, Range, Sub-division, Division, and State headquarters, with auditability at every step.",
    icon: ShieldCheck,
  },
  {
    title: "Field-ready digital discipline",
    description:
      "Officers use jurisdiction-scoped workspaces after authentication; citizens browse policy-oriented information on this gateway.",
    icon: Sprout,
  },
];

const QUICK_LINKS = [
  {
    href: "/about",
    title: "Department mandate",
    blurb: "Vision, scope, and institutional role.",
  },
  {
    href: "/workflow",
    title: "Governance model",
    blurb: "How clearance tiers are structured.",
  },
  {
    href: "/schemes",
    title: "Programmes",
    blurb: "State and central forest initiatives.",
  },
];

export default function LandingPage() {
  const featuredModules = MODULES.slice(0, 6);

  return (
    <main className="bg-[var(--gov-page)]">
      <ForestHero />

      <section className="border-b border-[var(--gov-line)] py-14 sm:py-16">
        <GovContainer className="space-y-12">
          <SectionHeading
            eyebrow="Public gateway"
            title="What you can explore"
            description="Learn how the Forest Department organises digital monitoring, functional divisions, programmes, and governance. Detailed returns and officer workflows require secure sign-in."
            align="center"
          />

          <div className="grid gap-4 sm:grid-cols-3">
            {QUICK_LINKS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="lift group rounded-xl border border-[var(--gov-line)] bg-white p-6 shadow-2xs transition-colors hover:border-primary/35"
              >
                <h3 className="display text-lg font-semibold text-foreground group-hover:text-primary">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{card.blurb}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  Read more
                  <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-px group-hover:-translate-y-px" />
                </span>
              </Link>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {COMMITMENTS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-xl border border-[var(--gov-line)] bg-white p-6 shadow-2xs"
                >
                  <span className="inline-flex size-10 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="display mt-4 text-lg font-semibold">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </GovContainer>
      </section>

      <section className="border-t border-[var(--gov-line)] py-14 sm:py-16">
        <GovContainer>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Functional divisions"
              title="Forest operations at a glance"
              description="High-level descriptions only—no live statistics or internal report tables on the public site."
            />
            <Button
              asChild
              variant="outline"
              className="shrink-0 rounded-md border-[var(--gov-line)]"
            >
              <Link href="/modules">
                View all divisions
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredModules.map((mod) => (
              <article
                key={mod.id}
                className="lift overflow-hidden rounded-xl border border-[var(--gov-line)] bg-white shadow-2xs transition-colors hover:border-primary/30"
              >
                <div className="relative h-36">
                  <Image
                    src={mod.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
                  <div className="absolute bottom-3 left-4 flex items-center gap-2">
                    <span className="grid size-8 place-items-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                      <Leaf className="size-4" />
                    </span>
                    <h3 className="display text-base font-semibold text-foreground">
                      {mod.name}
                    </h3>
                  </div>
                </div>
                <p className="line-clamp-3 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                  {mod.blurb}
                </p>
              </article>
            ))}
          </div>
        </GovContainer>
      </section>
    </main>
  );
}