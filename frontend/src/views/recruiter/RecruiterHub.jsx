import { useState, useEffect } from 'react';
import { dashboardApi, oppsApi, appsApi } from '../../api.js';
import { LoadingSpinner, EmptyState, ErrorBoundary, StatCard } from '../../components/SharedComponents.jsx';
import { Briefcase, Users, CheckCircle, TrendingUp, Eye, ChevronDown, ChevronUp } from 'lucide-react';

export default function RecruiterHub({ auth, onPostOpportunity }) {
  const [dashboard, setDashboard] = useState(null);
  const [myOpps, setMyOpps] = useState([]);
  const [selectedOpp, setSelectedOpp] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showPostModal, setShowPostModal] = useState(false);
  const [expandedOpp, setExpandedOpp] = useState(null);

  useEffect(() => {
    Promise.all([dashboardApi.recruiter(), oppsApi.myPosted()])
      .then(([d, opps]) => { setDashboard(d); setMyOpps(opps); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const viewApplicants = (opp) => {
    setSelectedOpp(opp);
    setApplicantsLoading(true);
    appsApi.forOpportunity(opp.id)
      .then(apps => setApplicants(apps))
      .catch(e => alert(e.message))
      .finally(() => setApplicantsLoading(false));
    setActiveTab('applicants');
  };

  const updateStatus = (appId, status) => {
    const note = status === 'SHORTLISTED' ? 'Shortlisted after AI screening review' : status === 'REJECTED' ? 'Not selected for this position' : null;
    appsApi.updateStatus(appId, status, note)
      .then(updated => setApplicants(prev => prev.map(a => a.id === updated.id ? updated : a)))
      .catch(e => alert(e.message));
  };

  const statusColor = { APPLIED: '#0284c7', UNDER_REVIEW: '#7c3aed', SHORTLISTED: '#f59e0b', INTERVIEW: '#8b5cf6', SELECTED: '#10b981', REJECTED: '#ef4444' };

  if (loading) return <LoadingSpinner message="Loading Recruiter Hub…" />;

  return (
    <ErrorBoundary>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg, #0ea5e9, #0284c7)', borderRadius: '20px', padding: '28px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#bae6fd', fontWeight: 800, letterSpacing: '1.5px', marginBottom: '8px' }}>
              RECRUITER INTELLIGENCE HUB
            </div>
            <h2 style={{ color: 'white', margin: '0 0 4px', fontSize: '24px', fontWeight: 800 }}>
              {dashboard?.name || auth.user}
            </h2>
            <p style={{ color: '#bae6fd', margin: 0, fontSize: '14px' }}>{dashboard?.company}</p>
          </div>
          <button onClick={() => setShowPostModal(true)}
            style={{ background: 'white', color: '#0284c7', padding: '12px 24px', borderRadius: '12px',
              border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: '14px' }}>
            + Post Opportunity
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <StatCard icon={<Briefcase size={20} />} name="Posted Roles" val={dashboard?.postedOpportunities ?? '—'} color="#0ea5e9" />
          <StatCard icon={<Users size={20} />} name="Total Applicants" val={dashboard?.totalApplicants ?? '—'} color="#7c3aed" />
          <StatCard icon={<TrendingUp size={20} />} name="Active Roles" val={dashboard?.activeRoles ?? '—'} color="#10b981" />
          <StatCard icon={<CheckCircle size={20} />} name="Selected" val={dashboard?.selectedCount ?? '—'} color="#f59e0b" />
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: 'white', padding: '6px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          {[
            { id: 'dashboard', label: '📋 My Postings' },
            { id: 'applicants', label: `👥 Applicants${selectedOpp ? ` — ${selectedOpp.title}` : ''}`, disabled: !selectedOpp }
          ].map(tab => (
            <button key={tab.id} onClick={() => !tab.disabled && setActiveTab(tab.id)} disabled={tab.disabled}
              style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', cursor: tab.disabled ? 'not-allowed' : 'pointer',
                fontWeight: 700, fontSize: '13px', opacity: tab.disabled ? 0.4 : 1,
                background: activeTab === tab.id ? '#0ea5e9' : 'transparent',
                color: activeTab === tab.id ? 'white' : '#475569', transition: 'all 0.2s ease' }}>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <div>
            {myOpps.length === 0 ? (
              <EmptyState icon="📋" title="No postings yet"
                subtitle="Post your first opportunity to start receiving AI-ranked applications."
                cta="Post Opportunity" onCta={() => setShowPostModal(true)} />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {myOpps.map(opp => (
                  <div key={opp.id} style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                    <div style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: '200px' }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap' }}>
                          <h4 style={{ margin: 0, fontSize: '16px', color: '#0f172a', fontWeight: 700 }}>{opp.title}</h4>
                          <span style={{ background: opp.status === 'OPEN' ? '#d1fae5' : '#f1f5f9', color: opp.status === 'OPEN' ? '#059669' : '#64748b',
                            padding: '2px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>{opp.status}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', fontSize: '13px', color: '#64748b', flexWrap: 'wrap' }}>
                          <span>📍 {opp.location} · {opp.mode}</span>
                          <span>💰 {opp.stipend || 'Not specified'}</span>
                          <span>👥 {opp.applicantCount} applicants</span>
                        </div>
                        <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {opp.requiredSkills.slice(0, 4).map((s, i) => (
                            <span key={i} style={{ background: '#eff6ff', color: '#1d4ed8', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>{s}</span>
                          ))}
                        </div>
                      </div>
                      <button onClick={() => viewApplicants(opp)}
                        style={{ background: '#0ea5e9', color: 'white', padding: '10px 18px', borderRadius: '10px',
                          border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <Eye size={15} /> View Applicants
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'applicants' && selectedOpp && (
          <div>
            <div style={{ background: '#eff6ff', borderRadius: '12px', padding: '14px', marginBottom: '20px', border: '1px solid #bfdbfe' }}>
              <span style={{ fontSize: '13px', color: '#1d4ed8' }}>
                Viewing applicants for: <b>{selectedOpp.title}</b> — {applicants.length} applications
              </span>
            </div>

            {applicantsLoading && <LoadingSpinner message="Loading applications…" />}

            {!applicantsLoading && applicants.length === 0 && (
              <EmptyState icon="👥" title="No applicants yet" subtitle="Applications will appear here as candidates apply." />
            )}

            {!applicantsLoading && applicants.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {applicants.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0)).map(app => (
                  <div key={app.id} style={{ background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                    <div style={{ padding: '18px', display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                      <div style={{
                        width: '44px', height: '44px', borderRadius: '50%', flexShrink: 0,
                        background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
                        display: 'grid', placeItems: 'center', color: 'white', fontWeight: 800, fontSize: '16px'
                      }}>
                        {app.student?.name?.charAt(0) || '?'}
                      </div>
                      <div style={{ flex: 1, minWidth: '180px' }}>
                        <div style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>{app.student?.name}</div>
                        <div style={{ fontSize: '13px', color: '#64748b' }}>{app.student?.email !== 'hidden' ? app.student?.email : 'Profile private'}</div>
                        <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{app.student?.organization}</div>
                        {app.applicantNotes && (
                          <div style={{ marginTop: '8px', background: '#f8fafc', borderRadius: '8px', padding: '8px', fontSize: '12px', color: '#334155', border: '1px solid #e2e8f0' }}>
                            "{app.applicantNotes}"
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
                        {app.matchScore && (
                          <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '22px', fontWeight: 800, color: app.matchScore >= 75 ? '#10b981' : app.matchScore >= 55 ? '#f59e0b' : '#ef4444' }}>
                              {app.matchScore}%
                            </div>
                            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Match ⚠️</div>
                          </div>
                        )}
                        <span style={{ background: statusColor[app.status] ? statusColor[app.status] + '20' : '#f1f5f9',
                          color: statusColor[app.status] || '#64748b', padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: 800 }}>
                          {app.status}
                        </span>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {['SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED'].filter(s => s !== app.status).map(s => (
                            <button key={s} onClick={() => updateStatus(app.id, s)}
                              style={{ background: s === 'SELECTED' ? '#d1fae5' : s === 'REJECTED' ? '#fee2e2' : '#eff6ff',
                                color: s === 'SELECTED' ? '#059669' : s === 'REJECTED' ? '#b91c1c' : '#1d4ed8',
                                padding: '4px 10px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: 700 }}>
                              → {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    {app.aiScreeningScore && (
                      <div style={{ background: '#f8fafc', padding: '12px 18px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '12px', color: '#64748b' }}>
                        <span>🤖 AI Score: <b style={{ color: '#7c3aed' }}>{app.aiScreeningScore}%</b> ⚠️ Estimated</span>
                        {app.recruiterNote && <span>📝 Note: {app.recruiterNote}</span>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {showPostModal && (
          <PostOppModal
            onClose={() => setShowPostModal(false)}
            onSuccess={(newOpp) => { setMyOpps(prev => [newOpp, ...prev]); setShowPostModal(false); }} />
        )}
      </div>
    </ErrorBoundary>
  );
}

function PostOppModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    title: '', company: '', type: 'INTERNSHIP', location: 'India', mode: 'Hybrid',
    description: '', stipend: '', experience: '', requiredSkills: '', preferredSkills: '', minSkillLevel: 60
  });
  const [saving, setSaving] = useState(false);

  const save = () => {
    if (!form.title.trim()) { alert('Role title is required'); return; }
    setSaving(true);
    oppsApi.create({
      ...form,
      requiredSkills: form.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
      preferredSkills: form.preferredSkills.split(',').map(s => s.trim()).filter(Boolean),
      minSkillLevel: Number(form.minSkillLevel)
    })
      .then(opp => onSuccess(opp))
      .catch(e => alert(e.message))
      .finally(() => setSaving(false));
  };

  const inputStyle = { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', zIndex: 2000, padding: '20px' }}>
      <div style={{ background: 'white', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h3 style={{ margin: '0 0 24px', fontSize: '18px', color: '#0f172a' }}>Post New Opportunity</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[
            { label: 'Role Title *', key: 'title', placeholder: 'e.g. Java Backend Developer Intern' },
            { label: 'Company', key: 'company', placeholder: 'Your company name' },
            { label: 'Location', key: 'location', placeholder: 'e.g. Bengaluru, Remote' },
            { label: 'Stipend / Package', key: 'stipend', placeholder: 'e.g. ₹25,000/month or ₹8 LPA' },
            { label: 'Experience Required', key: 'experience', placeholder: 'e.g. 0-1 Year, Fresher' },
          ].map(field => (
            <div key={field.key}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>{field.label}</label>
              <input style={inputStyle} placeholder={field.placeholder}
                value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} />
            </div>
          ))}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Type</label>
              <select style={inputStyle} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                {['INTERNSHIP', 'JOB', 'PROJECT', 'FDP', 'WORKSHOP'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Mode</label>
              <select style={inputStyle} value={form.mode} onChange={e => setForm({ ...form, mode: e.target.value })}>
                {['Hybrid', 'Remote', 'On-site'].map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Required Skills (comma-separated)</label>
            <input style={inputStyle} placeholder="e.g. Java, Spring Boot, SQL, Docker"
              value={form.requiredSkills} onChange={e => setForm({ ...form, requiredSkills: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Preferred Skills (optional)</label>
            <input style={inputStyle} placeholder="e.g. Kubernetes, Microservices, AWS"
              value={form.preferredSkills} onChange={e => setForm({ ...form, preferredSkills: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>
              Minimum Skill Level Required: {form.minSkillLevel}%
            </label>
            <input type="range" min="30" max="90" value={form.minSkillLevel}
              onChange={e => setForm({ ...form, minSkillLevel: Number(e.target.value) })}
              style={{ width: '100%', accentColor: '#0ea5e9' }} />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>Description</label>
            <textarea style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }} placeholder="Describe the role, team, and impact…"
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
          <button onClick={save} disabled={saving}
            style={{ flex: 1, background: '#0ea5e9', color: 'white', padding: '12px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 700, opacity: saving ? 0.6 : 1 }}>
            {saving ? 'Publishing…' : '🚀 Publish Opportunity'}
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
