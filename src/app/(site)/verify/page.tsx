import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/server";
import { Container, PageHero } from "@/components/public/primitives";
import { Seal } from "@/components/public/Seal";
import { PUBLIC_CONTROL } from "@/components/public/form-controls";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Verify a certificate",
  description: "Confirm that an MP LEAD certificate or letter of recommendation is genuine.",
};

export default async function VerifyPage({ searchParams }: PageProps<"/verify">) {
  const sp = await searchParams;
  const serial = typeof sp.serial === "string" ? sp.serial.trim().slice(0, 40) : "";
  let row: { serial: string; kind: string; status: string; holder: string; batch_name: string | null; title: string; issued_at: string | null; signatory_name: string | null; signatory_title: string | null } | null = null;
  let failed = false;
  if (serial) {
    try {
      const { data, error } = await createPublicClient().rpc("verify_credential", { p_serial: serial });
      if (error) failed = true;
      row = data?.[0] ?? null;
    } catch {
      failed = true;
    }
  }
  const revoked = row?.status === "revoked";

  return (
    <>
      <PageHero size="sm" eyebrow="Credential verification" hindi="प्रमाण-पत्र सत्यापन" title={<>Verify a <em className="text-gold-bright">certificate.</em></>}
        lead="Every MP LEAD certificate and letter of recommendation carries a serial number. Enter it to confirm the document is genuine." />
      <Container className="py-14 md:py-20">
        <div className="mx-auto max-w-3xl">
          <form className="flex flex-col gap-3 sm:flex-row" action="/verify">
            <label htmlFor="serial" className="sr-only">Serial number</label>
            <input id="serial" name="serial" defaultValue={serial} required placeholder="MPL-B04-0001" className={cn(PUBLIC_CONTROL, "mono h-14 flex-1 text-[17px] tracking-[0.12em] uppercase")} />
            <button className="h-14 rounded-full bg-ink px-8 text-[15px] font-bold text-paper transition-colors hover:bg-lok">Verify</button>
          </form>

          {serial && (
            <div className="mt-10">
              {failed ? (
                <p className="rounded-2xl bg-warn-soft p-6 text-warn">We couldn&apos;t check that right now. Please try again in a minute.</p>
              ) : row ? (
                <div className={cn("relative overflow-hidden rounded-[28px] border p-8 md:p-10", revoked ? "border-bad/30 bg-bad-soft" : "border-lok/25 bg-card")}>
                  <Seal state={revoked ? "revoked" : "verified"} className="absolute -top-6 -right-6 size-40 opacity-90 md:size-48" />
                  <p className={cn("eyebrow", revoked ? "text-bad" : "text-lok")}>{revoked ? "Revoked" : "Verified — genuine document"}</p>
                  <h2 className="display mt-4 max-w-[80%] text-[clamp(34px,5vw,56px)]">{row.holder}</h2>
                  <p className="mt-2 text-[17px] text-ink-soft">{row.title}</p>
                  <dl className="mt-8 grid gap-5 sm:grid-cols-2">
                    {[
                      ["Serial", <span key="s" className="mono">{row.serial}</span>],
                      ["Type", row.kind === "lor" ? "Letter of recommendation" : "Certificate of completion"],
                      ["Batch", row.batch_name ?? "—"],
                      ["Issued", fmtDate(row.issued_at, { day: "numeric", month: "long", year: "numeric" })],
                      ["Signed by", row.signatory_name ? `${row.signatory_name}${row.signatory_title ? `, ${row.signatory_title}` : ""}` : "—"],
                    ].map(([k, v]) => (
                      <div key={String(k)}>
                        <dt className="eyebrow text-ink-mute">{k}</dt>
                        <dd className="mt-1 text-[15.5px] font-semibold">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {revoked && <p className="mt-6 text-[14px] text-bad">This credential has been revoked by the programme office and is no longer valid.</p>}
                </div>
              ) : (
                <div className="rounded-[28px] border border-dashed border-line p-10 text-center">
                  <p className="serif text-[26px]">No issued credential matches “{serial}”.</p>
                  <p className="mt-2 text-[14.5px] text-ink-soft">Check the serial exactly as printed. Credentials that haven&apos;t been issued yet can&apos;t be verified.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </Container>
    </>
  );
}
