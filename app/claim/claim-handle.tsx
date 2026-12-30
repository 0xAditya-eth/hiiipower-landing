"use client";

import React from "react";
import Link from "next/link";
import { ExperienceShell } from "@/components/experience/experience-shell";
import { HeroCascade } from "@/components/experience/motion";
import { HANDLE_MAX, parseEmail, parseHandle } from "@/lib/handles";

type Mode = "off" | "test" | "live" | "demo";

type Step =
  | { kind: "pick" }
  | { kind: "available"; handle: string }
  | { kind: "paying"; handle: string }
  | { kind: "done"; handle: string; email: string };

type RazorpayResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = { open: () => void; on: (event: string, cb: () => void) => void };
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayCtor;
  }
}

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

function loadCheckout(): Promise<RazorpayCtor> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(window.Razorpay);
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SRC}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () =>
      window.Razorpay ? resolve(window.Razorpay) : reject(new Error("no checkout"))
    );
    script.addEventListener("error", () => reject(new Error("checkout failed to load")));
    if (!existing) {
      script.src = CHECKOUT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
  });
}

const fieldClass =
  "min-w-0 flex-1 border-0 bg-transparent text-[15px] text-zinc-900 outline-none placeholder:text-zinc-400";
const pillClass =
  "relative flex min-h-12 w-full max-w-sm items-center gap-2 rounded-full bg-white px-1 py-1 pl-5 shadow-[0_12px_40px_rgba(0,0,0,0.45)]";
const pillButtonClass =
  "shrink-0 rounded-full bg-zinc-900 px-4 py-2 text-xs font-semibold tracking-wide text-white transition hover:bg-zinc-800 disabled:opacity-60";

export function ClaimHandle({ mode, demoReason }: { mode: Mode; demoReason?: string }) {
  const [priceLabel, setPriceLabel] = React.useState<string | null>(null);
  const [step, setStep] = React.useState<Step>({ kind: "pick" });
  const [handleInput, setHandleInput] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const open = mode !== "off";

  React.useEffect(() => {
    let cancelled = false;
    fetch("/api/handles/price")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { label?: string } | null) => {
        if (!cancelled && json?.label) setPriceLabel(json.label);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  async function onCheck(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = parseHandle(handleInput);
    if (!parsed.ok) {
      setError(parsed.reason);
      return;
    }
    if (mode === "demo") {
      setStep({ kind: "available", handle: parsed.handle });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/handles/check?handle=${encodeURIComponent(parsed.handle)}`);
      const json = (await res.json()) as { available?: boolean; reason?: string };
      if (json.available) setStep({ kind: "available", handle: parsed.handle });
      else setError(json.reason || "That handle isn't available.");
    } catch {
      setError("We couldn't check that handle. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onPay(e: React.FormEvent) {
    e.preventDefault();
    if (step.kind !== "available") return;
    setError(null);
    const cleanEmail = parseEmail(email);
    if (!cleanEmail) {
      setError("Enter a valid email.");
      return;
    }
    const handle = step.handle;

    if (mode === "demo") {
      setStep({ kind: "done", handle, email: cleanEmail });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/handles/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle, email: cleanEmail }),
      });
      const order = (await res.json()) as {
        error?: string;
        orderId?: string;
        keyId?: string;
        amount?: number;
        currency?: string;
        hideContact?: boolean;
      };
      if (!res.ok || !order.orderId) {
        setError(order.error || "Something went wrong. Try again.");
        setBusy(false);
        return;
      }

      const Razorpay = await loadCheckout();
      setStep({ kind: "paying", handle });
      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "HiiiPower",
        description: `Handle @${handle}`,
        prefill: { email: cleanEmail },
        // They already entered their email on our page, and it's the one the
        // handle is locked to, so don't ask again or let it change here.
        readonly: { email: true },
        hidden: { email: true, ...(order.hideContact ? { contact: true } : {}) },
        theme: { color: "#ff3366" },
        modal: {
          ondismiss: () => {
            setBusy(false);
            setStep({ kind: "available", handle });
          },
        },
        handler: async (response: RazorpayResponse) => {
          try {
            const verify = await fetch("/api/handles/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              }),
            });
            const json = (await verify.json()) as { ok?: boolean; error?: string };
            if (json.ok) {
              setStep({ kind: "done", handle, email: cleanEmail });
            } else {
              setStep({ kind: "available", handle });
              setError(json.error || "Payment could not be verified.");
            }
          } catch {
            setStep({ kind: "available", handle });
            setError(
              "We couldn't confirm your payment yet. If you were charged, your handle will still be locked to your email."
            );
          } finally {
            setBusy(false);
          }
        },
      });
      checkout.on("payment.failed", () => {
        setError("The payment didn't go through. You can try again.");
      });
      checkout.open();
    } catch {
      setError("Something went wrong. Try again.");
      setBusy(false);
      setStep({ kind: "available", handle });
    }
  }

  return (
    <ExperienceShell>
      <main>
        <section className="px-5 pt-28 pb-16 sm:px-8 sm:pt-36 lg:px-12">
          <div className="mx-auto max-w-3xl text-center">
            {mode === "test" && (
              <p className="mx-auto mb-6 w-fit rounded-full border border-amber-300/30 px-3 py-1 text-xs text-amber-200">
                Test mode: no real money is charged.
              </p>
            )}
            {mode === "demo" && (
              <p className="mx-auto mb-6 w-fit rounded-full border border-amber-300/30 px-3 py-1 text-xs text-amber-200">
                Preview only: payments aren&apos;t set up here, so there&apos;s no checkout and
                nothing is saved.{demoReason ? ` (${demoReason})` : ""}
              </p>
            )}

            <HeroCascade>
              <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-6xl">
                {step.kind === "done"
                  ? mode === "demo"
                    ? `Preview: @${step.handle} would be yours`
                    : `@${step.handle} is yours`
                  : "Claim your handle"}
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-balance text-sm leading-relaxed text-white/50 sm:text-base">
                {step.kind === "done"
                  ? mode === "demo"
                    ? `This is a preview with no payment, so nothing was claimed. After a real payment, the page says it's locked to ${step.email}.`
                    : `It's locked to ${step.email}. You're also on the waitlist, and we'll invite you soon.`
                  : `No invite needed. Pay ${priceLabel ?? "once"}${priceLabel ? " once" : ""} and your @ is locked to your email.`}
              </p>
            </HeroCascade>

            <div className="mx-auto mt-10 flex max-w-xl flex-col items-center">
              {!open && (
                <p className="text-sm text-white/50">Handle claims open soon.</p>
              )}

              {open && step.kind === "pick" && (
                <form onSubmit={onCheck} className={pillClass}>
                  <span className="text-[15px] text-zinc-400">@</span>
                  <input
                    value={handleInput}
                    onChange={(e) => {
                      setHandleInput(e.target.value);
                      setError(null);
                    }}
                    maxLength={HANDLE_MAX + 1}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="yourhandle"
                    aria-label="Handle"
                    className={fieldClass}
                  />
                  <button type="submit" disabled={busy} className={pillButtonClass}>
                    {busy ? "…" : "Check"}
                  </button>
                </form>
              )}

              {open && (step.kind === "available" || step.kind === "paying") && (
                <>
                  <p className="mb-5 text-sm text-white/70">
                    <span className="font-semibold text-white">@{step.handle}</span> is
                    available.{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setStep({ kind: "pick" });
                        setError(null);
                      }}
                      className="underline decoration-white/20 underline-offset-4 hover:text-accent"
                    >
                      Change
                    </button>
                  </p>
                  <form onSubmit={onPay} className={pillClass}>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError(null);
                      }}
                      placeholder="email you'll sign up with"
                      aria-label="Email"
                      className={fieldClass}
                    />
                    <button
                      type="submit"
                      disabled={busy || !priceLabel}
                      className={pillButtonClass}
                    >
                      {busy ? "…" : priceLabel ? `Pay ${priceLabel}` : "Pay"}
                    </button>
                  </form>
                  <p className="mt-4 max-w-sm text-balance text-sm leading-relaxed text-white/80">
                    You can&apos;t change your email or your handle after you pay.
                  </p>
                  <p className="mt-2 max-w-sm text-balance text-xs leading-relaxed text-white/40">
                    Only an account with this email can use @{step.handle}, so check it
                    before you pay.
                  </p>
                  <p className="mt-2 max-w-sm text-balance text-xs leading-relaxed text-white/40">
                    You can get a refund within 7 days of paying, minus any payment provider
                    fees. By paying, you agree to the{" "}
                    <Link href="/claim-terms" className="underline decoration-white/20 underline-offset-4 hover:text-accent">
                      handle claim terms
                    </Link>{" "}
                    and{" "}
                    <Link href="/refunds" className="underline decoration-white/20 underline-offset-4 hover:text-accent">
                      refund policy
                    </Link>
                    .
                  </p>
                </>
              )}

              {error && <p className="mt-4 text-sm text-rose-300">{error}</p>}

              {step.kind === "done" && (
                <p className="max-w-sm text-balance text-sm leading-relaxed text-white/70">
                  Your email and handle can&apos;t be changed.
                </p>
              )}

              {step.kind !== "done" && (
                <p className="mt-10 max-w-sm text-balance text-xs leading-relaxed text-white/40">
                  One handle per email, and neither can be changed later. Handles are 3
                  to 30 characters: letters, numbers and dots.{" "}
                  <Link href="/invite" className="underline decoration-white/20 underline-offset-4 hover:text-accent">
                    Need an invite instead?
                  </Link>
                </p>
              )}
            </div>
          </div>
        </section>
      </main>
    </ExperienceShell>
  );
}
