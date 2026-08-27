'use client';

import { useMemo, useState } from 'react';

type Screen = 'welcome' | 'round1' | 'round2' | 'round3' | 'round4' | 'result';

const transformerCorrect = [
  'Chia yêu cầu đầu vào thành các từ (token)',
  'Mã hóa dữ liệu đầu vào (embedding)',
  'Tự chú ý (self-attention)',
  'Xử lí yêu cầu',
  'Giải mã dữ liệu (decoding)',
  'Tạo kết quả dạng ngôn ngữ tự nhiên',
];

const initialOrder = [transformerCorrect[2], transformerCorrect[0], transformerCorrect[4], transformerCorrect[1], transformerCorrect[5], transformerCorrect[3]];
const relationQuestions = [
  { text: 'Kĩ thuật chung giúp máy tự học từ dữ liệu', answer: 'ML' },
  { text: 'Lĩnh vực giúp máy phân tích, hiểu và tạo ngôn ngữ con người', answer: 'NLP' },
  { text: 'Mô hình ngôn ngữ lớn, ứng dụng học sâu và Transformer', answer: 'LLM' },
];
const trustCases = [
  { text: 'AI gợi ý ba tiêu đề cho poster bảo vệ môi trường.', answer: 'green', reason: 'Có thể dùng làm gợi ý sáng tạo, nhưng em vẫn là người quyết định.' },
  { text: 'AI khẳng định một thông tin y tế nhưng không cung cấp nguồn.', answer: 'red', reason: 'Thông tin quan trọng không có nguồn thì không nên tin hoặc sử dụng ngay.' },
  { text: 'AI tóm tắt một văn bản mà chính em đã cung cấp.', answer: 'yellow', reason: 'Có thể hữu ích nhưng vẫn cần đối chiếu với văn bản gốc.' },
  { text: 'AI kết luận nguyên nhân chỉ vì hai sự kiện thường xuất hiện cùng nhau.', answer: 'red', reason: 'Tương quan không chứng minh quan hệ nguyên nhân – kết quả.' },
];
const roundMeta = [
  { key: 'round1', short: '01', label: 'Xếp Transformer', icon: '↕' },
  { key: 'round2', short: '02', label: 'Ghép khái niệm', icon: '◎' },
  { key: 'round3', short: '03', label: 'AI có đáng tin?', icon: '◉' },
  { key: 'round4', short: '04', label: 'Xây prompt tốt', icon: '✦' },
];

function nextScreen(screen: Screen): Screen {
  const flow: Screen[] = ['welcome', 'round1', 'round2', 'round3', 'round4', 'result'];
  return flow[Math.min(flow.indexOf(screen) + 1, flow.length - 1)];
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [name, setName] = useState('');
  const [scores, setScores] = useState([0, 0, 0, 0]);
  const [order, setOrder] = useState(initialOrder);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [relationAnswers, setRelationAnswers] = useState(['', '', '']);
  const [trustAnswers, setTrustAnswers] = useState(['', '', '', '']);
  const [topic, setTopic] = useState('Giải thích cơ chế self-attention');
  const [audience, setAudience] = useState('học sinh lớp 11');
  const [format, setFormat] = useState('5 gạch đầu dòng');
  const [constraint, setConstraint] = useState('dễ hiểu, có ví dụ và không quá 120 từ');
  const [checked, setChecked] = useState(false);
  const [feedback, setFeedback] = useState('');
  const currentRound = Math.max(0, roundMeta.findIndex((r) => r.key === screen));
  const totalScore = scores.reduce((a, b) => a + b, 0);
  const progress = screen === 'welcome' ? 0 : screen === 'result' ? 100 : (currentRound / 4) * 100;
  const prompt = useMemo(() => `Hãy ${topic.toLowerCase()} cho ${audience}. Trình bày dưới dạng ${format}; yêu cầu ${constraint}.`, [topic, audience, format, constraint]);

  function award(round: number, points: number) { setScores((old) => old.map((value, index) => index === round ? points : value)); }
  function moveItem(from: number, to: number) {
    if (to < 0 || to >= order.length) return;
    setOrder((old) => { const copy = [...old]; const [item] = copy.splice(from, 1); copy.splice(to, 0, item); return copy; });
    setChecked(false); setFeedback('');
  }
  function checkRound1() {
    const correct = order.filter((item, index) => item === transformerCorrect[index]).length;
    award(0, Math.round((correct / 6) * 25)); setChecked(true);
    setFeedback(correct === 6 ? 'Xuất sắc! Quy trình đã hoàn toàn chính xác.' : `Em đặt đúng ${correct}/6 bước. Hãy nhìn lại luồng dữ liệu từ đầu vào đến câu trả lời.`);
  }
  function checkRound2() {
    const correct = relationAnswers.filter((answer, index) => answer === relationQuestions[index].answer).length;
    award(1, Math.round((correct / 3) * 25)); setChecked(true);
    setFeedback(correct === 3 ? 'Chính xác! ML chứa NLP, và LLM là một ứng dụng nâng cao của NLP.' : `Em đúng ${correct}/3 khái niệm. Gợi ý: ML ⊃ NLP ⊃ LLM.`);
  }
  function checkRound3() {
    const correct = trustAnswers.filter((answer, index) => answer === trustCases[index].answer).length;
    award(2, Math.round((correct / 4) * 25)); setChecked(true);
    setFeedback(correct === 4 ? 'Tuyệt vời! Em đã biết khi nào nên dùng, kiểm tra hoặc từ chối câu trả lời AI.' : `Em đúng ${correct}/4 tình huống. Hãy ưu tiên bằng chứng, nguồn và mức độ rủi ro.`);
  }
  function checkRound4() {
    const complete = [topic, audience, format, constraint].filter((value) => value.trim().length >= 6).length;
    award(3, Math.round((complete / 4) * 25)); setChecked(true);
    setFeedback(complete === 4 ? 'Prompt rõ mục tiêu, đối tượng, định dạng và giới hạn. AI sẽ dễ trả lời đúng mong muốn hơn.' : `Prompt mới có ${complete}/4 thành phần rõ ràng. Hãy bổ sung các ô còn thiếu.`);
  }
  function continueGame() { setChecked(false); setFeedback(''); setScreen(nextScreen(screen)); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function resetGame() { setScreen('welcome'); setScores([0, 0, 0, 0]); setOrder(initialOrder); setRelationAnswers(['', '', '']); setTrustAnswers(['', '', '', '']); setChecked(false); setFeedback(''); }

  return (
    <main className="game-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <button className="brand" onClick={resetGame} aria-label="Về màn hình bắt đầu"><span className="brand-mark">AI</span><span><strong>LLM QUEST</strong><small>Bài 3 · Mô hình ngôn ngữ lớn</small></span></button>
        <div className="score-pill"><span>Điểm</span><strong>{totalScore}</strong><span>/ 100</span></div>
      </header>

      {screen !== 'welcome' && screen !== 'result' && <nav className="round-nav" aria-label="Tiến trình trò chơi">
        <div className="progress-line"><span style={{ width: `${progress}%` }} /></div>
        {roundMeta.map((round, index) => <div className={`round-dot ${index === currentRound ? 'active' : ''} ${index < currentRound ? 'done' : ''}`} key={round.key}><span>{index < currentRound ? '✓' : round.short}</span><small>{round.label}</small></div>)}
      </nav>}

      {screen === 'welcome' && <section className="hero panel">
        <div className="hero-copy"><span className="eyebrow">TRÒ CHƠI TƯƠNG TÁC · 4 VÒNG</span><h1>Giải mã<br /><em>LLM</em></h1><p>Khám phá Transformer, mối quan hệ ML–NLP–LLM, giới hạn của AI và nghệ thuật viết prompt — ngay trên laptop.</p>
          <label className="name-field"><span>Tên người chơi</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nhập tên của em (không bắt buộc)" maxLength={28} /></label>
          <button className="primary" onClick={() => setScreen('round1')}>Bắt đầu thử thách <span>→</span></button>
        </div>
        <div className="hero-visual" aria-hidden="true"><div className="orbit orbit-a"><span>ML</span></div><div className="orbit orbit-b"><span>NLP</span></div><div className="robot"><div className="antenna" /><div className="face"><i /><i /></div><div className="body">LLM</div></div><div className="floating-chip chip-a">Transformer</div><div className="floating-chip chip-b">Prompt</div><div className="floating-chip chip-c">Kiểm chứng</div></div>
        <div className="round-preview">{roundMeta.map((round) => <div key={round.key}><b>{round.icon}</b><span>{round.short}</span><small>{round.label}</small></div>)}</div>
      </section>}

      {screen === 'round1' && <GamePanel number="01" tag="TRANSFORMER" title="Xếp đúng đường đi của một yêu cầu" description="Kéo các bước hoặc dùng nút ↑ ↓ để sắp xếp từ đầu vào đến câu trả lời.">
        <div className="sort-list">{order.map((item, index) => <div className={`sort-item ${checked && item === transformerCorrect[index] ? 'correct' : ''}`} key={item} draggable onDragStart={() => setDragIndex(index)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (dragIndex !== null) moveItem(dragIndex, index); setDragIndex(null); }}><span className="step-number">{index + 1}</span><span className="grip">⠿</span><strong>{item}</strong><div className="move-buttons"><button onClick={() => moveItem(index, index - 1)} aria-label="Đưa lên">↑</button><button onClick={() => moveItem(index, index + 1)} aria-label="Đưa xuống">↓</button></div></div>)}</div>
        <RoundActions checked={checked} feedback={feedback} onCheck={checkRound1} onContinue={continueGame} />
      </GamePanel>}

      {screen === 'round2' && <GamePanel number="02" tag="ML · NLP · LLM" title="Ai thuộc về ai?" description="Chọn khái niệm phù hợp nhất với từng mô tả.">
        <div className="relation-map" aria-label="ML chứa NLP, NLP chứa LLM"><div className="ring ml">HỌC MÁY<div className="ring nlp">NLP<div className="ring llm">LLM</div></div></div></div>
        <div className="question-grid">{relationQuestions.map((question, index) => <article className="question-card" key={question.text}><span className="question-index">0{index + 1}</span><p>{question.text}</p><div className="segmented">{['ML', 'NLP', 'LLM'].map((answer) => <button className={relationAnswers[index] === answer ? 'selected' : ''} onClick={() => { const next = [...relationAnswers]; next[index] = answer; setRelationAnswers(next); setChecked(false); }} key={answer}>{answer}</button>)}</div></article>)}</div>
        <RoundActions checked={checked} feedback={feedback} onCheck={checkRound2} onContinue={continueGame} disabled={relationAnswers.some((a) => !a)} />
      </GamePanel>}

      {screen === 'round3' && <GamePanel number="03" tag="TƯ DUY PHẢN BIỆN" title="AI có đáng tin?" description="Đánh giá từng tình huống bằng tín hiệu phù hợp.">
        <div className="legend"><span className="green">Xanh · dùng làm gợi ý</span><span className="yellow">Vàng · cần kiểm tra</span><span className="red">Đỏ · không tin ngay</span></div>
        <div className="trust-list">{trustCases.map((item, index) => <article className="trust-card" key={item.text}><span className="case-number">0{index + 1}</span><div><p>{item.text}</p>{checked && <small>{item.reason}</small>}</div><div className="lights" aria-label={`Lựa chọn cho tình huống ${index + 1}`}>{(['green', 'yellow', 'red'] as const).map((color) => <button aria-label={color} className={`${color} ${trustAnswers[index] === color ? 'selected' : ''}`} onClick={() => { const next = [...trustAnswers]; next[index] = color; setTrustAnswers(next); setChecked(false); }} key={color} />)}</div></article>)}</div>
        <RoundActions checked={checked} feedback={feedback} onCheck={checkRound3} onContinue={continueGame} disabled={trustAnswers.some((a) => !a)} />
      </GamePanel>}

      {screen === 'round4' && <GamePanel number="04" tag="PROMPT LAB" title="Biến yêu cầu mơ hồ thành prompt tốt" description="Điền đủ bốn thành phần để AI hiểu chính xác điều em muốn.">
        <div className="prompt-lab"><div className="prompt-fields"><label><span>1 · Mục tiêu</span><input value={topic} onChange={(e) => { setTopic(e.target.value); setChecked(false); }} /></label><label><span>2 · Đối tượng</span><input value={audience} onChange={(e) => { setAudience(e.target.value); setChecked(false); }} /></label><label><span>3 · Định dạng</span><input value={format} onChange={(e) => { setFormat(e.target.value); setChecked(false); }} /></label><label><span>4 · Tiêu chí / giới hạn</span><input value={constraint} onChange={(e) => { setConstraint(e.target.value); setChecked(false); }} /></label></div><div className="prompt-preview"><span>PROMPT HOÀN CHỈNH</span><p>“{prompt}”</p><button onClick={() => navigator.clipboard?.writeText(prompt)}>Sao chép prompt</button></div></div>
        <RoundActions checked={checked} feedback={feedback} onCheck={checkRound4} onContinue={continueGame} disabled={[topic, audience, format, constraint].some((a) => a.trim().length < 2)} final />
      </GamePanel>}

      {screen === 'result' && <section className="result panel"><span className="eyebrow">NHIỆM VỤ HOÀN THÀNH</span><div className="trophy">★</div><h1>{name ? `Chúc mừng, ${name}!` : 'Chúc mừng!'}</h1><p>Em đã hoàn thành hành trình giải mã mô hình ngôn ngữ lớn.</p><div className="final-score"><strong>{totalScore}</strong><span>/ 100 điểm</span></div><div className="score-breakdown">{roundMeta.map((round, index) => <div key={round.key}><span>{round.short}</span><p>{round.label}</p><strong>{scores[index]}/25</strong></div>)}</div><div className="takeaway"><b>Thông điệp mang về</b><p>LLM là công cụ hỗ trợ mạnh mẽ — nhưng con người vẫn phải đặt câu hỏi rõ ràng, kiểm chứng thông tin và chịu trách nhiệm với sản phẩm của mình.</p></div><button className="primary" onClick={resetGame}>Chơi lại từ đầu <span>↻</span></button></section>}
      <footer>Thiết kế cho Bài 3 · Tin học 11 <span>•</span> Không thu thập dữ liệu người chơi</footer>
    </main>
  );
}

function GamePanel({ number, tag, title, description, children }: { number: string; tag: string; title: string; description: string; children: React.ReactNode }) {
  return <section className="game-panel panel"><header className="game-heading"><span className="round-number">{number}</span><div><span className="eyebrow">VÒNG {number} · {tag}</span><h1>{title}</h1><p>{description}</p></div></header>{children}</section>;
}

function RoundActions({ checked, feedback, onCheck, onContinue, disabled = false, final = false }: { checked: boolean; feedback: string; onCheck: () => void; onContinue: () => void; disabled?: boolean; final?: boolean }) {
  return <div className="round-actions">{checked && <div className="feedback" role="status"><span>✓</span><p>{feedback}</p></div>}<button className="primary" disabled={disabled} onClick={checked ? onContinue : onCheck}>{checked ? (final ? 'Xem kết quả' : 'Sang vòng tiếp theo') : 'Kiểm tra đáp án'} <span>→</span></button></div>;
}
