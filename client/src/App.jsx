import { useState, useEffect, useCallback } from 'react';
import './App.css';

const API = '/api/entries';

function formatDate(d) {
  const date = new Date(d);
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function JournalPage({ entry, isRight, onNext, onPrev, onSave, isSaving }) {
  const [content, setContent] = useState(entry?.content ?? '');
  const [title, setTitle] = useState(entry?.title ?? '');

  useEffect(() => {
    setContent(entry?.content ?? '');
    setTitle(entry?.title ?? '');
  }, [entry?._id, entry?.content, entry?.title]);

  const handleSave = () => {
    const payload = {
      title: title.trim(),
      content: content.trim(),
      date: entry?.date ?? new Date().toISOString(),
    };
    if (entry?._id) {
      onSave({ ...payload, id: entry._id }, 'put');
    } else {
      onSave(payload, 'post');
    }
  };

  const showNext = isRight && (onNext != null);
  const showPrev = !isRight && (onPrev != null);
  const isEmptyLeft = !isRight && !entry;

  return (
    <div className={`journal-page ${isRight ? 'page-right' : 'page-left'}`}>
      <div className="page-paper">
        {isRight && (
          <div className="page-date-row">
            <span className="page-date">{formatDate(entry?.date ?? new Date())}</span>
            <span className="date-line" aria-hidden="true" />
          </div>
        )}
        <div className="page-content">
          {isEmptyLeft ? (
            <p className="empty-page handwritten">No entry on this page. Use Next → to go to the next entry.</p>
          ) : entry?._id ? (
            <>
              {title && <div className="entry-title">{title}</div>}
              <textarea
                className="entry-text handwritten"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your thoughts here..."
                spellCheck="true"
              />
            </>
          ) : (
            <>
              <input
                type="text"
                className="entry-title-input handwritten"
                placeholder="Title (optional)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                className="entry-text handwritten"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your thoughts here..."
                spellCheck="true"
              />
            </>
          )}
        </div>
        {isRight && (
          <div className="page-actions">
            <button type="button" className="btn-save handwritten" onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save'}
            </button>
            {showNext && (
              <button type="button" className="btn-next handwritten" onClick={onNext}>
                Next →
              </button>
            )}
            {showPrev && (
              <button type="button" className="btn-prev handwritten" onClick={onPrev}>
                ← Prev
              </button>
            )}
          </div>
        )}
        {!isRight && showPrev && (
          <div className="page-actions left-actions">
            <button type="button" className="btn-prev handwritten" onClick={onPrev}>
              ← Prev
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [entries, setEntries] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dragStart, setDragStart] = useState(null);

  const fetchEntries = useCallback(async () => {
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setEntries(data);
      if (data.length > 0 && currentIndex >= data.length) {
        setCurrentIndex(Math.max(0, data.length - 1));
      }
    } catch (err) {
      console.error(err);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const saveEntry = async (payload, method) => {
    setSaving(true);
    try {
      const url = method === 'put' ? `${API}/${payload.id}` : API;
      const res = await fetch(url, {
        method: method === 'put' ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Save failed');
      const saved = await res.json();
      await fetchEntries();
      const idx = entries.findIndex((e) => e._id === saved._id || e.id === saved._id);
      if (idx >= 0) setCurrentIndex(idx);
      else setCurrentIndex(0);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const leftEntry = entries[currentIndex] ?? null;
  const rightEntry = entries[currentIndex + 1] ?? null;
  const canGoNext = currentIndex + 1 < entries.length;
  const canGoPrev = currentIndex > 0;

  const goNext = () => {
    if (canGoNext) setCurrentIndex((i) => i + 1);
  };

  const goPrev = () => {
    if (canGoPrev) setCurrentIndex((i) => i - 1);
  };

  const handleDragStart = (e) => {
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    setDragStart(x);
  };

  const handleDragEnd = (e) => {
    if (dragStart == null) return;
    const x = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
    const delta = x - dragStart;
    const threshold = 60;
    if (delta < -threshold) goNext();
    if (delta > threshold) goPrev();
    setDragStart(null);
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    setDragStart(e.clientX);
  };

  const handleMouseUp = (e) => {
    if (e.button !== 0 || dragStart == null) return;
    const delta = e.clientX - dragStart;
    const threshold = 60;
    if (delta < -threshold) goNext();
    if (delta > threshold) goPrev();
    setDragStart(null);
  };

  if (loading) {
    return (
      <div className="app-background">
        <img src="/background.jpg" alt="" className="app-bg-photo" />
        <div className="app-bg-overlay" aria-hidden="true" />
        <div className="ground-path" aria-hidden="true" />
        <div className="journal-loading">Opening your journal...</div>
      </div>
    );
  }

  return (
    <div className="app-background">
      <img src="/background.jpg" alt="" className="app-bg-photo" />
      <div className="app-bg-overlay" aria-hidden="true" />
      <div className="ground-path" aria-hidden="true" />
      <div className="sparkles" aria-hidden="true">
        <span className="sparkle lg" /><span className="sparkle md" /><span className="sparkle sm" />
        <span className="sparkle md" /><span className="sparkle sm" /><span className="sparkle md" />
        <span className="sparkle sm" /><span className="sparkle md" /><span className="sparkle lg" />
        <span className="sparkle sm" /><span className="sparkle md" /><span className="sparkle sm" />
        <span className="sparkle md" /><span className="sparkle sm" /><span className="sparkle md" />
        <span className="sparkle sm" />
      </div>
      <div
        className="journal-book"
        onTouchStart={handleDragStart}
        onTouchEnd={handleDragEnd}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => setDragStart(null)}
      >
        <div className="journal-binding" />
        <div className="journal-spread">
          <JournalPage
            entry={leftEntry}
            isRight={false}
            onPrev={canGoPrev ? goPrev : undefined}
            onSave={saveEntry}
            isSaving={saving}
          />
          <JournalPage
            entry={rightEntry ?? { date: new Date(), content: '', title: '' }}
            isRight
            onNext={canGoNext ? goNext : undefined}
            onPrev={canGoPrev ? goPrev : undefined}
            onSave={saveEntry}
            isSaving={saving}
          />
        </div>
        <div className="bookmark" />
        <div className="page-tabs" aria-hidden="true">
          <span className="tab" />
          <span className="tab" />
          <span className="tab sparkle-tab" />
        </div>
      </div>
    </div>
  );
}
