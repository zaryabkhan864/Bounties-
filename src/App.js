import { useEffect, useMemo, useState } from 'react';

const COLUMNS = [
  { id: 'open', title: 'Open bounties', color: '#c4c4cf' },
  { id: 'progress', title: 'Assigned / in progress', color: '#7b8cff' },
  { id: 'review', title: 'Under review', color: '#d46bf0' },
  { id: 'done', title: 'Closed / rewarded', color: '#22d3a6' },
];

const SEED = [
  { id: 'b1', col: 'open', title: 'Write a blog post for DAOHelper', text: 'A 1,000-word intro to how DAOs can use bounty boards to share work.', reward: 50, days: 5, tag: 'Content' },
  { id: 'b2', col: 'open', title: 'Design a Discord welcome banner', text: 'Banner for the #welcome channel in our brand colours, 960 × 540.', reward: 30, days: 3, tag: 'Design' },
  { id: 'b3', col: 'open', title: 'Translate the docs into Turkish', text: 'Translate the getting-started guide (about 8 pages).', reward: 80, days: 7, tag: 'Docs' },
  { id: 'b4', col: 'progress', title: 'Fix wallet connect on mobile', text: 'The connect button does nothing in Safari on iOS 17.', reward: 120, days: 2, tag: 'Dev' },
  { id: 'b5', col: 'progress', title: 'Record a 2-minute product demo', text: 'Screen recording with voice-over for the landing page.', reward: 60, days: 4, tag: 'Video' },
  { id: 'b6', col: 'review', title: 'Weekly community AMA notes', text: 'Summarise the AMA and post the notes in the forum.', reward: 20, days: 1, tag: 'Content' },
  { id: 'b7', col: 'review', title: 'Add dark mode to the dashboard', text: 'Follow the system setting and remember the choice.', reward: 150, days: 2, tag: 'Dev' },
  { id: 'b8', col: 'done', title: 'Set up the Snapshot space', text: 'Voting space with the token strategy configured.', reward: 40, days: 0, tag: 'Ops' },
];

const STORAGE_KEY = 'bounties-board-v2';

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch (e) { /* storage unavailable */ }
  return SEED;
}

function Card({ card, color, colIndex, dragging, lifted, onDragStart, onDragEnd, onMove }) {
  return (
    <article
      className={`card ${dragging ? 'is-dragging' : ''} ${lifted ? 'is-lifted' : ''}`}
      style={{ '--col': color }}
      draggable
      onDragStart={(e) => onDragStart(e, card.id)}
      onDragEnd={onDragEnd}
    >
      <div className="card__top">
        <span className="tag">{card.tag}</span>
        <span className="grip" aria-hidden="true">⋮⋮</span>
      </div>
      <h3>{card.title}</h3>
      <p>{card.text}</p>
      <footer className="card__foot">
        <span className="reward">${card.reward}</span>
        <span className="time">{card.col === 'done' ? 'Paid' : `${card.days} day${card.days === 1 ? '' : 's'} left`}</span>
        <span className="moves">
          <button type="button" aria-label={`Move "${card.title}" left`} disabled={colIndex === 0} onClick={() => onMove(card.id, -1)}>‹</button>
          <button type="button" aria-label={`Move "${card.title}" right`} disabled={colIndex === COLUMNS.length - 1} onClick={() => onMove(card.id, 1)}>›</button>
        </span>
      </footer>
    </article>
  );
}

export default function App() {
  const [cards, setCards] = useState(load);
  const [dragId, setDragId] = useState(null);
  const [over, setOver] = useState(null); // { col, index }
  const [draft, setDraft] = useState('');

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cards)); } catch (e) { /* ignore */ }
  }, [cards]);

  const byCol = useMemo(() => {
    const map = Object.fromEntries(COLUMNS.map((c) => [c.id, []]));
    cards.forEach((c) => map[c.col] && map[c.col].push(c));
    return map;
  }, [cards]);

  const total = (col) => byCol[col].reduce((s, c) => s + c.reward, 0);

  const moveCard = (id, col, index) => {
    setCards((prev) => {
      const card = prev.find((c) => c.id === id);
      if (!card) return prev;
      const rest = prev.filter((c) => c.id !== id);
      const moved = { ...card, col };
      const inCol = rest.filter((c) => c.col === col);
      const anchor = inCol[index];
      if (!anchor) {
        const lastIdx = rest.map((c) => c.col).lastIndexOf(col);
        rest.splice(lastIdx === -1 ? rest.length : lastIdx + 1, 0, moved);
      } else {
        rest.splice(rest.indexOf(anchor), 0, moved);
      }
      return rest;
    });
  };

  const onDragStart = (e, id) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
    // Defer so the browser takes its drag image from the card before it fades.
    requestAnimationFrame(() => setDragId(id));
  };
  const onDragEnd = () => { setDragId(null); setOver(null); };

  const onColumnDragOver = (e, col) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const list = e.currentTarget.querySelector('.list');
    const items = [...list.querySelectorAll('.card:not(.is-dragging)')];
    let index = items.length;
    for (let i = 0; i < items.length; i += 1) {
      const r = items[i].getBoundingClientRect();
      if (e.clientY < r.top + r.height / 2) { index = i; break; }
    }
    if (!over || over.col !== col || over.index !== index) setOver({ col, index });
  };

  const onDrop = (e, col) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || dragId;
    if (id) moveCard(id, col, over && over.col === col ? over.index : byCol[col].length);
    onDragEnd();
  };

  const nudge = (id, dir) => {
    const card = cards.find((c) => c.id === id);
    const i = COLUMNS.findIndex((c) => c.id === card.col) + dir;
    if (i < 0 || i >= COLUMNS.length) return;
    moveCard(id, COLUMNS[i].id, byCol[COLUMNS[i].id].length);
  };

  const addBounty = (e) => {
    e.preventDefault();
    const title = draft.trim();
    if (!title) return;
    setCards((prev) => [{ id: `b${Date.now()}`, col: 'open', title, text: 'New bounty. Add the details when it is assigned.', reward: 25, days: 7, tag: 'New' }, ...prev]);
    setDraft('');
  };

  return (
    <div className="page">
      <header className="top">
        <div>
          <p className="eyebrow">DAOHelper</p>
          <h1>Bounties</h1>
        </div>
        <div className="top__right">
          <p className="hint">Drag cards between columns, or use ‹ › on a card.</p>
          <button type="button" className="ghost" onClick={() => setCards(SEED)}>Reset board</button>
        </div>
      </header>

      <main className="board">
        {COLUMNS.map((col, ci) => {
          const list = byCol[col.id];
          const showSlot = Boolean(dragId && over && over.col === col.id);
          const others = list.filter((c) => c.id !== dragId);
          let k = 0;
          return (
            <section
              key={col.id}
              className={`column ${showSlot ? 'is-over' : ''}`}
              style={{ '--col': col.color }}
              onDragOver={(e) => onColumnDragOver(e, col.id)}
              onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null); }}
              onDrop={(e) => onDrop(e, col.id)}
              aria-label={col.title}
            >
              <header className="column__head">
                <h2>{col.title}</h2>
                <span className="count">{byCol[col.id].length}</span>
              </header>
              <p className="column__sum">${total(col.id)} in rewards</p>

              {col.id === 'open' && (
                <form className="add" onSubmit={addBounty}>
                  <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a bounty…" aria-label="New bounty title" />
                  <button type="submit" aria-label="Add bounty">+</button>
                </form>
              )}

              <div className="list">
                {list.map((card) => {
                  const isDragged = card.id === dragId;
                  const slotHere = showSlot && !isDragged && over.index === k;
                  if (!isDragged) k += 1;
                  return (
                    <div key={card.id} className="slot-wrap">
                      {slotHere && <div className="slot" />}
                      <Card
                        card={card}
                        color={col.color}
                        colIndex={ci}
                        dragging={isDragged}
                        lifted={isDragged && Boolean(over)}
                        onDragStart={onDragStart}
                        onDragEnd={onDragEnd}
                        onMove={nudge}
                      />
                    </div>
                  );
                })}
                {showSlot && over.index >= others.length && <div className="slot" />}
                {!others.length && !showSlot && <p className="empty">Drop a card here</p>}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
