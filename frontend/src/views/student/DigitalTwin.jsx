import { useState, useEffect } from 'react';
import { twinApi, roadmapApi, aiApi } from '../../api.js';
import { SkillRadar, TrustBadge, SprintCard, LoadingSpinner, EmptyState, ErrorBoundary } from '../../components/SharedComponents.jsx';
import SkillGapModal from './SkillGapModal.jsx';

export default function DigitalTwinView({ auth }) {
  const [twin, setTwin] = useState(null);
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sprintsLoading, setSprintsLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [selectedSkillData, setSelectedSkillData] = useState(null);

  useEffect(() => {
    Promise.all([twinApi.get(), roadmapApi.getSprints()])
      .then(([t, sp]) => { setTwin(t); setSprints(sp); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleGenerateRoadmap = () => {
    setSprintsLoading(true);
    roadmapApi.generate()
      .then(sp => setSprints(sp))
      .catch(e => alert(e.message))
      .finally(() => setSprintsLoading(false));
  };

  const handleCompleteSprint = (sprintId) => {
    roadmapApi.completeSprint(sprintId)
      .then(updated => setSprints(prev => prev.map(s => s.id === updated.id ? updated : s)))
      .catch(e => alert(e.message));
  };

  if (loading) return <LoadingSpinner message="Building your Career Digital Twin…" />;
  if (error) return <EmptyState icon="⚠️" title="Could not load Digital Twin" subtitle={error} />;
  if (!twin) return null;

  const readinessColor = twin.readinessScore >= 75 ? '#10b981' : twin.readinessScore >= 50 ? '#f59e0b' : '#ef4444';
  const nextSprint = sprints.find(s => s.status === 'PLANNED');

  return (
    <ErrorBoundary>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)',
          borderRadius: '20px', padding: '32px', marginBottom: '24px',
          display: 'flex', gap: '32px', flexWrap: 'wrap', alignItems: 'center'
        }}>
          <div style={{ flex: 1, minWidth: '260px' }}>
            <div style={{ fontSize: '11px', color: '#818cf8', fontWeight: 800, letterSpacing: '1.5px', marginBottom: '8px' }}>
              CAREER DIGITAL TWIN
            </div>
            <h2 style={{ color: 'white', margin: '0 0 6px', fontSize: '26px', fontWeight: 800 }}>
              {twin.user.name}
            </h2>
            <p style={{ color: '#94a3b8', margin: '0 0 16px', fontSize: '14px' }}>
              {twin.user.headline || 'Complete your profile to add a headline'}
            </p>

            {/* Readiness Score */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
              <div style={{ position: 'relative', width: '80px', height: '80px' }}>
                <svg viewBox="0 0 80 80" width="80" height="80">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                  <circle cx="40" cy="40" r="34" fill="none" stroke={readinessColor} strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 34 * twin.readinessScore / 100} ${2 * Math.PI * 34}`}
                    strokeDashoffset={2 * Math.PI * 34 * 0.25}
                    strokeLinecap="round" />
                  <text x="40" y="40" textAnchor="middle" dominantBaseline="middle"
                    fill="white" fontSize="16" fontWeight="800">{twin.readinessScore}</text>
                </svg>
              </div>
              <div>
                <div style={{ color: readinessColor, fontWeight: 800, fontSize: '16px' }}>{twin.readinessLabel}</div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '2px' }}>
                  ⚠️ Estimated readiness score
                </div>
                <div style={{ color: '#818cf8', fontSize: '12px', marginTop: '2px' }}>
                  📈 Trend: {twin.readinessTrend}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ background: 'rgba(255,255,255,0.1)', color: '#e2e8f0', padding: '4px 12px', borderRadius: '20px', fontSize: '12px' }}>
                📊 {twin.skills.length} Skills
              </span>
              <span style={{ background: 'rgba(255,255,255,0.1)', color: '#e2e8f0', padding: '4px 12px', borderRadius: '20px', fontSize: '12px' }}>
                📝 {twin.applicationCount} Applications
              </span>
              {twin.selectedCount > 0 && (
                <span style={{ background: 'rgba(16,185,129,0.2)', color: '#10b981', padding: '4px 12px', borderRadius: '20px', fontSize: '12px' }}>
                  ✅ {twin.selectedCount} Selected
                </span>
              )}
            </div>
          </div>

          {/* Radar Chart */}
          <div style={{ flexShrink: 0 }}>
            <SkillRadar skills={twin.skills} size={240} />
          </div>
        </div>

        {/* Profile Summary Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          {/* Career Goal */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', color: '#635bff', fontWeight: 800, letterSpacing: '1px', marginBottom: '10px' }}>
              🎯 CAREER GOAL
            </div>
            {twin.careerGoal ? (
              <>
                <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '16px', marginBottom: '4px' }}>
                  {twin.careerGoal.targetRole}
                </div>
                <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '4px' }}>
                  ⏳ Timeline: {twin.careerGoal.targetTimeline}
                </div>
                <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '4px' }}>
                  ⏰ {twin.careerGoal.weeklyHoursAvailable}h/week available
                </div>
                <div style={{ fontSize: '13px', color: '#64748b' }}>
                  🏠 {twin.careerGoal.workPreference}
                </div>
              </>
            ) : (
              <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>No career goal set</div>
            )}
            <button onClick={() => setShowGoalModal(true)}
              style={{ marginTop: '10px', width: '100%', background: '#635bff', color: 'white', padding: '8px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '13px' }}>
              {twin.careerGoal ? 'Update Goal' : 'Set Goal'}
            </button>
          </div>

          {/* Strengths */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 800, letterSpacing: '1px', marginBottom: '10px' }}>
              ✅ STRENGTHS
            </div>
            {twin.profileStrengths.length > 0 ? (
              twin.profileStrengths.map((s, i) => (
                <div key={i} style={{ fontSize: '13px', color: '#065f46', background: '#f0fdf4', borderRadius: '8px', padding: '6px 10px', marginBottom: '6px', border: '1px solid #bbf7d0' }}>
                  ✅ {s}
                </div>
              ))
            ) : (
              <div style={{ fontSize: '13px', color: '#94a3b8' }}>Add skills at 75%+ to see strengths</div>
            )}
          </div>

          {/* Critical Gaps */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', color: '#ef4444', fontWeight: 800, letterSpacing: '1px', marginBottom: '10px' }}>
              ⚠️ CRITICAL GAPS
            </div>
            {twin.criticalGaps.length > 0 ? (
              twin.criticalGaps.map((s, i) => (
                <div key={i} style={{ fontSize: '13px', color: '#9f1239', background: '#fff1f2', borderRadius: '8px', padding: '6px 10px', marginBottom: '6px', border: '1px solid #fecdd3' }}>
                  ⚠️ {s}
                </div>
              ))
            ) : (
              <div style={{ fontSize: '13px', color: '#10b981' }}>No critical gaps — great profile!</div>
            )}
          </div>

          {/* Top Matched Roles */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', color: '#0284c7', fontWeight: 800, letterSpacing: '1px', marginBottom: '10px' }}>
              🏆 TOP MATCHED ROLES
            </div>
            {twin.topMatchedRoles.length > 0 ? (
              twin.topMatchedRoles.map((role, i) => (
                <div key={i} style={{ fontSize: '13px', color: '#0369a1', background: '#e0f2fe', borderRadius: '8px', padding: '6px 10px', marginBottom: '6px', border: '1px solid #bae6fd' }}>
                  🎯 {role}
                </div>
              ))
            ) : (
              <div style={{ fontSize: '13px', color: '#94a3b8' }}>Add more skills to see matched roles</div>
            )}
            <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '8px' }}>⚠️ Estimated matches</div>
          </div>
        </div>

        {/* Skill List */}
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, color: '#0f172a', fontSize: '16px', fontWeight: 800 }}>
              Skill Matrix & Gap Intelligence (Click any skill to inspect)
            </h3>
            <span style={{ fontSize: '11px', color: '#635bff', fontWeight: 700 }}>💡 Click row for AI Mastery Plan</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {twin.skills.map(s => (
              <div 
                key={s.id} 
                onClick={() => setSelectedSkillData({
                  skill: s.skill,
                  current: s.level,
                  target: Math.min(s.level + 20, 95),
                  gap: s.level >= 80 ? 'Small Gap' : s.level >= 60 ? 'Medium Gap' : 'Large Gap',
                  importance: `${s.skill} is required by 82% of active hiring requisitions for target roles.`
                })}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', cursor: 'pointer', padding: '8px', borderRadius: '10px', transition: 'background 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ width: '140px', fontSize: '13px', color: '#0f172a', fontWeight: 700, flexShrink: 0 }}>
                  {s.skill}
                </div>
                <div style={{ flex: 1, background: '#f1f5f9', borderRadius: '8px', height: '8px', minWidth: '100px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: '8px',
                    background: s.level >= 80 ? '#10b981' : s.level >= 65 ? '#635bff' : s.level >= 45 ? '#f59e0b' : '#ef4444',
                    width: `${s.level}%`, transition: 'width 0.6s ease'
                  }} />
                </div>
                <div style={{ width: '38px', fontSize: '13px', fontWeight: 700, color: '#0f172a', textAlign: 'right' }}>
                  {s.level}%
                </div>
                <div style={{ flexShrink: 0 }}>
                  <TrustBadge level={s.trustLevel} />
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', flexShrink: 0, minWidth: '60px' }}>
                  {s.readinessLabel}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── CAREER MISSION CONTROL: NEXT BEST ACTION & EXPLAINABLE RECOMMENDATIONS ─── */}
        <div style={{ background: '#0B1F3A', borderRadius: '20px', padding: '28px', color: 'white', marginBottom: '24px', boxShadow: '0 12px 30px rgba(11,31,58,0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '1.2px', color: '#14B8A6', background: 'rgba(20,184,166,0.15)', padding: '4px 12px', borderRadius: '20px' }}>
              ⚡ TODAY'S NEXT BEST ACTION • HIGH IMPACT
            </div>
            <div style={{ fontSize: '12px', color: '#94A3B8', fontWeight: 700 }}>
              EST. TIME: 4 Hours • READINESS BOOST: +8%
            </div>
          </div>

          <h3 style={{ fontSize: '22px', fontWeight: 800, color: 'white', margin: '0 0 10px' }}>
            {nextSprint ? nextSprint.title : 'Sprint 3: Containerize ML Pipeline & Deploy to Kubernetes'}
          </h3>

          <p style={{ color: '#CBD5E1', fontSize: '14px', lineHeight: 1.6, margin: '0 0 20px', maxWidth: '780px' }}>
            Build and push a Docker containerized FastAPI endpoint serving your PyTorch model, and deploy it to a local Minikube / Kubernetes cluster with automated health checks.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '14px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '11px', color: '#2563EB', fontWeight: 800, marginBottom: '4px' }}>WHY THIS MATTERS NOW</div>
              <div style={{ fontSize: '12px', color: '#E2E8F0', lineHeight: 1.4 }}>88% of Senior AI Engineer postings require containerized deployment proof.</div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '14px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '11px', color: '#F59E0B', fontWeight: 800, marginBottom: '4px' }}>WHAT IS BLOCKING YOU</div>
              <div style={{ fontSize: '12px', color: '#E2E8F0', lineHeight: 1.4 }}>MLOps & Model Deployment is currently your #1 priority skill gap (62%).</div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '14px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '11px', color: '#10B981', fontWeight: 800, marginBottom: '4px' }}>HIGHEST IMPACT ACTION</div>
              <div style={{ fontSize: '12px', color: '#E2E8F0', lineHeight: 1.4 }}>Completing this sprint moves your target readiness score from {twin.readinessScore}% to {Math.min(twin.readinessScore + 8, 98)}%.</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => nextSprint && handleCompleteSprint(nextSprint.id)}
              style={{ background: '#2563EB', color: 'white', padding: '12px 24px', borderRadius: '10px', border: 'none', fontWeight: 700, fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              Start Sprint Task Now →
            </button>
          </div>
        </div>


        {/* ─── VISUAL SKILL GRAPH & CAREER TIMELINE ─── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '24px' }}>
          
          {/* Visual Skill Graph */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #E2E8F0' }}>
            <div style={{ fontSize: '11px', color: '#2563EB', fontWeight: 800, letterSpacing: '1px', marginBottom: '12px' }}>
              🕸️ VISUAL SKILL GRAPH
            </div>
            <h4 style={{ margin: '0 0 16px', fontSize: '16px', color: '#0F172A', fontWeight: 800 }}>Skill-to-Opportunity Connections</h4>
            
            <div style={{ background: '#F8FAFC', borderRadius: '12px', padding: '16px', border: '1px solid #E2E8F0' }}>
              <svg width="100%" height="160" viewBox="0 0 320 160">
                <line x1="40" y1="40" x2="160" y2="80" stroke="#2563EB" strokeWidth="2" opacity="0.6" />
                <line x1="40" y1="120" x2="160" y2="80" stroke="#14B8A6" strokeWidth="2" opacity="0.6" />
                <line x1="160" y1="80" x2="280" y2="40" stroke="#10B981" strokeWidth="2" opacity="0.8" />
                <line x1="160" y1="80" x2="280" y2="120" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 4" opacity="0.8" />

                <circle cx="40" cy="40" r="14" fill="#2563EB" />
                <text x="40" y="44" fill="white" fontSize="9" fontWeight="800" textAnchor="middle">PyTorch</text>

                <circle cx="40" cy="120" r="14" fill="#14B8A6" />
                <text x="40" y="124" fill="white" fontSize="9" fontWeight="800" textAnchor="middle">Spark</text>

                <circle cx="160" cy="80" r="18" fill="#0B1F3A" />
                <text x="160" y="84" fill="white" fontSize="10" fontWeight="800" textAnchor="middle">AI Eng</text>

                <circle cx="280" cy="40" r="14" fill="#10B981" />
                <text x="280" y="44" fill="white" fontSize="9" fontWeight="800" textAnchor="middle">Hired</text>

                <circle cx="280" cy="120" r="14" fill="#F59E0B" />
                <text x="280" y="124" fill="white" fontSize="9" fontWeight="800" textAnchor="middle">K8s Gap</text>
              </svg>
              <div style={{ fontSize: '11px', color: '#64748B', textAlign: 'center', marginTop: '4px' }}>
                🟢 Verified Skills → 🔵 Target Role → 🟠 Critical Priority Gap
              </div>
            </div>
          </div>

          {/* Career Journey Timeline */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #E2E8F0' }}>
            <div style={{ fontSize: '11px', color: '#10B981', fontWeight: 800, letterSpacing: '1px', marginBottom: '12px' }}>
              📍 CAREER JOURNEY TIMELINE
            </div>
            <h4 style={{ margin: '0 0 16px', fontSize: '16px', color: '#0F172A', fontWeight: 800 }}>Milestone Tracker</h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#10B981', color: 'white', fontSize: '11px', fontWeight: 800, display: 'grid', placeItems: 'center' }}>✓</div>
                <div><div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>1. Profile & Target Role Setup</div><div style={{ fontSize: '11px', color: '#64748B' }}>Completed • Target: Senior AI Engineer</div></div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#10B981', color: 'white', fontSize: '11px', fontWeight: 800, display: 'grid', placeItems: 'center' }}>✓</div>
                <div><div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>2. Adaptive Skill Assessment</div><div style={{ fontSize: '11px', color: '#64748B' }}>Completed • Scored 84% readiness</div></div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#2563EB', color: 'white', fontSize: '11px', fontWeight: 800, display: 'grid', placeItems: 'center' }}>3</div>
                <div><div style={{ fontSize: '13px', fontWeight: 800, color: '#2563EB' }}>3. 7-Day Starter Sprints</div><div style={{ fontSize: '11px', color: '#2563EB', fontWeight: 700 }}>Active • Sprint 3 in progress</div></div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#E2E8F0', color: '#64748B', fontSize: '11px', fontWeight: 800, display: 'grid', placeItems: 'center' }}>4</div>
                <div><div style={{ fontSize: '13px', fontWeight: 600, color: '#64748B' }}>4. Employer Applications & Screening</div><div style={{ fontSize: '11px', color: '#94A3B8' }}>2 Applications pending review</div></div>
              </div>
            </div>
          </div>

        </div>

        {/* Roadmap Section */}

        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ margin: 0, color: '#0f172a', fontSize: '16px', fontWeight: 800 }}>
              Adaptive Learning Roadmap
            </h3>
            <button onClick={handleGenerateRoadmap} disabled={sprintsLoading}
              style={{ background: '#635bff', color: 'white', padding: '8px 16px', borderRadius: '10px',
                border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '13px', opacity: sprintsLoading ? 0.6 : 1 }}>
              {sprintsLoading ? '⚙️ Generating…' : '⟳ Regenerate Roadmap'}
            </button>
          </div>
          {sprints.length === 0 ? (
            <EmptyState icon="🗺️" title="No roadmap yet"
              subtitle="Generate your personalized weekly roadmap based on your skill gaps and career goal."
              cta="Generate My Roadmap" onCta={handleGenerateRoadmap} />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {sprints.map(sprint => (
                <SprintCard key={sprint.id} sprint={sprint}
                  onComplete={handleCompleteSprint}
                  isNext={nextSprint?.id === sprint.id} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Career Goal Modal */}
      {showGoalModal && <CareerGoalModal twin={twin} onClose={() => setShowGoalModal(false)}
        onSaved={(goal) => { setTwin(prev => ({ ...prev, careerGoal: goal })); setShowGoalModal(false); }} />}

      {/* Interactive Skill Gap Modal */}
      {selectedSkillData && <SkillGapModal skillData={selectedSkillData} onClose={() => setSelectedSkillData(null)} />}
    </ErrorBoundary>
  );
}

function CareerGoalModal({ twin, onClose, onSaved }) {
  const [form, setForm] = useState({
    targetRole: twin.careerGoal?.targetRole || '',
    targetTimeline: twin.careerGoal?.targetTimeline || '6 months',
    weeklyHoursAvailable: twin.careerGoal?.weeklyHoursAvailable || 10,
    careerInterests: twin.careerGoal?.careerInterests?.join(', ') || '',
    targetLocation: twin.careerGoal?.targetLocation || '',
    workPreference: twin.careerGoal?.workPreference || 'ANY',
    salaryExpectation: twin.careerGoal?.salaryExpectation || ''
  });
  const [saving, setSaving] = useState(false);

  const save = () => {
    if (!form.targetRole.trim()) { alert('Please enter a target role'); return; }
    setSaving(true);
    twinApi.setGoal({ ...form, weeklyHoursAvailable: Number(form.weeklyHoursAvailable) })
      .then(goal => onSaved(goal))
      .catch(e => alert(e.message))
      .finally(() => setSaving(false));
  };

  const inputStyle = { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', zIndex: 2000, padding: '20px' }}>
      <div style={{ background: 'white', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h3 style={{ margin: '0 0 20px', fontSize: '18px', color: '#0f172a' }}>Set Career Goal</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Target Role *</label>
            <input style={inputStyle} placeholder="e.g. Java Backend Developer" value={form.targetRole}
              onChange={e => setForm({ ...form, targetRole: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Timeline</label>
            <select style={inputStyle} value={form.targetTimeline} onChange={e => setForm({ ...form, targetTimeline: e.target.value })}>
              {['1 month', '3 months', '6 months', '1 year'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Weekly Hours Available</label>
            <input type="number" style={inputStyle} min="1" max="80" value={form.weeklyHoursAvailable}
              onChange={e => setForm({ ...form, weeklyHoursAvailable: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Career Interests (comma-separated)</label>
            <input style={inputStyle} placeholder="e.g. Microservices, Cloud, System Design"
              value={form.careerInterests} onChange={e => setForm({ ...form, careerInterests: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Target Location</label>
            <input style={inputStyle} placeholder="e.g. Bengaluru, Remote" value={form.targetLocation}
              onChange={e => setForm({ ...form, targetLocation: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Work Preference</label>
            <select style={inputStyle} value={form.workPreference} onChange={e => setForm({ ...form, workPreference: e.target.value })}>
              {['REMOTE', 'HYBRID', 'ON_SITE', 'ANY'].map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Salary Expectation</label>
            <input style={inputStyle} placeholder="e.g. ₹8-12 LPA" value={form.salaryExpectation}
              onChange={e => setForm({ ...form, salaryExpectation: e.target.value })} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
          <button onClick={save} disabled={saving}
            style={{ flex: 1, background: '#635bff', color: 'white', padding: '12px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 700, opacity: saving ? 0.6 : 1 }}>
            {saving ? 'Saving…' : 'Save Goal & Generate Roadmap'}
          </button>
          <button onClick={onClose}
            style={{ padding: '12px 20px', background: '#f1f5f9', color: '#475569', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 700 }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
