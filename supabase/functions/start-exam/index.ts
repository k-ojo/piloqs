import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const { exam_id, access_code, student_name, student_code } = await req.json();
    if (typeof exam_id !== "string" || typeof access_code !== "string" || typeof student_name !== "string" || !student_name.trim() || student_name.trim().length > 120 || access_code.length < 6 || access_code.length > 128 || (student_code != null && (typeof student_code !== "string" || student_code.trim().length > 64))) return json({ error: "Enter a valid candidate name and examination access code." }, 400);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: exam, error: examError } = await db.from("exams").select("*").eq("id", exam_id).eq("is_published", true).maybeSingle();
    if (examError || !exam || exam.access_code !== access_code) return json({ error: "The exam code is invalid or this exam is unavailable." }, 403);

    const { data: rows, error: qError } = await db.from("questions")
      .select("id,topic,difficulty,code,prompt,options")
      .in("id", exam.question_ids);
    if (qError || !rows || rows.length !== exam.question_ids.length) return json({ error: "Exam questions are not fully configured yet." }, 500);
    const byId = new Map(rows.map((q) => [q.id, q]));
    const ordered = exam.question_ids.map((id: number) => byId.get(id)).filter(Boolean);
    const expiresAt = new Date(Date.now() + exam.duration_minutes * 60_000).toISOString();
    const { data: attempt, error: attemptError } = await db.from("attempts").insert({
      exam_id, student_name: student_name.trim(), student_code: student_code?.trim() || null,
      expires_at: expiresAt, total: ordered.length, mode: "exam",
    }).select("id,expires_at").single();
    if (attemptError) return json({ error: "Could not start the exam." }, 500);
    return json({
      attempt_id: attempt.id, expires_at: attempt.expires_at,
      exam: { id: exam.id, name: exam.name, duration_minutes: exam.duration_minutes, pass_mark: exam.pass_mark },
      questions: ordered,
    });
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
});
