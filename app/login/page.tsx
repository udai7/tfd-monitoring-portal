"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { StateEmblem, TripuraLogo } from "@/components/public/gov-icons";
import { GovContainer, TricolorStrip } from "@/components/public/gov-ui";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/auth";
import { DEMO_USERS, ROLE_LABEL } from "@/lib/hierarchy";
import type { Role } from "@/lib/types";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState<Role>("pccf");
  const [password, setPassword] = useState("forest");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedUser = DEMO_USERS.find((u) => u.role === role);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password !== "forest") {
      setError("Use the demo password: forest");
      return;
    }
    setSubmitting(true);
    login(role);
    router.push("/app");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--gov-page)]">
      <TricolorStrip />
      <div className="border-b border-[var(--gov-line)] bg-[var(--gov-navy-950)] text-[12px] text-blue-100">
        <GovContainer className="flex h-9 items-center gap-2">
          <StateEmblem size={20} light />
          <span className="truncate font-semibold text-white">
            Secure officer gateway · Forest Department, Tripura
          </span>
        </GovContainer>
      </div>

      <main className="flex flex-1 flex-col px-4 py-8 sm:px-6 lg:py-12">
        <GovContainer className="flex flex-1 flex-col">
          <Link
            href="/"
            className="mb-6 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-[var(--gov-navy)]"
          >
            <ArrowLeft className="size-4" />
            Back to public portal
          </Link>

          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-hidden rounded-2xl border border-[var(--gov-line)] bg-white shadow-lg lg:min-h-[560px] lg:flex-row">
            <div className="relative hidden min-h-[220px] flex-col justify-between overflow-hidden bg-[var(--gov-navy-950)] p-8 text-white lg:flex lg:w-[44%] lg:min-h-0 lg:p-10">
              <Image
                src="/images/canopy.jpg"
                alt=""
                fill
                priority
                sizes="44vw"
                className="object-cover opacity-45"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[var(--gov-navy-950)]/40 via-[var(--gov-navy-950)]/75 to-[var(--gov-navy-950)]/95" />

              <div className="relative z-10">
                <TripuraLogo size={64} priority />
              </div>

              <div className="relative z-10 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-200/90">
                  Government of Tripura
                </p>
                <h1 className="display text-2xl font-bold leading-tight tracking-tight xl:text-[1.75rem]">
                  Integrated Digital Monitoring Portal
                </h1>
                <p className="max-w-sm text-sm leading-relaxed text-blue-100/85">
                  Sign in with your designated role to open jurisdiction-scoped
                  dashboards, monthly formats, approvals, and documents.
                </p>
              </div>

              <p className="relative z-10 text-[11px] text-blue-200/80">
                Demonstration environment · sample data only
              </p>
            </div>

            <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-10 lg:px-12">
              <div className="mx-auto w-full max-w-sm">
                <div className="mb-8 flex items-center gap-3 lg:hidden">
                  <TripuraLogo size={52} />
                  <div className="leading-tight">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Government of Tripura
                    </p>
                    <p className="display text-lg font-bold text-[var(--gov-navy)]">
                      TFD Monitor
                    </p>
                  </div>
                </div>

                <h2 className="display text-2xl font-semibold tracking-tight text-[var(--gov-navy)]">
                  Officer sign in
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Choose a demo account tier. Password for all users:{" "}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-medium text-foreground">
                    forest
                  </span>
                </p>

                <form className="mt-8 space-y-5" onSubmit={onSubmit}>
                  <div className="space-y-2">
                    <Label htmlFor="role-select" className="text-foreground">
                      Role & office
                    </Label>
                    <Select
                      value={role}
                      onValueChange={(v) => setRole(v as Role)}
                    >
                      <SelectTrigger
                        id="role-select"
                        className="h-11 w-full rounded-md border-[var(--gov-line)] bg-white"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DEMO_USERS.map((user) => (
                          <SelectItem key={user.id} value={user.role}>
                            {ROLE_LABEL[user.role]} · {user.office}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedUser ? (
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                          {selectedUser.name}
                        </span>{" "}
                        — {selectedUser.title}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password-input" className="text-foreground">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="password-input"
                        type="password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (error) setError("");
                        }}
                        className="h-11 rounded-md border-[var(--gov-line)] pl-10"
                        autoComplete="current-password"
                      />
                    </div>
                  </div>

                  {error ? (
                    <Alert variant="destructive" className="py-2.5">
                      <AlertCircle className="size-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  ) : null}

                  <Button
                    type="submit"
                    size="lg"
                    loading={submitting}
                    className="h-11 w-full rounded-md bg-[var(--gov-navy)] text-sm font-semibold hover:bg-[var(--gov-navy-700)]"
                  >
                    {submitting ? (
                      "Opening workspace…"
                    ) : (
                      <>
                        Sign in to workspace
                        <ArrowRight className="ml-2 size-4" />
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </GovContainer>
      </main>
    </div>
  );
}