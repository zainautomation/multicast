"use client";

import { useState } from "react";
import { api, Button, Card, Field, inputCls, useToast } from "@/components/ui";

/** Claude API & accounts → Password: change the owner's sign-in password. */
export function ChangePassword() {
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const mismatch = confirm.length > 0 && next !== confirm;
  const tooShort = next.length > 0 && next.length < 10;
  const ready = current.length > 0 && next.length >= 10 && next === confirm;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    try {
      await api("/api/settings/password", { method: "PUT", json: { current, next } });
      toast("Password changed. Use it next time you sign in.", "ok");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      toast((err as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card aria-label="Password" className="mt-6 flex flex-col gap-4 p-[26px]">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 font-display text-2xl font-medium">Password</h2>
        <p className="m-0 text-[13.5px] leading-normal text-muted">Change the password you sign in to Multicast with.</p>
      </div>
      <form onSubmit={save} className="flex flex-wrap items-end gap-3">
        <Field label="Current password" className="min-w-[200px] flex-1">
          {(id) => <input id={id} type="password" autoComplete="current-password" className={inputCls} value={current} onChange={(e) => setCurrent(e.target.value)} />}
        </Field>
        <Field label="New password" hint={tooShort ? "At least 10 characters" : undefined} className="min-w-[200px] flex-1">
          {(id) => <input id={id} type="password" autoComplete="new-password" className={inputCls} value={next} onChange={(e) => setNext(e.target.value)} />}
        </Field>
        <Field label="Confirm new password" hint={mismatch ? "Doesn't match" : undefined} className="min-w-[200px] flex-1">
          {(id) => <input id={id} type="password" autoComplete="new-password" className={inputCls} value={confirm} onChange={(e) => setConfirm(e.target.value)} />}
        </Field>
        <Button type="submit" variant="dark" busy={busy} disabled={!ready}>
          Change password
        </Button>
      </form>
    </Card>
  );
}
