import { useState, useEffect } from 'react';
import { Briefcase, Clock, CheckCircle2, AlertCircle, Sparkles, Filter, ChevronRight } from 'lucide-react';
import { api } from '../../api';

export default function KanbanApplicationTracker() {
  const [apps, setApps] = useState([
    {
      id: 101,
      opportunityTitle: 'AI/ML Engineering Intern',
      company: 'TechNova Solutions',
      type: 'INTERNSHIP',
      appliedAt: '2026-09-20',
      status: 'SHORTLISTED',
      aiScore: 94,
      location: 'Bengaluru (Hybrid)'
    },
    {
      id: 102,
      opportunityTitle: 'Full Stack React Developer',
      company: 'DataCorp Labs',
      type: 'JOB',
      appliedAt: '2026-09-18',
      status: 'INTERVIEW',
      aiScore: 88,
      location: 'Remote'
    },
    {
      id: 103,
      opportunityTitle: 'Cloud Solutions Architect Trainee',
      company: 'AWS Partner Network',
      type: 'INTERNSHIP',
      appliedAt: '2026-09-22',
      status: 'APPLIED',
      aiScore: 82,
      location: 'Hyderabad'
    },
    {
      id: 104,
      opportunityTitle: 'Data Analyst & Visualization Associate',
      company: 'Infosys',
      type: 'JOB',
      appliedAt: '2026-09-15',
      status: 'ASSESSMENT',
      aiScore: 90,
      location: 'Pune'
    },
    {
      id: 105,
      opportunityTitle: 'Junior Data Scientist',
      company: 'Analytics Quotient',
      type: 'JOB',
      appliedAt: '2026-09-10',
      status: 'SELECTED',
      aiScore: 96,
      location: 'Bengaluru'
    }
  ]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/applications/me')
      .then(data => {
        if (Array.isArray(data) && data.length) {
          setApps(data.map((item, idx) => ({
            id: item.id || idx + 1,
            opportunityTitle: item.opportunity?.title || 'Opportunity Role',
            company: item.opportunity?.company || 'Company Partner',
            type: item.opportunity?.type || 'ROLE',
            appliedAt: item.appliedAt ? new Date(item.appliedAt).toISOString().split('T')[0] : '2026-09-24',
            status: item.status || 'APPLIED',
            aiScore: item.aiScreeningScore || 85,
            location: item.opportunity?.location || 'Remote'
          })));
        }
      })
      .catch(() => {});
  }, []);

  const columns = [
    { key: 'APPLIED', title: 'Applied', color: '#0369a1', bg: '#e0f2fe' },
    { key: 'SHORTLISTED', title: 'Shortlisted', color: '#065f46', bg: '#d1fae5' },
    { key: 'ASSESSMENT', title: 'Assessment', color: '#92400e', bg: '#fef3c7' },
    { key: 'INTERVIEW', title: 'Interview', color: '#5b21b6', bg: '#ede9fe' },
    { key: 'SELECTED', title: 'Selected / Hired', color: '#166534', bg: '#dcfce7' }
  ];

  const moveStatus = (appId, nextStatus) => {
    setApps(prev => prev.map(a => a.id === appId ? { ...a, status: nextStatus } : a));
    api.put(`/applications/${appId}/status`, { status: nextStatus }).catch(() => {});
  };

  return (
    <section className="content">
      {/* Kanban Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <span style={{ fontSize: '11px', fontWeight: 800, color: '#635bff', letterSpacing: '1px' }}>APPLICATION PIPELINE</span>
          <h2 style={{ margin: '4px 0 0', fontSize: '22px', fontWeight: 800, color: '#0f172a' }}>Kanban Application Tracker</h2>
        </div>
      </div>

      {/* Board Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', alignItems: 'flex-start' }}>
        {columns.map(col => {
          const colApps = apps.filter(a => a.status === col.key);
          return (
            <div 
              key={col.key}
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '16px',
                minHeight: '480px'
              }}
            >
              {/* Column Title Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>
                <span style={{ background: col.bg, color: col.color, padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 800 }}>
                  {col.title}
                </span>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#64748b' }}>{colApps.length}</span>
              </div>

              {/* Application Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {colApps.map(app => (
                  <div 
                    key={app.id}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: '12px',
                      padding: '14px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                    }}
                  >
                    <div style={{ fontSize: '10px', fontWeight: 800, color: '#635bff', letterSpacing: '0.8px', marginBottom: '4px' }}>
                      {app.type}
                    </div>

                    <strong style={{ fontSize: '13.5px', color: '#0f172a', display: 'block', lineHeight: 1.3 }}>
                      {app.opportunityTitle}
                    </strong>

                    <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px', fontWeight: 600 }}>
                      🏢 {app.company}
                    </div>

                    <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>
                      📍 {app.location} · {app.appliedAt}
                    </div>

                    {app.aiScore && (
                      <div style={{ marginTop: '10px', padding: '6px 10px', background: '#ecfdf5', borderRadius: '8px', fontSize: '11.5px', color: '#047857', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Sparkles style={{ width: '12px', height: '12px' }} /> AI Match: {app.aiScore}%
                      </div>
                    )}

                    {/* Quick Move Buttons */}
                    <div style={{ marginTop: '12px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0', display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                      {col.key === 'APPLIED' && (
                        <button onClick={() => moveStatus(app.id, 'SHORTLISTED')} style={{ fontSize: '11px', background: '#d1fae5', color: '#065f46', border: 'none', padding: '4px 8px', borderRadius: '6px', fontWeight: 700 }}>
                          Shortlist →
                        </button>
                      )}
                      {col.key === 'SHORTLISTED' && (
                        <button onClick={() => moveStatus(app.id, 'ASSESSMENT')} style={{ fontSize: '11px', background: '#fef3c7', color: '#92400e', border: 'none', padding: '4px 8px', borderRadius: '6px', fontWeight: 700 }}>
                          Assessment →
                        </button>
                      )}
                      {col.key === 'ASSESSMENT' && (
                        <button onClick={() => moveStatus(app.id, 'INTERVIEW')} style={{ fontSize: '11px', background: '#ede9fe', color: '#5b21b6', border: 'none', padding: '4px 8px', borderRadius: '6px', fontWeight: 700 }}>
                          Interview →
                        </button>
                      )}
                      {col.key === 'INTERVIEW' && (
                        <button onClick={() => moveStatus(app.id, 'SELECTED')} style={{ fontSize: '11px', background: '#dcfce7', color: '#166534', border: 'none', padding: '4px 8px', borderRadius: '6px', fontWeight: 700 }}>
                          Hire 🎉
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {colApps.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontSize: '12px' }}>
                    Empty Column
                  </div>
                )}
              </div>

            </div>
          );
        })}
      </div>
    </section>
  );
}
