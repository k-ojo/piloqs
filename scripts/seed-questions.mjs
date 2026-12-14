import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your shell.");
const source = fs.readFileSync(new URL("../private/questions.json", import.meta.url), "utf8");
const questions = JSON.parse(source).map(q => ({
  id:q.id, topic:q.topic, difficulty:q.difficulty, code:q.code, prompt:q.prompt,
  options:q.options, answer:q.answer, explanation:q.explanation
}));
const supabase = createClient(url,key);
for (let i=0;i<questions.length;i+=100) {
  const {error}=await supabase.from("questions").upsert(questions.slice(i,i+100));
  if(error) throw error;
}
console.log(`Imported ${questions.length} questions.`);
