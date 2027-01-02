import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = { title: "Workflow" };

const STEPS = [
  {
    role: "Tier 1",
    title: "Beat Forest Office",
    text: "After a senior officer publishes a scheme and attaches modules with custom input forms, the Beat office fills out the required data or files a formal nil return with evidence.",
  },
  {
    role: "Tier 2",
    title: "Range Officer",
    text: "The Range Officer verifies entries from the Beat, returns them for correction, rejects with remarks, or forwards verified submissions to the DFO.",
  },
  {
    role: "Tier 3",
    title: "DFO",
    text: "Divisional compilation is reviewed against scheme targets. If accepted by the DFO, the submission moves to the SDFO for sub-divisional verification.",
  },
  {
    role: "Tier 4",
    title: "SDFO",
    text: "The Sub-Divisional Forest Officer checks accepted returns against field realities before escalating to State headquarters.",
  },
  {
    role: "Tier 5",
    title: "State / PCCF Authority",
    text: "A return is marked finally approved only after every earlier office in the chain (Beat → Range → DFO → SDFO) has cleared it.",
  },
];

export default function WorkflowPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="max-w-3xl">
        <Badge
          variant="outline"
          className="mb-4 rounded-full border-emerald-200 bg-emerald-50 text-emerald-800"
        >
          Approval Architecture
        </Badge>
        <h1 className="display text-4xl font-semibold tracking-tight sm:text-5xl">
          Five offices. One mandatory sequence.
        </h1>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">
          A submission cannot skip a level. Nil returns stay visible as nil,
          distinct from offices that have not submitted.
        </p>
      </div>

      <Alert className="mt-8 rounded-2xl border-emerald-200 bg-emerald-50/50">
        <Info className="size-4 text-primary" />
        <AlertTitle className="font-semibold text-foreground">
          Nil vs. Not Submitted
        </AlertTitle>
        <AlertDescription className="text-muted-foreground">
          Reporting zero activity is an explicit, signed declaration (“Nil
          return”)—never confused with a missing report (“Not submitted”).
        </AlertDescription>
      </Alert>

      <ol className="mt-10 space-y-4">
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <Card className="border-border bg-card">
              <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex items-center gap-3 sm:w-32 sm:shrink-0">
                  <span className="display grid size-10 place-items-center rounded-full bg-primary text-base font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <Badge variant="secondary" className="rounded-full text-xs">
                    {step.role}
                  </Badge>
                </div>
                <div className="flex-1">
                  <CardTitle className="display text-xl sm:text-2xl">
                    {step.title}
                  </CardTitle>
                  <CardDescription className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {step.text}
                  </CardDescription>
                </div>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ol>

      <Card className="mt-10 border-emerald-200/80 bg-surface/60">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="display text-lg font-semibold">
              Try the clearance workflow in the demo MIS
            </p>
            <p className="text-sm text-muted-foreground">
              Sign in as Beat, Range, SDFO, DFO, or PCCF to inspect pending
              trails.
            </p>
          </div>
          <Button asChild className="rounded-full">
            <Link href="/login">
              Open demo desk
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
