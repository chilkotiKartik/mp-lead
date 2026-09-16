"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { fail, ok, parseForm, type ActionState } from "@/lib/actions";
import { createPublicClient } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string({ error: "Enter your name" }).min(2, "Enter your name").max(120),
  email: z.email({ error: "Enter a valid email" }).max(200),
  topic: z.enum(["General", "Applications", "Partnerships", "Media", "Alumni"]).default("General"),
  message: z.string({ error: "Write a message" }).min(10, "Tell us a little more (10 characters or more)").max(4000),
  website: z.string().max(0).optional(), // honeypot
});

export async function sendContactMessage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseForm(schema, formData);
  if (!parsed.success) return parsed.state;
  const jar = await cookies();
  const last = Number(jar.get("mplead_contact")?.value ?? 0);
  if (Date.now() - last < 60_000) return fail("You've just sent a message. Please wait a minute before sending another.");
  const { name, email, topic, message } = parsed.data;
  const { error } = await createPublicClient().from("contact_messages").insert({ name, email: email.toLowerCase(), topic, message });
  if (error) return fail("We couldn't send your message. Please try again shortly.");
  jar.set("mplead_contact", String(Date.now()), { httpOnly: true, sameSite: "lax", maxAge: 600, path: "/contact" });
  return ok("Thank you — your message has reached the programme office.");
}
