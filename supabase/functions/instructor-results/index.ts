import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const auth = req.headers.get("Authorization");
  if (!auth) return json({ error: "Sign in required." }, 401);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: "Invalid session." }, 401);
  const { data: instructor } = await db.from("instructors").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!instructor) return json({ error: "Instructor access required." }, 403);
  const { data, error } = await db.from("attempts").select("id,exam_id,student_name,student_code,score,total,percent,passed,mode,status,started_at,submitted_at,exams(name)").order("submitted_at", { ascending: false }).limit(500);
  if (error) return json({ error: "Could not load results." }, 500);
  return json({ attempts: data });
});
