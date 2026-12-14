import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
// Extra time for the automatic time-up submission to reach the server.
const GRACE_MS = 30_000;
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const { attempt_id, answers } = await req.json();
    if (typeof attempt_id !== "string" || !/^[0-9a-f-]{36}$/i.test(attempt_id) || !answers || typeof answers !== "object" || Array.isArray(answers)) return json({ error: "A valid attempt and answer map are required." }, 400);
    for (const [questionId, choice] of Object.entries(answers)) {
      if (!/^\d+$/.test(questionId) || !Number.isInteger(choice) || Number(choice) < 0 || Number(choice) > 3) {
        return json({ error: "One or more submitted answers are invalid." }, 400);
      }
    }
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: attempt, error: aError } = await db.from("attempts").select("*,exams(name,pass_mark)").eq("id", attempt_id).maybeSingle();
    if (aError || !attempt) return json({ error: "Attempt not found." }, 404);
    if (attempt.status !== "started") return json({ error: "This attempt has already been submitted." }, 409);
    if (Date.now() > new Date(attempt.expires_at).getTime() + GRACE_MS) {
      await db.from("attempts").update({ status: "expired" }).eq("id", attempt_id);
      return json({ error: "The exam time has expired." }, 410);
    }
    const { data: exam } = await db.from("exams").select("question_ids,pass_mark").eq("id", attempt.exam_id).single();
    const { data: qs, error: qError } = await db.from("questions").select("id,answer,explanation,options").in("id", exam.question_ids);
    if (qError || !qs) return json({ error: "Could not grade this attempt." }, 500);
    const keyed = new Map(qs.map((q) => [String(q.id), q]));
    const allowedIds = new Set(exam.question_ids.map((id: number) => String(id)));
    if (Object.keys(answers).some((id) => !allowedIds.has(id))) return json({ error: "The submission contains answers for questions outside this examination." }, 400);
    let score = 0;
    const review = exam.question_ids.map((id: number) => {
      const q = keyed.get(String(id));
      if (!q) throw new Error("Question configuration is incomplete.");
      const selected = Number.isInteger(answers[String(id)]) ? answers[String(id)] : null;
      const correct = selected === q.answer;
      if (correct) score++;
      return { question_id: id, selected, correct_answer: q.answer, is_correct: correct, explanation: q.explanation, options: q.options };
    });
    const total = review.length;
    const percent = Math.round((score / Math.max(1, total)) * 100);
    const passed = percent >= exam.pass_mark;
    const { data: saved, error: saveError } = await db.from("attempts").update({
      answers, score, total, percent, passed, submitted_at: new Date().toISOString(), status: "submitted",
    }).eq("id", attempt_id).eq("status", "started").select("id").maybeSingle();
    if (saveError) return json({ error: "Could not save the result." }, 500);
    if (!saved) return json({ error: "This attempt has already been submitted or is no longer active." }, 409);
    return json({ score, total, percent, passed, pass_mark: exam.pass_mark, review });
  } catch {
    return json({ error: "Invalid submission." }, 400);
  }
});
