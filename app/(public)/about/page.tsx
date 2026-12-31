import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { OFFICE_COUNTS } from "@/lib/hierarchy";

export const metadata = { title: "About" };

const OBJECTIVES = [
  "Capture field information in the Department’s approved monthly formats.",
  "Standardise monthly, quarterly and annual reporting across all divisions.",
  "Hold a sequential review trail with officer remarks and timestamps.",
  "Give each office a scoped dashboard for its own jurisdiction.",
  "Separate nil returns from reports that were never submitted.",
];

const FAQS = [
  {
    q: "Why does the portal keep the exact scanned format columns?",
    a: "Field officers and monthly sitting reviewers already rely on these exact headings for district and state compilation. Preserving the columns avoids re-training and keeps historical series comparable.",
  },
  {
    q: "How are nil returns handled?",
    a: "When an office has zero activity for a format in a given month, it submits a formal Nil return. The portal records it as Nil rather than Not Submitted so compliance tracking stays accurate.",
  },
  {
    q: "Can an office skip a level in the clearance chain?",
    a: "No. Returns move strictly from Beat to Range, SDFO, DFO, and finally PCCF / State authority. Any office can return a submission with remarks for correction.",
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="max-w-3xl">
        <Badge
          variant="outline"
          className="mb-4 rounded-full border-emerald-200 bg-emerald-50 text-emerald-800"
        >
          Background of the project
        </Badge>
        <h1 className="display text-4xl font-semibold tracking-tight sm:text-5xl">
          A digital repository for Tripura’s forest offices.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
          The Forest Department records plantation, nursery, protection,
          wildlife, revenue, training and park work through Beat, Range,
          Subdivision, District and State offices. This portal is the common
          desk for those returns.
        </p>
      </div>

      <div className="relative mt-10 h-72 overflow-hidden rounded-3xl border border-border bg-surface sm:h-96">
        <Image
          src="/images/mist.jpg"
          alt="Sunlight filtering through a tall forest stand"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="display text-2xl">
              What the portal is built for
            </CardTitle>
            <CardDescription>
              Core operational mandate from the Department’s scope note.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3.5">
              {OBJECTIVES.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm sm:text-base">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="text-foreground/90">{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-emerald-200/80 bg-emerald-50/40">
          <CardHeader>
            <CardTitle className="display text-2xl">
              Administrative network
            </CardTitle>
            <CardDescription>
              Mapped hierarchy tiers across the State of Tripura.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-6">
              {[
                ["Districts", OFFICE_COUNTS.districts],
                ["Subdivisions", OFFICE_COUNTS.subdivisions],
                ["Ranges", OFFICE_COUNTS.ranges],
                ["Beats", OFFICE_COUNTS.beats],
              ].map(([label, val]) => (
                <div
                  key={String(label)}
                  className="rounded-2xl border border-emerald-200/70 bg-card p-4"
                >
                  <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {label}
                  </dt>
                  <dd className="display mt-1 text-3xl font-semibold text-primary">
                    {val}
                  </dd>
                </div>
              ))}
            </dl>
            <Separator className="my-6" />
            <Button asChild className="w-full rounded-full">
              <Link href="/login">
                Open demo workspace
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <section className="mt-16">
        <h2 className="display text-2xl font-semibold sm:text-3xl">
          Frequently asked questions
        </h2>
        <Card className="mt-6 border-border bg-card">
          <CardContent className="px-6 py-2">
            <Accordion type="single" collapsible className="w-full">
              {FAQS.map((faq, idx) => (
                <AccordionItem key={idx} value={`faq-${idx}`}>
                  <AccordionTrigger className="text-left text-base font-medium">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
