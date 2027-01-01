"use client";

import { useState, useTransition } from "react";
import { track } from "@/lib/analytics";
import { useTranslations } from "next-intl";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Button } from "@/components/ui/button";

export function PartnerApplicationForm() {
  const t = useTranslations("forms");
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      type: fd.get("type"),
      name: fd.get("name"),
      contactName: fd.get("contactName"),
      phone: fd.get("phone"),
      email: fd.get("email"),
      notes: fd.get("notes"),
    };
    startTransition(async () => {
      const res = await fetch("/api/partners/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) track("partner_applied", { partner_type: String(fd.get("type")) });
      setResult({ ok: res.ok, message: res.ok ? t("received") : t("failed") });
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label={t("partnerType")} htmlFor="type">
        <Select id="type" name="type" defaultValue="driver">
          <option value="driver">{t("driver")}</option>
          <option value="hotel">{t("hotel")}</option>
          <option value="rental">{t("rental")}</option>
          <option value="school">{t("school")}</option>
          <option value="venue">{t("venue")}</option>
          <option value="organiser">{t("organiser")}</option>
        </Select>
      </Field>
      <Field label={t("businessName")} htmlFor="name"><Input id="name" name="name" required /></Field>
      <Field label={t("contactName")} htmlFor="contactName"><Input id="contactName" name="contactName" required /></Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={t("phone")} htmlFor="phone"><Input id="phone" name="phone" type="tel" required /></Field>
        <Field label={t("email")} htmlFor="email"><Input id="email" name="email" type="email" required /></Field>
      </div>
      <Field label={t("notes")} htmlFor="notes"><Textarea id="notes" name="notes" rows={4} /></Field>
      <div className="flex items-center gap-4">
        <Button type="submit" variant="cta" disabled={pending}>{pending ? t("sending") : t("send")}</Button>
        {result ? (
          <p className={result.ok ? "text-small text-status-open" : "text-small text-status-closed"}>{result.message}</p>
        ) : null}
      </div>
    </form>
  );
}
