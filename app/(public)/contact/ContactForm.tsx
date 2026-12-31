"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [topic, setTopic] = useState("credentials");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="display text-2xl">Send a support note</CardTitle>
        <CardDescription>
          Demonstration form for office onboarding, format queries, or role
          mapping requests.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sent ? (
          <Alert className="border-emerald-200 bg-emerald-50 text-emerald-950">
            <CheckCircle2 className="size-4 text-primary" />
            <AlertTitle>Note recorded (demonstration)</AlertTitle>
            <AlertDescription>
              In production, this routes directly to the State HQ MIS cell in
              Agartala.
            </AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Officer name</Label>
                <Input id="contact-name" placeholder="e.g. R. Debbarma" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-office">Office / Division</Label>
                <Input
                  id="contact-office"
                  placeholder="e.g. West Tripura DFO"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-topic">Subject</Label>
              <Select value={topic} onValueChange={setTopic}>
                <SelectTrigger id="contact-topic">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credentials">
                    Officer credentials & role mapping
                  </SelectItem>
                  <SelectItem value="format">
                    Monthly format clarification
                  </SelectItem>
                  <SelectItem value="technical">
                    Technical / portal issue
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-msg">Message</Label>
              <Textarea
                id="contact-msg"
                rows={4}
                placeholder="Describe your request…"
                required
              />
            </div>
            <Button type="submit" className="rounded-full px-6">
              <Send className="mr-2 size-4" />
              Submit note
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
