import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import BANK from './practice-questions.json';

const TOPICS = [...new Set(BANK.map(q => q.topic))];

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Untimed revision: every answer is checked in the browser and explained at once.
export default function Practice() {
  const [round, setRound] = useState(null);

  const start = (questions, title) => setRound({ title, questions: shuffle(questions), index: 0, picked: null, missed: [] });

  if (!round) return <>
    <div className="page-title"><div className="eyebrow">PRACTICE MODE</div><h1>Practise with instant feedback</h1><p>Pick a topic. Each answer is checked straight away and explained. No timer, no access code, and nothing is recorded.</p></div>
    <button className="btn-primary practice-all" onClick={() => start(BANK, 'All topics')}>Practise all {BANK.length} questions <ArrowRight size={15}/></button>
    <div className="topic-grid">{TOPICS.map((t, i) => {
      const set = BANK.filter(q => q.topic === t);
      return <button className="topic-card" key={t} onClick={() => start(set, t)}><span className="topic-number">{String(i + 1).padStart(2, '0')}</span><b>{t}</b><small>{set.length} {set.length === 1 ? 'question' : 'questions'}</small></button>;
    })}</div>
  </>;

  const { title, questions, index, picked, missed } = round;
  const q = questions[index];

  if (!q) return <div className="result-card">
    <div className="result-icon"><CheckCircle2 size={34}/></div>
    <div className="eyebrow">{title} · ROUND COMPLETE</div>
    <h1>{questions.length - missed.length} <span>/ {questions.length}</span></h1>
    <p>{missed.length ? 'Go over the ones you missed while the explanations are fresh.' : 'Every answer correct.'}</p>
    <div className="result-actions">
      {missed.length > 0 && <button className="btn-primary" onClick={() => start(missed, title)}>Retry missed ({missed.length})</button>}
      <button className="outline-btn" onClick={() => setRound(null)}>Choose another topic</button>
    </div>
  </div>;

  const answered = picked !== null;
  const right = picked === q.answer;
  const choose = (i) => setRound(r => r.picked !== null ? r : { ...r, picked: i, missed: i === q.answer ? r.missed : [...r.missed, q] });

  return <>
    <div className="quiz-header"><button className="back-btn" onClick={() => setRound(null)}><ArrowLeft size={16}/> Topics</button><div className="quiz-label">PRACTICE MODE</div><div className="timer-chip">{index + 1} / {questions.length}</div></div>
    <div className="quiz-title"><div><div className="eyebrow">{title}</div><h1>{q.topic}</h1></div></div>
    <div className="progress-track"><span style={{ width: `${(index + (answered ? 1 : 0)) / questions.length * 100}%` }}/></div>
    <div className="quiz-card">
      <div className="q-meta"><span>{q.topic}</span><i className={`level ${q.difficulty.toLowerCase()}`}>{q.difficulty}</i></div>
      <h2>{q.prompt}</h2>
      {q.code && <pre className="code-block"><code>{q.code}</code></pre>}
      <div className="options">{q.options.map((o, i) => {
        const state = !answered ? '' : i === q.answer ? 'correct' : i === picked ? 'incorrect' : '';
        return <button key={i} className={`option ${state}`} disabled={answered} onClick={() => choose(i)}>
          <span className="option-letter">{String.fromCharCode(65 + i)}</span><span>{o}</span>
          {state === 'correct' && <CheckCircle2 size={18}/>}{state === 'incorrect' && <XCircle size={18}/>}
        </button>;
      })}</div>
      <div role="status">{answered && <div className={`feedback ${right ? 'good' : 'bad'}`}><b>{right ? 'Correct.' : `Not quite. The answer is ${String.fromCharCode(65 + q.answer)}.`}</b><p>{q.explanation}</p></div>}</div>
    </div>
    <div className="quiz-footer"><span>{index + (answered ? 1 : 0) - missed.length} correct so far</span><div><button className="btn-primary" disabled={!answered} onClick={() => setRound(r => ({ ...r, index: r.index + 1, picked: null }))}>{index < questions.length - 1 ? 'Next question' : 'See score'} <ArrowRight size={15}/></button></div></div>
  </>;
}
