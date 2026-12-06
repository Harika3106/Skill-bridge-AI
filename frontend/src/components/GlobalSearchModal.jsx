import { useState, useEffect } from 'react';
import { Search, Briefcase, Brain, GraduationCap, Building2, Users, ArrowRight, X } from 'lucide-react';
import { api } from '../api';

export default function GlobalSearchModal({ isOpen, onClose, onNavigate }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({ opps: [], courses: [], skills: [] });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose(); else onNavigate('search-open');
      }
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onNavigate]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ opps: [], courses: [], skills: [] });
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      Promise.allSettled([
        api.get(`/opportunities?q=${encodeURIComponent(query)}`),
        api.get(`/courses/recommended?skill=${encodeURIComponent(query)}`),
        api.get('/skills/me')
      ]).then(([oppRes, courseRes, skillRes]) => {
        setLoading(false);
        const opps = oppRes.status === 'fulfilled' && Array.isArray(oppRes.value) ? oppRes.value : [];
        const courses = courseRes.status === 'fulfilled' && Array.isArray(courseRes.value) ? courseRes.value : [];
        const skills = skillRes.status === 'fulfilled' && Array.isArray(skillRes.value) 
          ? skillRes.value.filter(s => s.skill.toLowerCase().includes(query.toLowerCase()))
          : [];
        setResults({ opps, courses, skills });
      }).catch(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="sb-modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
      <div 
        className="sb-search-modal-card" 
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '680px',
          background: 'var(--bg-surface, #ffffff)',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
          border: '1px solid var(--border-light, #e2e8f0)',
          margin: '40px 16px'
        }}
      >
        {/* Search Header Input */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light, #e2e8f0)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Search style={{ width: '20px', height: '20px', color: '#635bff' }} />
          <input
            type="text"
            placeholder="Search internships, skills, courses, companies, career paths... (Press ESC to close)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: '16px',
              fontWeight: 500,
              background: 'transparent',
              color: 'var(--text-main, #0f172a)'
            }}
          />
          <button 
            onClick={onClose}
            style={{ padding: '4px 8px', background: '#f1f5f9', borderRadius: '6px', fontSize: '12px', fontWeight: 700, color: '#64748b' }}
          >
            ESC
          </button>
        </div>

        {/* Category Pills */}
        <div style={{ padding: '10px 20px', background: 'var(--bg-app, #f8fafc)', borderBottom: '1px solid var(--border-light, #e2e8f0)', display: 'flex', gap: '8px', overflowX: 'auto' }}>
          {['ALL', 'OPPORTUNITIES', 'SKILLS', 'COURSES'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: 700,
                border: filter === cat ? '1px solid #635bff' : '1px solid #cbd5e1',
                background: filter === cat ? '#635bff' : 'transparent',
                color: filter === cat ? '#ffffff' : '#64748b'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results Body */}
        <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '16px 20px' }}>
          {loading && (
            <div style={{ textAlign: 'center', padding: '32px 0', color: '#64748b' }}>
              <div className="sb-spin-icon" style={{ display: 'inline-block', marginBottom: '8px' }}>⚡</div>
              <p style={{ margin: 0, fontSize: '13px' }}>Searching platform database & AI index...</p>
            </div>
          )}

          {!loading && !query.trim() && (
            <div style={{ padding: '12px 0' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#94a3b8', letterSpacing: '1px' }}>POPULAR QUICK SEARCHES</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                {['Machine Learning Internships', 'Python Skills', 'AWS Certification', 'Data Analyst Roles', 'AI Pre-screening'].map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => setQuery(q.split(' ')[0])}
                    style={{ padding: '6px 12px', background: '#f1f5f9', borderRadius: '8px', fontSize: '12.5px', color: '#334155', fontWeight: 600 }}
                  >
                    🔍 {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!loading && query.trim() && (
            <div>
              {/* Opportunities Results */}
              {(filter === 'ALL' || filter === 'OPPORTUNITIES') && results.opps.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#635bff', letterSpacing: '0.8px', marginBottom: '8px' }}>
                    OPPORTUNITIES ({results.opps.length})
                  </div>
                  {results.opps.slice(0, 4).map(o => (
                    <div 
                      key={o.id}
                      onClick={() => { onNavigate('opps'); onClose(); }}
                      style={{
                        padding: '10px 14px',
                        borderRadius: '10px',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Briefcase style={{ width: '16px', height: '16px', color: '#635bff' }} />
                        <div>
                          <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>{o.title}</strong>
                          <span style={{ fontSize: '12px', color: '#64748b', marginLeft: '8px' }}>{o.company} · {o.type}</span>
                        </div>
                      </div>
                      <ArrowRight style={{ width: '14px', height: '14px', color: '#94a3b8' }} />
                    </div>
                  ))}
                </div>
              )}

              {/* Skills Results */}
              {(filter === 'ALL' || filter === 'SKILLS') && results.skills.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#10b981', letterSpacing: '0.8px', marginBottom: '8px' }}>
                    MY VERIFIED SKILLS ({results.skills.length})
                  </div>
                  {results.skills.map(s => (
                    <div 
                      key={s.id}
                      onClick={() => { onNavigate('skills'); onClose(); }}
                      style={{
                        padding: '10px 14px',
                        borderRadius: '10px',
                        background: '#f0fdf4',
                        border: '1px solid #bbf7d0',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Brain style={{ width: '16px', height: '16px', color: '#10b981' }} />
                        <strong style={{ fontSize: '13.5px', color: '#065f46' }}>{s.skill}</strong>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 800, color: '#047857' }}>Level {s.level}%</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Courses Results */}
              {(filter === 'ALL' || filter === 'COURSES') && results.courses.length > 0 && (
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#8b5cf6', letterSpacing: '0.8px', marginBottom: '8px' }}>
                    RECOMMENDED COURSES ({results.courses.length})
                  </div>
                  {results.courses.slice(0, 3).map(c => (
                    <div 
                      key={c.id}
                      onClick={() => { onNavigate('learning'); onClose(); }}
                      style={{
                        padding: '10px 14px',
                        borderRadius: '10px',
                        background: '#f5f3ff',
                        border: '1px solid #ddd6fe',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <GraduationCap style={{ width: '16px', height: '16px', color: '#8b5cf6' }} />
                        <div>
                          <strong style={{ fontSize: '13.5px', color: '#4c1d95' }}>{c.title}</strong>
                          <span style={{ fontSize: '12px', color: '#6b21a8', marginLeft: '8px' }}>{c.provider} · {c.duration}</span>
                        </div>
                      </div>
                      <ArrowRight style={{ width: '14px', height: '14px', color: '#8b5cf6' }} />
                    </div>
                  ))}
                </div>
              )}

              {results.opps.length === 0 && results.skills.length === 0 && results.courses.length === 0 && (
                <div style={{ textAlign: 'center', padding: '32px 0', color: '#64748b' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔎</div>
                  <p style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>No exact matches found for "{query}"</p>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>Try searching for generic terms like "Python", "Data", "AWS", or "Internship".</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
