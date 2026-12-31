import { Building2, Clock, Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ContactForm } from "./ContactForm";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="max-w-2xl">
        <Badge
          variant="outline"
          className="mb-4 rounded-full border-emerald-200 bg-emerald-50 text-emerald-800"
        >
          Support & Onboarding
        </Badge>
        <h1 className="display text-4xl font-semibold tracking-tight sm:text-5xl">
          State headquarters desk
        </h1>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">
          Demonstration contact for the Integrated Digital Monitoring Portal.
          Live credentials will be issued by the Department after user mapping.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <Card className="border-emerald-200/80 bg-emerald-50/40">
          <CardHeader>
            <CardTitle className="display text-2xl">Office directory</CardTitle>
            <CardDescription>
              Central coordination cell for Tripura Forest MIS.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200/70 bg-card p-4">
              <Building2 className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Office
                </p>
                <p className="mt-0.5 font-medium text-foreground">
                  Office of the PCCF & HoFF, Agartala, Tripura
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200/70 bg-card p-4">
              <Mail className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Portal support
                </p>
                <p className="mt-0.5 font-medium text-foreground">
                  support@forest.example
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200/70 bg-card p-4">
              <Clock className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Hours
                </p>
                <p className="mt-0.5 font-medium text-foreground">
                  Monday to Friday, 10:00 AM – 5:30 PM IST
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <ContactForm />
      </div>
    </main>
  );
}
