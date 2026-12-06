import { useState, useEffect } from 'react';
import { analyticsApi } from '../../api.js';
import { LoadingSpinner, EmptyState, ErrorBoundary } from '../../components/SharedComponents.jsx';

export default function CohortAnalytics({ auth }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    analyticsApi.institution()
      .then(a => setAnalytics(a))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading institution analytics…" />;
  if (error) return <EmptyState icon="⚠️" title="Failed to load analytics" subtitle={error} />;
  if (!analytics) return null;

  const topSkills = analytics.topStudentSkills || [];
  const industryDemand = analytics.industryDemand || [];
  const maxDemand = Math.max(...industryDemand.map(d => d.demand), 1);
  const maxStudentCount = Math.max(...topSkills.map(s => s.count), 1);

  return (
    <ErrorBoundary>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg, #059669, #10b981)', borderRadius: '20px', padding: '28px', marginBottom: '24px' }}>
          <div style={{ fontSize: '11px', color: '#a7f3d0', fontWeight: 800, letterSpacing: '1.5px', marginBottom: '8px' }}>
            INSTITUTION INTELLIGENCE
          </div>
          <h2 style={{ color: 'white', margin: '0 0 4px', fontSize: '24px', fontWeight: 800 }}>
            Cohort Analytics Dashboard
          </h2>
          <p style={{ color: '#a7f3d0', margin: 0, fontSize: '14px' }}>
            Real-time skill intelligence, placement funnel, and curriculum gap analysis for your institution.
          </p>
        </div>

        {/* Top-level KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          {[
            { icon: '🎓', name: 'Total Students', val: analytics.totalStudents, color: '#059669' },
            { icon: '💼', name: 'Open Opportunities', val: analytics.totalOpportunities, color: '#0284c7' },
            { icon: '📊', name: 'Cohort Readiness Index', val: `${analytics.readinessIndex}%`, color: '#7c3aed', estimated: true },
            { icon: '🎯', name: 'Placement Rate', val: analytics.placementRate, color: '#f59e0b' },
            { icon: '⚠️', name: 'At-Risk Students', val: analytics.atRiskStudentCount, color: '#ef4444' },
          ].map((kpi, i) => (
            <div key={i} style={{ background: 'white', borderRadius: '14px', padding: '18px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div style={{ background: `${kpi.color}15`, padding: '10px', borderRadius: '10px', fontSize: '20px' }}>
                  {kpi.icon}
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {kpi.name}{kpi.estimated ? ' ⚠️' : ''}
                  </div>
                  <div style={{ fontSize: '22px', fontWeight: 800, color: kpi.color }}>{kpi.val}</div>
                  {kpi.estimated && <div style={{ fontSize: '10px', color: '#94a3b8' }}>Estimated</div>}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          {/* Student Skill Distribution */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '15px', color: '#0f172a', fontWeight: 800 }}>
              📈 Student Skill Distribution
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {topSkills.map((s, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '13px', color: '#334155' }}>
                    <span style={{ fontWeight: 700 }}>{s.skill}</span>
                    <span style={{ color: '#64748b' }}>{s.count} students · avg {s.avgLevel}%</span>
                  </div>
                  <div style={{ background: '#f1f5f9', borderRadius: '6px', height: '8px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: '6px',
                      background: `linear-gradient(90deg, #059669, #10b981)`,
                      width: `${(s.count / maxStudentCount) * 100}%`,
                      transition: 'width 0.6s ease'
                    }} />
                  </div>
                </div>
              ))}
              {topSkills.length === 0 && (
                <div style={{ fontSize: '13px', color: '#94a3b8', textAlign: 'center', padding: '20px' }}>
                  No skill data yet
                </div>
              )}
            </div>
          </div>

          {/* Industry Demand */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '15px', color: '#0f172a', fontWeight: 800 }}>
              🏭 Industry Skill Demand
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {industryDemand.map((d, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '13px', color: '#334155' }}>
                    <span style={{ fontWeight: 700 }}>{d.skill}</span>
                    <span style={{ color: '#64748b' }}>{d.demand} open roles</span>
                  </div>
                  <div style={{ background: '#f1f5f9', borderRadius: '6px', height: '8px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: '6px',
                      background: `linear-gradient(90deg, #0284c7, #0ea5e9)`,
                      width: `${(d.demand / maxDemand) * 100}%`,
                      transition: 'width 0.6s ease'
                    }} />
                  </div>
                </div>
              ))}
              {industryDemand.length === 0 && (
                <div style={{ fontSize: '13px', color: '#94a3b8', textAlign: 'center', padding: '20px' }}>
                  No industry data yet
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Curriculum Gaps + At-Risk */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Curriculum Gap Domains */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '15px', color: '#0f172a', fontWeight: 800 }}>
              ⚠️ Curriculum Gap Domains
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#64748b' }}>
              Skills in high industry demand but underrepresented in student profiles:
            </p>
            {analytics.skillGapDomains.map((domain, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px',
                background: '#fff1f2', borderRadius: '10px', border: '1px solid #fecdd3', marginBottom: '8px' }}>
                <span style={{ fontSize: '18px' }}>⚠️</span>
                <div>
                  <div style={{ fontWeight: 700, color: '#9f1239', fontSize: '14px' }}>{domain}</div>
                  <div style={{ fontSize: '12px', color: '#f43f5e' }}>High demand, low student coverage</div>
                </div>
              </div>
            ))}
          </div>

          {/* At-Risk Overview */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '15px', color: '#0f172a', fontWeight: 800 }}>
              🎯 Placement Intelligence
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ background: '#f0fdf4', borderRadius: '10px', padding: '14px', border: '1px solid #bbf7d0' }}>
                <div style={{ fontSize: '11px', color: '#059669', fontWeight: 800, marginBottom: '4px' }}>PLACEMENT RATE</div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#059669' }}>{analytics.placementRate}</div>
                <div style={{ fontSize: '12px', color: '#10b981' }}>Students who applied and received opportunities</div>
              </div>
              <div style={{ background: '#fff1f2', borderRadius: '10px', padding: '14px', border: '1px solid #fecdd3' }}>
                <div style={{ fontSize: '11px', color: '#b91c1c', fontWeight: 800, marginBottom: '4px' }}>AT-RISK STUDENTS</div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#ef4444' }}>{analytics.atRiskStudentCount}</div>
                <div style={{ fontSize: '12px', color: '#f43f5e' }}>Students with &lt;40% readiness or no skills added</div>
              </div>
              <div style={{ background: '#eff6ff', borderRadius: '10px', padding: '14px', border: '1px solid #bfdbfe' }}>
                <div style={{ fontSize: '11px', color: '#1d4ed8', fontWeight: 800, marginBottom: '4px' }}>COHORT READINESS INDEX ⚠️</div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#0284c7' }}>{analytics.readinessIndex}%</div>
                <div style={{ fontSize: '12px', color: '#0ea5e9' }}>Estimated average skill-readiness across cohort</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}
