import { useState, useEffect } from 'react';
import { aiApi } from '../../api.js';
import { LoadingSpinner, EmptyState, ErrorBoundary } from '../../components/SharedComponents.jsx';

export default function CareerSimulator({ auth }) {
  const [skill, setSkill] = useState('');
  const [fromLevel, setFromLevel] = useState(45);
  const [toLevel, setToLevel] = useState(75);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [question, setQuestion] = useState('');
  const [advice, setAdvice] = useState(null);
  const [adviceLoading, setAdviceLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('simulate');

  const commonSkills = [
    'Java', 'Python', 'C++', 'Data Structures', 'React', 'SQL', 'Docker',
    'Machine Learning', 'Spring Boot', 'AWS', 'System Design', 'Node.js',
    'Embedded C', 'Microcontrollers', 'VLSI Design', 'MATLAB & Simulink', 'PCB Design',
    'SolidWorks', 'AutoCAD', 'CATIA', 'ANSYS (FEA)', 'Robotics & Mechatronics'
  ];

  const simulate = () => {
    if (!skill.trim()) { setError('Please enter a skill name'); return; }
    if (toLevel <= fromLevel) { setError('Target level must be higher than current level'); return; }
    setError('');
    setLoading(true);
    aiApi.simulate(skill.trim(), fromLevel, toLevel)
      .then(r => setResult(r))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  const askAdvice = () => {
    if (!question.trim()) return;
    setAdviceLoading(true);
    aiApi.advice(question.trim())
      .then(r => setAdvice(r))
      .catch(e => setError(e.message))
      .finally(() => setAdviceLoading(false));
  };

  const scoreDeltaColor = (delta) => delta >= 15 ? '#10b981' : delta >= 5 ? '#f59e0b' : '#64748b';

  return (
    <ErrorBoundary>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', borderRadius: '20px', padding: '28px', marginBottom: '24px' }}>
          <div style={{ fontSize: '11px', color: '#c4b5fd', fontWeight: 800, letterSpacing: '1.5px', marginBottom: '8px' }}>
            CAREER INTELLIGENCE
          </div>
          <h2 style={{ color: 'white', margin: '0 0 8px', fontSize: '24px', fontWeight: 800 }}>
            Career Simulator & AI Advisor
          </h2>
          <p style={{ color: '#c4b5fd', margin: 0, fontSize: '14px' }}>
            Simulate skill improvements and see their real impact on your match scores before investing time.
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', background: 'white', padding: '6px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          {[{ id: 'simulate', label: '⚡ Skill Simulator' }, { id: 'advice', label: '🤖 AI Career Advisor' }].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '14px',
                background: activeTab === tab.id ? '#635bff' : 'transparent',
                color: activeTab === tab.id ? 'white' : '#475569',
                transition: 'all 0.2s ease' }}>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'simulate' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>
            {/* Input Panel */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 20px', fontSize: '16px', color: '#0f172a' }}>Configure Simulation</h3>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  Skill to Improve
                </label>
                <input
                  value={skill}
                  onChange={e => setSkill(e.target.value)}
                  placeholder="e.g. Docker, Python, SQL"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box' }}
                />
                <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {commonSkills.slice(0, 8).map(s => (
                    <button key={s} onClick={() => setSkill(s)}
                      style={{ background: skill === s ? '#635bff' : '#f1f5f9', color: skill === s ? 'white' : '#475569',
                        padding: '4px 10px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: 700 }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  Current Level: <span style={{ color: '#ef4444' }}>{fromLevel}%</span>
                </label>
                <input type="range" min="0" max="100" value={fromLevel} onChange={e => setFromLevel(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#ef4444' }} />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  Target Level: <span style={{ color: '#10b981' }}>{toLevel}%</span>
                </label>
                <input type="range" min="0" max="100" value={toLevel} onChange={e => setToLevel(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#10b981' }} />
              </div>

              {error && <div style={{ background: '#fff1f2', color: '#9f1239', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '13px' }}>{error}</div>}

              <button onClick={simulate} disabled={loading}
                style={{ width: '100%', background: 'linear-gradient(135deg, #7c3aed, #635bff)', color: 'white',
                  padding: '12px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                  fontWeight: 700, fontSize: '14px', opacity: loading ? 0.6 : 1 }}>
                {loading ? '⚡ Simulating…' : '⚡ Run Simulation'}
              </button>

              <div style={{ marginTop: '12px', padding: '10px', background: '#fffbeb', borderRadius: '8px', border: '1px solid #fde68a' }}>
                <div style={{ fontSize: '11px', color: '#92400e', fontWeight: 700 }}>
                  ⚠️ ESTIMATION DISCLAIMER
                </div>
                <div style={{ fontSize: '11px', color: '#78350f', marginTop: '4px', lineHeight: 1.5 }}>
                  Results are estimates based on declared skills and open opportunity data. Actual selection depends on many factors beyond skill scores.
                </div>
              </div>
            </div>

            {/* Result Panel */}
            <div>
              {loading && <LoadingSpinner message="Running simulation…" />}
              {!loading && !result && (
                <div style={{ background: 'white', borderRadius: '16px', padding: '40px', border: '1px solid #e2e8f0', textAlign: 'center', color: '#94a3b8' }}>
                  <div style={{ fontSize: '40px', marginBottom: '12px' }}>⚡</div>
                  <div style={{ fontSize: '14px' }}>Configure and run a simulation to see how skill improvements affect your match scores</div>
                </div>
              )}
              {result && !loading && (
                <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0' }}>
                  <h3 style={{ margin: '0 0 20px', fontSize: '16px', color: '#0f172a' }}>Simulation Results</h3>

                  {/* Score comparison */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '12px', alignItems: 'center', marginBottom: '20px' }}>
                    <div style={{ textAlign: 'center', background: '#fff1f2', padding: '16px', borderRadius: '12px' }}>
                      <div style={{ fontSize: '11px', color: '#ef4444', fontWeight: 800, marginBottom: '4px' }}>BEFORE</div>
                      <div style={{ fontSize: '36px', fontWeight: 800, color: '#ef4444' }}>{result.beforeScore}%</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Avg Match Score</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '24px', color: scoreDeltaColor(result.scoreDelta), fontWeight: 800 }}>
                        +{result.scoreDelta}%
                      </div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Impact</div>
                    </div>
                    <div style={{ textAlign: 'center', background: '#f0fdf4', padding: '16px', borderRadius: '12px' }}>
                      <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 800, marginBottom: '4px' }}>AFTER</div>
                      <div style={{ fontSize: '36px', fontWeight: 800, color: '#10b981' }}>{result.afterScore}%</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Avg Match Score</div>
                    </div>
                  </div>

                  {result.affectedOpportunities > 0 && (
                    <div style={{ background: '#eff6ff', borderRadius: '10px', padding: '14px', marginBottom: '16px', border: '1px solid #bfdbfe' }}>
                      <div style={{ fontWeight: 800, color: '#1d4ed8', fontSize: '14px' }}>
                        🎯 {result.affectedOpportunities} New Role{result.affectedOpportunities > 1 ? 's' : ''} Newly Matchable
                      </div>
                      {result.newMatchableRoles.map((r, i) => (
                        <div key={i} style={{ fontSize: '13px', color: '#1e40af', marginTop: '6px' }}>• {r}</div>
                      ))}
                    </div>
                  )}

                  <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '14px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#635bff', marginBottom: '6px' }}>
                      💡 RECOMMENDATION
                    </div>
                    <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
                      {result.recommendation}
                    </p>
                  </div>

                  <div style={{ marginTop: '12px', fontSize: '11px', color: '#94a3b8', textAlign: 'center' }}>
                    {result.estimatedNote}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'advice' && (
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 6px', fontSize: '16px', color: '#0f172a' }}>AI Career Advisor</h3>
            <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#64748b' }}>
              Ask career advice — the AI analyzes your skills and gives personalized guidance.
            </p>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <input
                value={question}
                onChange={e => setQuestion(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && askAdvice()}
                placeholder="e.g. How do I break into AI/ML roles? What should I build?"
                style={{ flex: 1, padding: '12px 16px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '14px' }}
              />
              <button onClick={askAdvice} disabled={adviceLoading || !question.trim()}
                style={{ background: '#635bff', color: 'white', padding: '12px 20px', borderRadius: '10px',
                  border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '14px',
                  opacity: adviceLoading || !question.trim() ? 0.6 : 1 }}>
                {adviceLoading ? '…' : 'Ask'}
              </button>
            </div>

            {/* Quick questions */}
            <div style={{ marginBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {['How do I prepare for Java backend interviews?', 'What skills should I add for AI roles?', 'How to improve my resume?', 'DevOps career path?', 'How to build a strong portfolio?'].map((q, i) => (
                <button key={i} onClick={() => setQuestion(q)}
                  style={{ background: '#f1f5f9', color: '#475569', padding: '6px 12px', borderRadius: '20px',
                    border: '1px solid #e2e8f0', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                  {q}
                </button>
              ))}
            </div>

            {adviceLoading && <LoadingSpinner message="Analyzing your profile…" />}

            {advice && !adviceLoading && (
              <div>
                <div style={{ background: '#f0fdf4', borderRadius: '12px', padding: '16px', marginBottom: '16px', border: '1px solid #bbf7d0' }}>
                  <div style={{ fontSize: '11px', color: '#059669', fontWeight: 800, marginBottom: '8px' }}>YOUR QUESTION</div>
                  <p style={{ margin: 0, fontSize: '14px', color: '#065f46', fontStyle: 'italic' }}>"{advice.question}"</p>
                </div>

                <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '20px', marginBottom: '16px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '11px', color: '#635bff', fontWeight: 800, marginBottom: '10px' }}>🤖 AI ANALYSIS</div>
                  <p style={{ margin: 0, fontSize: '14px', color: '#334155', lineHeight: 1.7 }}>{advice.answer}</p>
                </div>

                {advice.nextSteps?.length > 0 && (
                  <div style={{ background: 'white', borderRadius: '12px', padding: '16px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '11px', color: '#0284c7', fontWeight: 800, marginBottom: '10px' }}>🎯 NEXT STEPS</div>
                    {advice.nextSteps.map((step, i) => (
                      <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '8px', alignItems: 'flex-start' }}>
                        <span style={{ color: '#635bff', fontWeight: 800, flexShrink: 0 }}>{i + 1}.</span>
                        <span style={{ fontSize: '14px', color: '#334155', lineHeight: 1.5 }}>{step}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ marginTop: '12px', fontSize: '11px', color: '#94a3b8', textAlign: 'center' }}>
                  {advice.estimatedNote}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
