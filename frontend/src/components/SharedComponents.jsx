import { useState, useEffect, useRef } from 'react';

/**
 * SkillRadar — SVG radar/spider chart for skill visualization
 * Props: skills = [{ skill, level, category }], size = 280
 */
export function SkillRadar({ skills = [], size = 280 }) {
  const displayed = skills.slice(0, 8);
  if (displayed.length === 0) {
    return (
      <div style={{ width: size, height: size, display: 'grid', placeItems: 'center', color: '#94a3b8', fontSize: '13px' }}>
        Add skills to see your radar
      </div>
    );
  }

  const center = size / 2;
  const radius = center - 30;
  const n = displayed.length;
  const levels = [20, 40, 60, 80, 100];

  const angleFor = (i) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const pointAt = (level, i) => {
    const r = (radius * level) / 100;
    const a = angleFor(i);
    return { x: center + r * Math.cos(a), y: center + r * Math.sin(a) };
  };

  // Radar polygon
  const dataPoints = displayed.map((s, i) => pointAt(s.level, i));
  const polygon = dataPoints.map(p => `${p.x},${p.y}`).join(' ');

  // Grid rings
  const gridRings = levels.map(level =>
    displayed.map((_, i) => pointAt(level, i)).map(p => `${p.x},${p.y}`).join(' ')
  );

  // Category colors
  const catColor = {
    'Technical': '#635bff', 'Framework': '#8b5cf6', 'Database': '#0ea5e9',
    'DevOps': '#f59e0b', 'AI/ML': '#10b981', 'Tools': '#64748b',
    'Design': '#ec4899', 'Other': '#94a3b8'
  };

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
      {/* Grid rings */}
      {gridRings.map((pts, ri) => (
        <polygon key={ri} points={pts} fill="none"
          stroke={ri === gridRings.length - 1 ? '#cbd5e1' : '#e2e8f0'}
          strokeWidth={ri === gridRings.length - 1 ? 1.5 : 1} />
      ))}

      {/* Axis lines */}
      {displayed.map((_, i) => {
        const outer = pointAt(100, i);
        return (
          <line key={i} x1={center} y1={center} x2={outer.x} y2={outer.y}
            stroke="#e2e8f0" strokeWidth="1" />
        );
      })}

      {/* Data polygon */}
      <polygon points={polygon}
        fill="rgba(99, 91, 255, 0.15)" stroke="#635bff" strokeWidth="2"
        style={{ transition: 'all 0.4s ease' }} />

      {/* Data points */}
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="5"
          fill={catColor[displayed[i].category] || '#635bff'}
          stroke="white" strokeWidth="2" />
      ))}

      {/* Labels */}
      {displayed.map((s, i) => {
        const labelPt = pointAt(115, i);
        return (
          <text key={i} x={labelPt.x} y={labelPt.y}
            textAnchor="middle" dominantBaseline="middle"
            fontSize="10" fontWeight="700" fill="#475569">
            {s.skill.length > 10 ? s.skill.slice(0, 10) + '…' : s.skill}
          </text>
        );
      })}

      {/* Center label */}
      <text x={center} y={center} textAnchor="middle" dominantBaseline="middle"
        fontSize="11" fill="#94a3b8">Skills</text>
    </svg>
  );
}

/**
 * MatchDrawer — slide-out panel explaining why an opportunity matches
 */
export function MatchDrawer({ match, onClose }) {
  if (!match) return null;
  const score = match.score || 0;
  const scoreColor = score >= 75 ? '#10b981' : score >= 55 ? '#f59e0b' : '#ef4444';

  return (
    <div style={{
      position: 'fixed', top: 0, right: 0, height: '100vh', width: 'min(480px, 95vw)',
      background: '#ffffff', boxShadow: '-8px 0 40px rgba(0,0,0,0.12)',
      zIndex: 1000, display: 'flex', flexDirection: 'column', overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e1b4b)', padding: '24px', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: '10px', color: '#818cf8', fontWeight: 800, letterSpacing: '1px', marginBottom: '4px' }}>
              MATCH EXPLANATION
            </div>
            <h3 style={{ color: '#ffffff', margin: 0, fontSize: '18px' }}>{match.title}</h3>
            <p style={{ color: '#94a3b8', margin: '4px 0 0', fontSize: '13px' }}>{match.company}</p>
          </div>
          <button onClick={onClose}
            style={{ background: 'rgba(255,255,255,0.1)', color: 'white', padding: '8px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '18px' }}>
            ✕
          </button>
        </div>

        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ fontSize: '36px', fontWeight: 800, color: scoreColor }}>{score}%</div>
          <div>
            <div style={{ color: '#cbd5e1', fontSize: '12px', fontWeight: 700 }}>{match.scoreLabel || 'Estimated Match Score'}</div>
            <div style={{ color: '#475569', fontSize: '10px', marginTop: '2px' }}>
              ⚠️ Estimate — not a guarantee of selection
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        {/* Why it matches */}
        {match.whyMatch?.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 800, letterSpacing: '1px', marginBottom: '10px' }}>
              WHY YOU MATCH ✅
            </div>
            {match.whyMatch.map((reason, i) => (
              <div key={i} style={{ padding: '10px 12px', background: '#f0fdf4', borderRadius: '8px', marginBottom: '8px', fontSize: '13px', color: '#065f46', border: '1px solid #bbf7d0' }}>
                {reason}
              </div>
            ))}
          </div>
        )}

        {/* Why not ready */}
        {match.whyNotReady?.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '11px', color: '#ef4444', fontWeight: 800, letterSpacing: '1px', marginBottom: '10px' }}>
              SKILL GAPS ⚠️
            </div>
            {match.whyNotReady.map((reason, i) => (
              <div key={i} style={{ padding: '10px 12px', background: '#fff1f2', borderRadius: '8px', marginBottom: '8px', fontSize: '13px', color: '#9f1239', border: '1px solid #fecdd3' }}>
                {reason}
              </div>
            ))}
          </div>
        )}

        {/* Preferred skills matched */}
        {match.preferredMatched?.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '11px', color: '#7c3aed', fontWeight: 800, letterSpacing: '1px', marginBottom: '10px' }}>
              BONUS SKILLS ⭐
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {match.preferredMatched.map((s, i) => (
                <span key={i} style={{ background: '#ede9fe', color: '#7c3aed', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700 }}>
                  ✓ {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Next best action */}
        {match.nextBestAction && (
          <div style={{ background: 'linear-gradient(135deg, #eff6ff, #e0e7ff)', borderRadius: '12px', padding: '16px', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: '11px', color: '#1d4ed8', fontWeight: 800, letterSpacing: '1px', marginBottom: '8px' }}>
              🎯 NEXT BEST ACTION
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: '#1e40af', lineHeight: 1.6 }}>{match.nextBestAction}</p>
          </div>
        )}

        {/* Gaps detail */}
        {match.gaps?.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 800, letterSpacing: '1px', marginBottom: '10px' }}>
              GAP DETAILS & COURSES
            </div>
            {match.gaps.map((gap, i) => (
              <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <b style={{ fontSize: '14px', color: '#0f172a' }}>{gap.skill}</b>
                  <span style={{
                    background: gap.priority === 'CRITICAL' ? '#fee2e2' : gap.priority === 'HIGH' ? '#fef3c7' : '#e0f2fe',
                    color: gap.priority === 'CRITICAL' ? '#b91c1c' : gap.priority === 'HIGH' ? '#92400e' : '#0369a1',
                    padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 800
                  }}>{gap.priority}</span>
                </div>
                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                  Current: <b>{gap.currentLevel}%</b> → Required: <b>{gap.requiredLevel}%</b> (gap: {gap.gapSize} pts)
                </div>
                {gap.recommendedCourses?.length > 0 && (
                  <div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Recommended:</div>
                    {gap.recommendedCourses.map((c, j) => (
                      <div key={j} style={{ fontSize: '12px', color: '#635bff', fontWeight: 600 }}>📚 {c}</div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * SprintCard — weekly roadmap sprint display component
 */
export function SprintCard({ sprint, onComplete, isNext = false }) {
  const [expanded, setExpanded] = useState(isNext);
  const statusColors = {
    PLANNED: { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
    IN_PROGRESS: { bg: '#fffbeb', color: '#92400e', border: '#fde68a' },
    COMPLETED: { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' },
    SKIPPED: { bg: '#f1f5f9', color: '#64748b', border: '#e2e8f0' }
  };
  const sc = statusColors[sprint.status] || statusColors.PLANNED;

  return (
    <div style={{
      border: `2px solid ${isNext ? '#635bff' : sc.border}`,
      borderRadius: '16px',
      padding: '20px',
      background: isNext ? 'linear-gradient(135deg, #fafafe, #eff6ff)' : sc.bg,
      transition: 'all 0.2s ease',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {isNext && (
        <div style={{ position: 'absolute', top: 0, right: 0, background: '#635bff', color: 'white',
          padding: '4px 12px', borderRadius: '0 14px 0 12px', fontSize: '10px', fontWeight: 800 }}>
          ACTIVE SPRINT
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`,
              padding: '2px 8px', borderRadius: '20px', fontSize: '10px', fontWeight: 800 }}>
              WEEK {sprint.weekNumber}
            </span>
            <span style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`,
              padding: '2px 8px', borderRadius: '20px', fontSize: '10px', fontWeight: 800 }}>
              {sprint.status}
            </span>
          </div>
          <h4 style={{ margin: '0 0 4px', fontSize: '15px', color: '#0f172a', fontWeight: 700 }}>
            {sprint.sprintTitle}
          </h4>
          <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: '#64748b' }}>
            <span>🎯 {sprint.targetSkill}</span>
            <span>⏱ {sprint.estimatedHours}h/week</span>
            <span>📈 +{sprint.skillImpactDelta}% impact</span>
          </div>
        </div>
        <button onClick={() => setExpanded(e => !e)}
          style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '8px',
            padding: '6px 10px', cursor: 'pointer', fontSize: '12px', color: '#64748b' }}>
          {expanded ? '▲ Less' : '▼ More'}
        </button>
      </div>

      {expanded && (
        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { icon: '📚', label: 'Learning Task', content: sprint.learningTask },
            { icon: '🔨', label: 'Portfolio Task', content: sprint.portfolioTask },
            { icon: '📝', label: 'Assessment Task', content: sprint.assessmentTask },
            { icon: '🚀', label: 'Application Task', content: sprint.applicationTask },
          ].map((task, i) => (
            <div key={i} style={{ background: 'white', borderRadius: '10px', padding: '14px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#635bff', marginBottom: '6px' }}>
                {task.icon} {task.label.toUpperCase()}
              </div>
              <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                {task.content}
              </p>
            </div>
          ))}

          {sprint.status === 'PLANNED' && onComplete && (
            <button onClick={() => onComplete(sprint.id)}
              style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white',
                padding: '12px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                fontWeight: 700, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
              ✓ Mark Sprint Complete
            </button>
          )}
          {sprint.completedAt && (
            <div style={{ textAlign: 'center', color: '#10b981', fontSize: '12px', fontWeight: 700 }}>
              ✅ Completed {new Date(sprint.completedAt).toLocaleDateString('en-IN')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * EvidenceTimeline — display evidence items for a skill
 */
export function EvidenceTimeline({ evidenceItems = [] }) {
  if (evidenceItems.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
        No evidence added yet. Add project links, certificates, or assessment scores to boost your trust level.
      </div>
    );
  }

  const typeConfig = {
    PROJECT_LINK: { icon: '🔨', label: 'Project', color: '#7c3aed' },
    CERTIFICATE: { icon: '🏆', label: 'Certificate', color: '#d97706' },
    ASSESSMENT_SCORE: { icon: '📝', label: 'Assessment', color: '#0284c7' },
    RESUME_EXTRACT: { icon: '📄', label: 'Resume', color: '#059669' },
    MENTOR_NOTE: { icon: '🎓', label: 'Mentor', color: '#9333ea' },
    UPLOADED_FILE: { icon: '📎', label: 'File', color: '#64748b' },
  };

  return (
    <div style={{ position: 'relative' }}>
      {evidenceItems.map((ev, i) => {
        const cfg = typeConfig[ev.type] || { icon: '📌', label: 'Evidence', color: '#635bff' };
        return (
          <div key={ev.id || i} style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%',
                background: `${cfg.color}15`, display: 'grid', placeItems: 'center', fontSize: '18px' }}>
                {cfg.icon}
              </div>
              {i < evidenceItems.length - 1 && (
                <div style={{ width: '2px', height: '100%', background: '#e2e8f0', marginTop: '4px', flex: 1 }} />
              )}
            </div>
            <div style={{ flex: 1, background: '#f8fafc', borderRadius: '10px', padding: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                <div>
                  <span style={{ background: `${cfg.color}20`, color: cfg.color, padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 800 }}>
                    {cfg.label}
                  </span>
                  {ev.verifiedByMentor && (
                    <span style={{ marginLeft: '6px', background: '#d1fae5', color: '#065f46', padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 800 }}>
                      MENTOR VERIFIED
                    </span>
                  )}
                </div>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                  {new Date(ev.createdAt).toLocaleDateString('en-IN')}
                </span>
              </div>
              <b style={{ fontSize: '13px', color: '#0f172a' }}>{ev.title}</b>
              {ev.description && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b', lineHeight: 1.5 }}>{ev.description}</p>}
              {ev.score && <div style={{ marginTop: '6px', fontSize: '12px', color: '#0284c7', fontWeight: 700 }}>Score: {ev.score}%</div>}
              {ev.url && (
                <a href={ev.url} target="_blank" rel="noopener noreferrer"
                  style={{ marginTop: '6px', display: 'inline-block', fontSize: '12px', color: '#635bff', textDecoration: 'none', fontWeight: 600 }}>
                  🔗 View Evidence →
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * TrustBadge — visual trust level indicator
 */
export function TrustBadge({ level }) {
  const config = {
    SELF_DECLARED: { label: 'Self Declared', color: '#64748b', bg: '#f1f5f9', icon: '✏️' },
    ASSESSED: { label: 'Assessed', color: '#0284c7', bg: '#e0f2fe', icon: '📝' },
    PROJECT_EVIDENCED: { label: 'Project Evidenced', color: '#7c3aed', bg: '#ede9fe', icon: '🔨' },
    MENTOR_VERIFIED: { label: 'Mentor Verified', color: '#d97706', bg: '#fef3c7', icon: '🎓' },
    INSTITUTION_VERIFIED: { label: 'Institution Verified', color: '#059669', bg: '#d1fae5', icon: '🏛️' },
  };
  const c = config[level] || config.SELF_DECLARED;
  return (
    <span style={{ background: c.bg, color: c.color, padding: '2px 8px', borderRadius: '10px',
      fontSize: '10px', fontWeight: 800, whiteSpace: 'nowrap' }}>
      {c.icon} {c.label}
    </span>
  );
}

/**
 * LoadingSpinner — Polished skill-node constellation loader
 */
export function LoadingSpinner({ message = 'Connecting career skill nodes…' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '60px 20px', gap: '18px', color: '#0F172A' }}>
      <div style={{ position: 'relative', width: '80px', height: '80px' }}>
        <svg viewBox="0 0 100 100" width="80" height="80">
          <defs>
            <linearGradient id="nodeGradLoader" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
          </defs>
          <line x1="20" y1="50" x2="50" y2="20" stroke="url(#nodeGradLoader)" strokeWidth="2" opacity="0.6" className="sb-pulse-line" />
          <line x1="50" y1="20" x2="80" y2="50" stroke="url(#nodeGradLoader)" strokeWidth="2" opacity="0.6" className="sb-pulse-line" />
          <line x1="80" y1="50" x2="50" y2="80" stroke="url(#nodeGradLoader)" strokeWidth="2" opacity="0.6" className="sb-pulse-line" />
          <line x1="50" y1="80" x2="20" y2="50" stroke="url(#nodeGradLoader)" strokeWidth="2" opacity="0.6" className="sb-pulse-line" />
          <line x1="20" y1="50" x2="80" y2="50" stroke="url(#nodeGradLoader)" strokeWidth="1.5" opacity="0.4" />
          <line x1="50" y1="20" x2="50" y2="80" stroke="url(#nodeGradLoader)" strokeWidth="1.5" opacity="0.4" />

          <circle cx="50" cy="20" r="6" fill="#2563EB" className="sb-node-pulse" />
          <circle cx="80" cy="50" r="6" fill="#14B8A6" className="sb-node-pulse" />
          <circle cx="50" cy="80" r="6" fill="#10B981" className="sb-node-pulse" />
          <circle cx="20" cy="50" r="6" fill="#F59E0B" className="sb-node-pulse" />
          <circle cx="50" cy="50" r="8" fill="#0B1F3A" stroke="#2563EB" strokeWidth="2" className="sb-node-pulse-center" />
        </svg>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '14px', fontWeight: 700, color: '#0B1F3A' }}>{message}</span>
      </div>
    </div>
  );
}

/**
 * EmptyState — consistent empty/no-data component
 */
export function EmptyState({ icon = '📭', title, subtitle, cta, onCta }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>{icon}</div>
      <h3 style={{ margin: '0 0 8px', color: '#1e293b', fontWeight: 700 }}>{title}</h3>
      {subtitle && <p style={{ margin: '0 0 20px', lineHeight: 1.6, maxWidth: '360px', marginInline: 'auto' }}>{subtitle}</p>}
      {cta && onCta && (
        <button onClick={onCta}
          style={{ background: '#635bff', color: 'white', padding: '10px 24px', borderRadius: '10px',
            border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '14px' }}>
          {cta}
        </button>
      )}
    </div>
  );
}

/**
 * ErrorBoundary — catches React render errors
 */
import { Component } from 'react';
export class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>⚠️</div>
          <h3 style={{ color: '#ef4444' }}>Something went wrong</h3>
          <p style={{ fontSize: '13px', maxWidth: '400px', marginInline: 'auto' }}>
            {this.state.error?.message || 'An unexpected error occurred in this component.'}
          </p>
          <button onClick={() => this.setState({ hasError: false, error: null })}
            style={{ marginTop: '16px', background: '#635bff', color: 'white', padding: '8px 20px',
              borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 700 }}>
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * StatCard — reusable stat display
 */
export function StatCard({ icon, name, val, trend, color = '#635bff', estimated = false }) {
  return (
    <div style={{ background: 'white', borderRadius: '16px', padding: '20px',
      border: '1px solid #e2e8f0', display: 'flex', gap: '14px', alignItems: 'center' }}>
      <div style={{ background: `${color}15`, color, padding: '12px', borderRadius: '12px',
        display: 'grid', placeItems: 'center', flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700, marginBottom: '2px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {name}{estimated && ' ⚠️'}
        </div>
        <div style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a' }}>{val}</div>
        {trend && <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 700, marginTop: '2px' }}>↑ {trend}</div>}
        {estimated && <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>Estimated</div>}
      </div>
    </div>
  );
}

/**
 * CentralGovtEmblemIcon — Official State Emblem of India (Ashoka Lion Capital)
 * Authentic vector emblem for Central Government Bodies with Satyameva Jayate
 */
export function CentralGovtEmblemIcon({ size = 32, theme = 'light' }) {
  const emblemColor = theme === 'dark' ? '#F59E0B' : '#B45309';
  const textColor = theme === 'dark' ? '#FCD34D' : '#78350F';

  return (
    <svg width={size} height={size} viewBox="0 0 100 120" fill="none" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id="ashokaGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>

      {/* --- ASHOKA LION CAPITAL (3 VISIBLE LIONS) --- */}
      {/* Central Lion Head */}
      <path d="M50 6 C41 6, 37 14, 37 22 C37 28, 41 32, 44 35 C41 40, 41 48, 45 54 L55 54 C59 48, 59 40, 56 35 C59 32, 63 28, 63 22 C63 14, 59 6, 50 6 Z" fill="url(#ashokaGold)" />
      {/* Ears */}
      <path d="M41 10 C38 7, 35 12, 39 15 Z" fill="url(#ashokaGold)" />
      <path d="M59 10 C62 7, 65 12, 61 15 Z" fill="url(#ashokaGold)" />
      {/* Eyes & Snout */}
      <circle cx="45.5" cy="18" r="1.5" fill="#78350F" />
      <circle cx="54.5" cy="18" r="1.5" fill="#78350F" />
      <path d="M47.5 22 L52.5 22 L50 25.5 Z" fill="#78350F" />
      {/* Mane Structure */}
      <path d="M37 25 C33 29, 34 37, 39 43 C41 46, 44 49, 50 51 C56 49, 59 46, 61 43 C66 37, 67 29, 63 25 Z" fill="url(#ashokaGold)" stroke="#92400E" strokeWidth="0.8" />

      {/* Left Lion Profile */}
      <path d="M37 18 C29 18, 23 24, 25 32 C27 38, 31 42, 37 46 C35 38, 35 28, 37 18 Z" fill="url(#ashokaGold)" opacity="0.9" />
      {/* Right Lion Profile */}
      <path d="M63 18 C71 18, 77 24, 75 32 C73 38, 69 42, 63 46 C65 38, 65 28, 63 18 Z" fill="url(#ashokaGold)" opacity="0.9" />

      {/* --- ABACUS / PEDESTAL --- */}
      <rect x="20" y="55" width="60" height="13" rx="2" fill="#78350F" stroke="#F59E0B" strokeWidth="1" />

      {/* Ashoka Chakra (Central 24-Spoke Wheel) */}
      <circle cx="50" cy="61.5" r="5.5" fill="#FFFBEB" stroke="#1E3A8A" strokeWidth="1.2" />
      <circle cx="50" cy="61.5" r="1" fill="#1E3A8A" />
      <line x1="50" y1="56" x2="50" y2="67" stroke="#1E3A8A" strokeWidth="0.6" />
      <line x1="44.5" y1="61.5" x2="55.5" y2="61.5" stroke="#1E3A8A" strokeWidth="0.6" />
      <line x1="46" y1="57.5" x2="54" y2="65.5" stroke="#1E3A8A" strokeWidth="0.5" />
      <line x1="46" y1="65.5" x2="54" y2="57.5" stroke="#1E3A8A" strokeWidth="0.5" />

      {/* Galloping Horse (Left) & Bull (Right) Reliefs */}
      <path d="M28 63.5 C26 61.5, 24 63.5, 25 65.5 C27 66.5, 30 64.5, 28 63.5 Z" fill="#FEF3C7" />
      <path d="M72 63.5 C70 61.5, 74 60.5, 75 63.5 C76 65.5, 73 66.5, 72 63.5 Z" fill="#FEF3C7" />

      {/* Bell-Shaped Lotus Base */}
      <path d="M28 68 Q 50 80 72 68 L 67 83 Q 50 88 33 83 Z" fill="url(#ashokaGold)" stroke="#78350F" strokeWidth="1" />
      <path d="M35 70 Q 42 81 44 84 M 50 69 Q 50 84 50 86 M 65 70 Q 58 81 56 84" stroke="#78350F" strokeWidth="0.8" />

      {/* Plinth Base */}
      <rect x="24" y="86" width="52" height="6" rx="1.5" fill="#78350F" />

      {/* Devanagari Inscription: SATYAMEVA JAYATE */}
      <text x="50" y="104" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={textColor} fontFamily="'Noto Serif Devanagari', 'Times New Roman', serif">
        सत्यमेव जयते
      </text>
      <text x="50" y="116" textAnchor="middle" fontSize="7" fontWeight="800" fill={emblemColor} letterSpacing="0.8">
        GOVT OF INDIA
      </text>
    </svg>
  );
}

/**
 * DRDOEmblemIcon — Official Defense Research & Development Organisation Crest
 */
export function DRDOEmblemIcon({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" style={{ flexShrink: 0 }}>
      {/* Outer Shield */}
      <path d="M50 5 L88 20 V52 C88 74, 50 95, 50 95 C50 95, 12 74, 12 52 V20 L50 5 Z" fill="#0284C7" stroke="#0369A1" strokeWidth="3" />
      <path d="M50 9 L82 22 V50 C82 69, 50 88, 50 88 C50 88, 18 69, 18 50 V22 L50 9 Z" fill="#0369A1" />
      
      {/* Defense Wings */}
      <path d="M22 42 Q 35 25, 50 40 Q 65 25, 78 42 Q 62 48, 50 44 Q 38 48, 22 42 Z" fill="#F59E0B" />
      <path d="M26 50 Q 38 35, 50 48 Q 62 35, 74 50 Q 60 54, 50 51 Q 40 54, 26 50 Z" fill="#FFFFFF" />

      {/* Central Ashoka Chakra */}
      <circle cx="50" cy="46" r="8" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="50" cy="46" r="2" fill="#FFFFFF" />

      {/* DRDO Motto Inscription */}
      <text x="50" y="74" textAnchor="middle" fontSize="10" fontWeight="900" fill="#FFFFFF" letterSpacing="1">
        DRDO
      </text>
      <text x="50" y="84" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#FDE047" letterSpacing="0.5">
        बलस्य मूलं विज्ञानम्
      </text>
    </svg>
  );
}

/**
 * ISROEmblemIcon — Official Space Research Crest
 */
export function ISROEmblemIcon({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" style={{ flexShrink: 0 }}>
      <circle cx="50" cy="50" r="44" fill="#0B1F3A" stroke="#D97706" strokeWidth="3" />
      {/* Orbit Ring */}
      <ellipse cx="50" cy="50" rx="38" ry="16" fill="none" stroke="#38BDF8" strokeWidth="2.5" transform="rotate(-25 50 50)" />
      {/* Rocket Vector */}
      <path d="M50 14 L56 34 L50 30 L44 34 Z" fill="#EF4444" />
      <path d="M50 30 V72" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <path d="M42 58 L50 48 L58 58" fill="#F59E0B" />
      <text x="50" y="84" textAnchor="middle" fontSize="12" fontWeight="900" fill="#FFFFFF" letterSpacing="1">
        ISRO
      </text>
    </svg>
  );
}

/**
 * GovtEmblemLogo — High-Graphics Official Ministry of Education & Govt of India Emblem
 */
export function GovtEmblemLogo({ height = 40, theme = 'light' }) {
  const textColor = theme === 'dark' ? '#FFFFFF' : '#0F172A';
  const subColor = theme === 'dark' ? '#94A3B8' : '#475569';

  return (
    <div className="sb-gov-emblem-box" style={{ height: `${height}px`, display: 'flex', alignItems: 'center', gap: '10px' }}>
      <CentralGovtEmblemIcon size={height * 1.05} theme={theme} />
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', lineHeight: 1.15 }}>
        <span style={{ fontSize: `${Math.max(12, height * 0.36)}px`, fontWeight: 800, color: textColor, letterSpacing: '-0.3px', fontFamily: 'var(--font-heading)' }}>
          Ministry of Education
        </span>
        <span style={{ fontSize: `${Math.max(9, height * 0.26)}px`, fontWeight: 600, color: subColor, marginTop: '2px' }}>
          Government of India • Central Body
        </span>
      </div>
    </div>
  );
}

/**
 * AicteEmblemLogo — High-Graphics Official AICTE Emblem Logo
 */
export function AicteEmblemLogo({ height = 40, theme = 'light' }) {
  const subColor = theme === 'dark' ? '#94A3B8' : '#475569';
  return (
    <div className="sb-aicte-emblem-box" style={{ height: `${height}px`, display: 'flex', alignItems: 'center', gap: '10px' }}>
      <svg height={height} width={height} viewBox="0 0 160 160">
        <defs>
          <radialGradient id={`aicteGrad_${height}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFC300" />
            <stop offset="70%" stopColor="#FF9E00" />
            <stop offset="100%" stopColor="#E07A00" />
          </radialGradient>
        </defs>
        {/* Outer 16-Tooth Gear Wheel */}
        <g fill={`url(#aicteGrad_${height})`} stroke="#B35900" strokeWidth="2">
          {Array.from({ length: 16 }).map((_, i) => {
            const angle = (i * 360) / 16;
            return (
              <rect
                key={i}
                x="72"
                y="6"
                width="16"
                height="16"
                rx="2"
                transform={`rotate(${angle} 80 80)`}
              />
            );
          })}
          <circle cx="80" cy="80" r="68" />
        </g>
        <circle cx="80" cy="80" r="54" fill="#FFFFFF" stroke="#E07A00" strokeWidth="2" />
        <path id={`aicteArcText_${height}`} d="M 32,80 A 48,48 0 1,1 128,80" fill="none" />
        <text fontSize="9.5" fontWeight="800" fill="#990000" letterSpacing="0.8">
          <textPath href={`#aicteArcText_${height}`} startOffset="50%" textAnchor="middle">
            ALL INDIA COUNCIL FOR TECHNICAL EDUCATION
          </textPath>
        </text>
        <text x="80" y="80" textAnchor="middle" dominantBaseline="middle" fontSize="22" fontWeight="900" fill="#CC0000" letterSpacing="-0.5">
          AICTE
        </text>
        <circle cx="80" cy="112" r="16" fill="#004E98" stroke="#FFC300" strokeWidth="1.5" />
        <path d="M80 102 C85 108, 86 112, 80 120 C74 112, 75 108, 80 102 Z" fill="#FFC300" />
        <path d="M80 105 C83 109, 83 111, 80 116 C77 111, 77 109, 80 105 Z" fill="#FF5722" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', lineHeight: 1.15 }}>
        <span style={{ fontSize: `${Math.max(12, height * 0.36)}px`, fontWeight: 800, color: '#990000', letterSpacing: '-0.3px', fontFamily: 'var(--font-heading)' }}>
          AICTE Council
        </span>
        <span style={{ fontSize: `${Math.max(9, height * 0.26)}px`, fontWeight: 700, color: subColor, marginTop: '2px' }}>
          Statutory Technical Body
        </span>
      </div>
    </div>
  );
}
