import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FORMATS, MODULES } from "@/lib/formats";

export const metadata = { title: "Modules" };

export default function ModulesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-3xl">
          <Badge
            variant="outline"
            className="mb-4 rounded-full border-emerald-200 bg-emerald-50 text-emerald-800"
          >
            Functional Modules
          </Badge>
          <h1 className="display text-4xl font-semibold tracking-tight sm:text-5xl">
            Modules that match the monthly sitting pack.
          </h1>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            The eight functional modules from the scope note, plus scheme
            monitoring and the extra operational formats already in use.
          </p>
        </div>
        <Button asChild className="w-fit rounded-full px-6">
          <Link href="/login">
            Enter the portal
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </div>

      <div className="mt-12 space-y-6">
        {MODULES.map((mod) => {
          const formats = FORMATS.filter((f) => f.module === mod.id);
          return (
            <Card
              key={mod.id}
              className="overflow-hidden border-border bg-card shadow-xs"
            >
              <div className="grid lg:grid-cols-[260px_1fr]">
                <div className="relative h-52 bg-surface lg:h-auto lg:min-h-full">
                  <Image
                    src={mod.image}
                    alt={mod.name}
                    fill
                    sizes="(min-width: 1024px) 260px, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-col justify-between p-6 sm:p-7">
                  <CardHeader className="p-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="display text-2xl sm:text-3xl">
                        {mod.name}
                      </CardTitle>
                      <Badge variant="secondary" className="rounded-full text-primary">
                        {formats.length}{" "}
                        {formats.length === 1 ? "format" : "formats"}
                      </Badge>
                    </div>
                    <CardDescription className="mt-2 text-base text-muted-foreground">
                      {mod.blurb}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="mt-5 p-0">
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {formats.map((f) => (
                        <div
                          key={f.id}
                          className="flex items-start gap-2.5 rounded-xl border border-border bg-surface/60 px-3.5 py-2.5 text-sm"
                        >
                          <FileText className="mt-0.5 size-4 shrink-0 text-primary" />
                          <div>
                            <span className="font-semibold text-foreground">
                              Format {f.code}
                            </span>
                            <span className="text-muted-foreground">
                              {" "}
                              · {f.title}
                            </span>
                            {f.missing && (
                              <Badge
                                variant="outline"
                                className="ml-2 rounded-full border-amber-200 bg-amber-50 text-[10px] text-amber-800"
                              >
                                Scan pending
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
