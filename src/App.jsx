import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { BookOpen, BrainCircuit, ChartNoAxesCombined, Code2, LayoutDashboard, LogOut, ShieldCheck, Timer, Trophy, Users, CheckCircle2, CircleHelp, Download, ArrowLeft, ArrowRight, LockKeyhole, ClipboardCheck } from 'lucide-react';
import { TreeArt, PAPER_ART } from './Art.jsx';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const db = SUPABASE_URL && KEY ? createClient(SUPABASE_URL, KEY) : null;
const EXAMS = [
  {id:'set-1',name:'Fundamentals & Code Tracing',duration:30,passMark:70,count:20},
  {id:'set-2',name:'Linked Lists, Stacks & Queues',duration:30,passMark:70,count:20},
  {id:'set-3',name:'Trees, Heaps, Graphs & Hashing',duration:30,passMark:70,count:20},
  {id:'set-4',name:'Searching, Sorting & Recursion',duration:30,passMark:70,count:20},
  {id:'set-5',name:'Debugging, STL & Advanced C++',duration:30,passMark:70,count:20},
];
const topics = ['Arrays','Pointers','Complexity','Linked Lists','Stacks','Queues','Trees','Heaps','Graphs','Searching','Sorting','Recursion','STL','Debugging','Mixed'];

export default function App(){
  const [page,setPage]=useState('home');
  const [student,setStudent]=useState({name:'',code:'',accessCode:''});
  const [selectedExam,setSelectedExam]=useState(EXAMS[0]);
  const [attempt,setAttempt]=useState(null);
  const [questions,setQuestions]=useState([]);
  const [answers,setAnswers]=useState({});
  const [index,setIndex]=useState(0);
  const [remaining,setRemaining]=useState(0);
  const [result,setResult]=useState(null);
  const [busy,setBusy]=useState(false);
  const [toast,setToast]=useState('');
  const [authEmail,setAuthEmail]=useState('');
  const [authPass,setAuthPass]=useState('');
  const [session,setSession]=useState(null);
  const [attempts,setAttempts]=useState([]);
  const [loadingResults,setLoadingResults]=useState(false);

  useEffect(()=>{ if(!db)return; db.auth.getSession().then(({data})=>setSession(data.session)); const {data:{subscription}}=db.auth.onAuthStateChange((_e,s)=>setSession(s)); return()=>subscription.unsubscribe(); },[]);
  useEffect(()=>{ if(!attempt || result)return; const timer=window.setInterval(()=>setRemaining(s=>Math.max(0,s-1)),1000); return()=>window.clearInterval(timer); },[attempt,result]);
  useEffect(()=>{ if(attempt && remaining===0 && !result && !busy) submitExam(true); },[remaining,attempt,result,busy]);
  useEffect(()=>{ if(page==='dashboard' || page==='students') loadResults(); },[page,session]);

  const notify=(message)=>{setToast(message);window.setTimeout(()=>setToast(''),3500)};
  const current=questions[index];
  const formatTime=(s)=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  async function beginExam(e){
    e?.preventDefault();
    if(!db){notify('Cloud examination is not configured. The instructor must finish the Supabase setup first.');return;}
    if(!student.name.trim() || !student.accessCode.trim()){notify('Enter your full name and the examination access code.');return;}
    setBusy(true);
    const {data,error}=await db.functions.invoke('start-exam',{body:{exam_id:selectedExam.id,access_code:student.accessCode.trim(),student_name:student.name.trim(),student_code:student.code.trim()}});
    setBusy(false);
    if(error || data?.error){notify(data?.error || error?.message || 'Could not start the examination.');return;}
    setAttempt({id:data.attempt_id,expiresAt:data.expires_at,exam:data.exam});
    setQuestions(data.questions);setAnswers({});setIndex(0);setResult(null);
    setRemaining(Math.max(0,Math.floor((new Date(data.expires_at).getTime()-Date.now())/1000)));
    setPage('quiz');
  }

  async function submitExam(auto=false){
    if(busy || result)return;
    if(!attempt || !db)return;
    setBusy(true);
    const {data,error}=await db.functions.invoke('submit-exam',{body:{attempt_id:attempt.id,answers}});
    setBusy(false);
    if(error || data?.error){notify(data?.error || error?.message || 'Submission failed. Please contact the instructor.');return;}
    setResult(data);setRemaining(0);setPage('result');
    if(auto)notify('Time is up. Your answers were submitted automatically.');
  }


  async function signIn(e){
    e.preventDefault(); if(!db){notify('Supabase is not configured.');return;} setBusy(true);
    const {data,error}=await db.auth.signInWithPassword({email:authEmail,password:authPass});setBusy(false);
    if(error){notify(error.message);return;} setSession(data.session);setPage('dashboard');
  }
  async function loadResults(){
    if(!db || !session){setAttempts([]);return;} setLoadingResults(true);
    const {data,error}=await db.functions.invoke('instructor-results');setLoadingResults(false);
    if(error || data?.error){setAttempts([]);if(page==='dashboard'||page==='students')notify(data?.error||'Instructor access could not be verified.');return;}
    setAttempts((data.attempts||[]).map(a=>({id:a.id,student:a.student_name,studentCode:a.student_code,exam:a.exams?.name||a.exam_id,score:a.score,total:a.total,percent:a.percent,passed:a.passed,submittedAt:a.submitted_at,startedAt:a.started_at,status:a.status})));
  }
  async function signOut(){if(db)await db.auth.signOut();setSession(null);setAttempts([]);setPage('home');}
  function exportResults(){const blob=new Blob([JSON.stringify(attempts,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='cpp-mastery-results.json';a.click();URL.revokeObjectURL(url);}

  const nav=(p)=>setPage(p);
  const answered=Object.keys(answers).length;
  const avg=attempts.length?Math.round(attempts.reduce((s,a)=>s+(a.percent||0),0)/attempts.length):0;

  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><div className="brand-mark"><Code2 size={22}/></div><div><b>DS<span>MASTERY</span></b><small>C++ assessment platform</small></div></div><div className="workspace-label">LEARNING</div><nav>
      <button className={page==='home'?'active':''} onClick={()=>nav('home')}><LayoutDashboard/>Overview</button>
      <button className={page==='practice'?'active':''} onClick={()=>nav('practice')}><BrainCircuit/>Study topics</button>
      <button className={page==='exams'?'active':''} onClick={()=>nav('exams')}><ShieldCheck/>Examinations</button>
      <button className={page==='bank'?'active':''} onClick={()=>nav('bank')}><BookOpen/>Question bank</button>
      <div className="workspace-label admin-label">INSTRUCTOR</div>
      <button className={page==='dashboard'?'active':''} onClick={()=>nav(session?'dashboard':'instructor')}><ChartNoAxesCombined/>Analytics dashboard</button>
      <button className={page==='students'?'active':''} onClick={()=>nav(session?'students':'instructor')}><Users/>Students & results</button>
    </nav><div className="sidebar-bottom"><div className="secure-note"><ShieldCheck size={17}/><span><b>Secure assessment</b><small>Server-side grading</small></span></div><button className="profile" onClick={()=>nav('instructor')}><div className="avatar">{session?.user?.email?.[0]?.toUpperCase()||'I'}</div><span><b>{session?'Instructor signed in':'Instructor access'}</b><small>{session?.user?.email||'Sign in to manage exams'}</small></span></button></div></aside>
    <main className="main"><header className="topbar"><div className="crumb">Workspace <span>/</span> <b>{page==='home'?'Overview':page.charAt(0).toUpperCase()+page.slice(1)}</b></div><div className="top-actions"><span className={`online-dot ${db?'':'offline'}`}/><span className="cloud-label">{db?'Cloud assessment enabled':'Preview · cloud not configured'}</span><button className="top-avatar" onClick={()=>nav('instructor')}>{session?.user?.email?.[0]?.toUpperCase()||'I'}</button></div></header>
    <div className="content">
      {page==='home'&&<><div className="welcome-row"><div className="welcome-copy"><div className="eyebrow">C++ DATA STRUCTURES MASTERY</div><h1>Think clearly. <em>Code confidently.</em></h1><p>Build your understanding through practical questions, then demonstrate what you know in a timed examination.</p></div><div className="welcome-art"><TreeArt/></div></div>
        <div className="stats-grid"><Stat icon={<BookOpen/>} label="Question bank" value="100" detail="Practical C++ MCQs"/><Stat icon={<ShieldCheck/>} label="Exam papers" value="05" detail="Timed assessments"/><Stat icon={<LockKeyhole/>} label="Answer security" value="Server" detail="Keys hidden from candidates"/><Stat icon={<ChartNoAxesCombined/>} label="Cloud results" value="Live" detail="Instructor-only access"/></div>
        <div className="section-heading"><div><h2>Choose your next step</h2><p>Review the subject areas or enter an examination using the code provided by your instructor.</p></div></div><div className="mode-grid"><div className="mode-card learning"><div className="mode-icon"><BrainCircuit/></div><div className="pill">STUDY GUIDE</div><h3>Review the core topics</h3><p>Explore the data-structure areas covered by the five papers. Official answer keys are kept out of the public website.</p><button className="btn-primary" onClick={()=>nav('practice')}>Explore topics <ArrowRight size={16}/></button></div><div className="mode-card exam"><div className="mode-icon"><Timer/></div><div className="pill">OFFICIAL ASSESSMENT</div><h3>Take an examination</h3><p>Enter your details and exam code. Your timer, submission and grading are handled by the secure cloud service.</p><button className="btn-dark" onClick={()=>nav('exams')}>Enter examination <ArrowRight size={16}/></button></div></div>
        <div className="notice"><ShieldCheck size={18}/><span><b>Examination integrity:</b> correct answers and explanations are not sent to the candidate's browser during an official exam. Your instructor can review submitted results.</span></div>
      </>}
      {page==='exams'&&<><PageTitle eyebrow="ASSESSMENT CENTRE" title="Examination papers" subtitle="Choose the paper assigned by your instructor. You will need its access code to begin."/><div className="exam-grid">{EXAMS.map((ex,i)=>{const Art=PAPER_ART[i];return <div className="exam-card" key={ex.id}><div className="exam-cover"><Art/></div><div className="exam-top"><span className="exam-index">0{i+1}</span><span className="difficulty-tag">TIMED PAPER</span></div><h3>{ex.name}</h3><p>{ex.count} questions · {ex.duration} minutes · Pass mark {ex.passMark}%</p><button className="btn-dark" onClick={()=>{setSelectedExam(ex);nav('exam-entry')}}>Enter access code <ArrowRight size={15}/></button></div>})}</div></>}
      {page==='exam-entry'&&<><PageTitle eyebrow="CANDIDATE CHECK-IN" title="Enter examination" subtitle={selectedExam.name}/><form className="settings-card exam-entry" onSubmit={beginExam}><div className="exam-meta-strip"><span><BookOpen size={15}/>{selectedExam.count} questions</span><span><Timer size={15}/>{selectedExam.duration} minutes</span><span><Trophy size={15}/>{selectedExam.passMark}% to pass</span></div><div className="field"><label>Full name *</label><input autoComplete="name" value={student.name} onChange={e=>setStudent(s=>({...s,name:e.target.value}))} placeholder="Enter your name" required/></div><div className="field"><label>Student ID / index number (optional)</label><input value={student.code} onChange={e=>setStudent(s=>({...s,code:e.target.value}))} placeholder="Your student ID"/></div><div className="field"><label>Examination access code *</label><input value={student.accessCode} onChange={e=>setStudent(s=>({...s,accessCode:e.target.value}))} placeholder="Provided by your instructor" required autoCapitalize="characters"/></div><div className="notice"><LockKeyhole size={17}/><span>Do not refresh or close the examination tab after starting. Your submission is recorded on the examination server.</span></div><button className="btn-primary full" disabled={busy}>{busy?'Verifying access...':'Verify code & start examination'} <ArrowRight size={16}/></button></form></>}
      {page==='practice'&&<><PageTitle eyebrow="STUDY GUIDE" title="Core data-structure topics" subtitle="Use these topics to prepare before you enter a timed examination. The official question bank and answer key are not shipped to the public browser."/><div className="topic-grid">{topics.map((t,i)=><div className="topic-card" key={t}><span className="topic-number">{String(i+1).padStart(2,'0')}</span><b>{t}</b><small>C++ data structures</small></div>)}</div></>}
      {page==='bank'&&<><PageTitle eyebrow="QUESTION BANK" title="100 practical questions" subtitle="The curated C++ question bank is used to build the five assessment papers."/><div className="topic-grid">{topics.map((t,i)=><div className="topic-card" key={t}><span className="topic-number">{String(i+1).padStart(2,'0')}</span><b>{t}</b><small>Covered in assessment</small></div>)}</div><div className="notice"><LockKeyhole size={17}/><span>The private question bank is imported directly into Supabase. It is not included in the candidate-facing JavaScript bundle.</span></div></>}
      {page==='quiz'&&current&&!result&&<><div className="quiz-header"><button className="back-btn" onClick={()=>{if(confirm('Leave this assessment? Your official attempt will remain incomplete.')){setAttempt(null);setPage('home');}}}><ArrowLeft size={16}/> Exit session</button><div className="quiz-label">OFFICIAL EXAMINATION</div><div className={`timer-chip ${remaining<300?'urgent':''}`}><Timer size={16}/>{formatTime(remaining)}</div></div><div className="quiz-title"><div><div className="eyebrow">{attempt?.exam?.name}</div><h1>{current.topic}</h1></div><div className="question-count">QUESTION <b>{index+1}</b> / {questions.length}</div></div><div className="progress-track"><span style={{width:`${(index+1)/questions.length*100}%`}}/></div><div className="quiz-card"><div className="q-meta"><span>{current.topic}</span><i className={`level ${current.difficulty.toLowerCase()}`}>{current.difficulty}</i></div><h2>{current.prompt}</h2>{current.code&&<pre className="code-block"><code>{current.code}</code></pre>}<div className="options">{current.options.map((o,i)=><button key={i} className={`option ${answers[current.id]===i?'selected':''}`} onClick={()=>setAnswers(a=>({...a,[current.id]:i}))}><span className="option-letter">{String.fromCharCode(65+i)}</span><span>{o}</span>{answers[current.id]===i&&<CheckCircle2 size={18}/>}</button>)}</div></div><div className="quiz-footer"><span>{answered} of {questions.length} answered</span><div><button className="outline-btn" disabled={index===0} onClick={()=>setIndex(i=>i-1)}>Previous</button>{index<questions.length-1?<button className="btn-primary" onClick={()=>setIndex(i=>i+1)}>Next question <ArrowRight size={15}/></button>:<button className="btn-primary" disabled={busy} onClick={()=>submitExam(false)}>{busy?'Submitting...':'Submit answers'} <CheckCircle2 size={15}/></button>}</div></div></>}
      {page==='result'&&result&&<div className="result-card"><div className="result-icon"><Trophy size={36}/></div><div className="eyebrow">EXAMINATION SUBMITTED</div><h1>{result.score} <span>/ {result.total}</span></h1><p className="result-percent">{result.percent}% · {result.passed?'PASS':'NOT YET PASSED'}</p><p>{result.passed?'Well done. Your result has been securely recorded.':'Your result has been recorded. Review the topics with your instructor and keep practising.'}</p><div className="result-actions"><button className="btn-primary" onClick={()=>{setAttempt(null);setResult(null);setPage('home')}}>Return to overview</button></div><div className="review-list">{(result.review||[]).map((r,i)=>{const q=questions.find(x=>x.id===r.question_id);return <div className="review-row" key={r.question_id}><span className={r.is_correct?'review-correct':'review-wrong'}>{r.is_correct?'✓':'×'}</span><div><b>Q{i+1}. {q?.prompt||`Question ${i+1}`}</b><small>Your answer: {r.selected===null?'Not answered':r.options?.[r.selected]} · Correct: {r.options?.[r.correct_answer]}</small><p>{r.explanation}</p></div></div>})}</div></div>}
      {page==='instructor'&&<><PageTitle eyebrow="RESTRICTED AREA" title="Instructor sign-in" subtitle="Only approved instructor accounts can access candidate submissions and performance data."/><form className="settings-card" onSubmit={signIn}><div className="field"><label>Email address</label><input type="email" autoComplete="username" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="instructor@example.com" required/></div><div className="field"><label>Password</label><input type="password" autoComplete="current-password" value={authPass} onChange={e=>setAuthPass(e.target.value)} placeholder="Your password" required/></div><button className="btn-primary full" disabled={busy}>{busy?'Signing in...':'Sign in securely'} <LockKeyhole size={15}/></button><div className="notice"><ShieldCheck size={17}/><span>Instructor access is checked against the protected instructor registry on the server. Creating an ordinary Supabase account does not automatically grant instructor privileges.</span></div></form></>}
      {(page==='dashboard'||page==='students')&&<>{!session?<><PageTitle eyebrow="ACCESS RESTRICTED" title="Instructor sign-in required" subtitle="Sign in with an approved instructor account to view results."/><button className="btn-primary" onClick={()=>nav('instructor')}>Go to sign in</button></>:<><PageTitle eyebrow="INSTRUCTOR WORKSPACE" title={page==='dashboard'?'Examination analytics':'Candidate submissions'} subtitle="Official examination attempts stored in the cloud."/><div className="stats-grid"><Stat icon={<Users/>} label="Candidates" value={new Set(attempts.map(a=>a.studentCode||a.student)).size} detail="Unique student identifiers"/><Stat icon={<ClipboardCheck/>} label="Submissions" value={attempts.filter(a=>a.status==='submitted').length} detail="Completed attempts"/><Stat icon={<Trophy/>} label="Best result" value={attempts.length?`${Math.max(...attempts.map(a=>a.percent||0))}%`:'—'} detail="Highest percentage"/><Stat icon={<ChartNoAxesCombined/>} label="Average score" value={attempts.length?`${avg}%`:'—'} detail="Across recorded results"/></div><div className="section-heading"><div><h2>Recent submissions</h2><p>Candidate name, paper, score and submission time.</p></div><div className="button-row"><button className="outline-btn" onClick={loadResults}><ArrowRight size={14}/> Refresh</button><button className="outline-btn" onClick={exportResults}><Download size={15}/> Export results</button><button className="text-btn" onClick={signOut}><LogOut size={15}/> Sign out</button></div></div>{loadingResults?<div className="empty">Loading secure results…</div>:<ResultsTable attempts={attempts}/>}</>}</>}
    </div></main>{toast&&<div className="toast">{toast}</div>}
  </div>;
}
function Stat({icon,label,value,detail}){return <div className="stat-card"><div className="stat-icon">{icon}</div><div><small>{label}</small><strong>{value}</strong><span>{detail}</span></div></div>}
function PageTitle({eyebrow,title,subtitle}){return <div className="page-title"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>}
function ResultsTable({attempts}){return <div className="table-wrap"><table><thead><tr><th>CANDIDATE</th><th>STUDENT ID</th><th>ASSESSMENT</th><th>SCORE</th><th>STATUS</th><th>SUBMITTED</th></tr></thead><tbody>{attempts.map(a=><tr key={a.id}><td><b>{a.student}</b></td><td>{a.studentCode||'—'}</td><td>{a.exam}</td><td>{a.score===null||a.score===undefined?'—':`${a.score}/${a.total}`}</td><td><span className={`result-chip ${a.passed?'pass':'fail'}`}>{a.status==='submitted'?(a.passed?'PASS':'NOT PASSED'):a.status?.toUpperCase()}</span></td><td>{a.submittedAt?new Date(a.submittedAt).toLocaleString():'In progress'}</td></tr>)}</tbody></table>{!attempts.length&&<div className="empty"><BookOpen size={24}/><p>No examination submissions have been recorded yet.</p></div>}</div>}
