import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export const metadata = { title: "Schemes" };

const SCHEMES = [
  {
    name: "IGDC",
    tag: "Active",
    text: "Plantation and nursery works reported scheme-wise, including AR rows used in the June pack.",
    progress: 68,
  },
  {
    name: "JICA-SCATFORM",
    tag: "Active",
    text: "Agroforestry, ANR, nursery and DCPN lines that appear across Formats 1 to 7.",
    progress: 54,
  },
  {
    name: "IGDC-CREFLAT",
    tag: "Active",
    text: "Four-tier plantation and high-density bamboo, tracked separately from general IGDC.",
    progress: 41,
  },
  {
    name: "Tripura State Forest Academy",
    tag: "Training",
    text: "Training throughput and participant records, ready for the academy’s own returns.",
    progress: 37,
  },
  {
    name: "Panchakarma",
    tag: "Configured",
    text: "Placeholder scheme desk until the Department confirms the official reporting heads.",
    progress: 22,
  },
  {
    name: "Tripura Forest Research",
    tag: "Research",
    text: "Research milestones and responsible offices, configured as an additional project.",
    progress: 29,
  },
];

export default function SchemesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-3xl">
          <Badge
            variant="outline"
            className="mb-4 rounded-full border-emerald-200 bg-emerald-50 text-emerald-800"
          >
            Scheme Monitoring
          </Badge>
          <h1 className="display text-4xl font-semibold tracking-tight sm:text-5xl">
            Projects and schemes on the same clearance chain.
          </h1>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            Dummy progress for the initiatives named in the scope note.
            Administrators can later configure new schemes without rebuilding
            the portal.
          </p>
        </div>
        <Button asChild variant="outline" className="w-fit rounded-full">
          <Link href="/login">
            Open scheme returns
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {SCHEMES.map((scheme) => (
          <Card key={scheme.name} className="lift border-border bg-card">
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Badge
                    variant="secondary"
                    className="mb-2 rounded-full text-xs text-primary"
                  >
                    {scheme.tag}
                  </Badge>
                  <CardTitle className="display text-2xl">
                    {scheme.name}
                  </CardTitle>
                </div>
                <span className="display text-2xl font-semibold text-primary">
                  {scheme.progress}%
                </span>
              </div>
              <CardDescription className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {scheme.text}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>FY 2026–27 achievement</span>
                  <span>{scheme.progress}% of target</span>
                </div>
                <Progress value={scheme.progress} className="h-2.5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
