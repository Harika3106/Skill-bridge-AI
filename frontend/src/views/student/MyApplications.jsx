import { useState, useEffect } from 'react';
import {
  Briefcase, Building2, CheckCircle2, Clock, AlertCircle,
  Search, Filter, ExternalLink, Calendar, MapPin, DollarSign,
  Sparkles, ShieldCheck, ChevronRight, Award, FileText, ArrowRight
} from 'lucide-react';
import { api } from '../../api.js';

export default function MyApplications({ onNavigateToOpp }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = () => {
    setLoading(true);
    api.get('/applications/me')
      .then(data => {
        setApplications(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to load applications');
        setLoading(false);
      });
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'Recent';
    try {
      return new Date(isoString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return 'Recent';
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toUpperCase()) {
      case 'SELECTED':
        return { label: 'Selected / Offer Extended', color: '#10B981', bg: '#D1FAE5', icon: <CheckCircle2 size={14} /> };
      case 'SHORTLISTED':
        return { label: 'Shortlisted for Interview', color: '#D97706', bg: '#FEF3C7', icon: <Award size={14} /> };
      case 'REJECTED':
        return { label: 'Application Closed', color: '#64748B', bg: '#F1F5F9', icon: <AlertCircle size={14} /> };
      case 'APPLIED':
      default:
        return { label: 'Application Submitted', color: '#2563EB', bg: '#EFF6FF', icon: <Clock size={14} /> };
    }
  };

  const safeApps = Array.isArray(applications) ? applications : [];

  const filteredApps = safeApps.filter(app => {
    const opp = app.opportunity || {};
    const matchesSearch = !searchQuery ||
      opp.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.company?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || app.status?.toUpperCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalApplied = safeApps.length;
  const totalShortlisted = safeApps.filter(a => a.status === 'SHORTLISTED').length;
  const totalSelected = safeApps.filter(a => a.status === 'SELECTED').length;
  const avgMatchScore = safeApps.length
    ? Math.round(safeApps.reduce((acc, a) => acc + (a.matchScore || 75), 0) / safeApps.length)
    : 0;

  return (
    <div className="sb-my-apps-view" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* ─── 1. PAGE HEADER ─── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#EFF6FF', color: '#2563EB', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
            <Briefcase size={14} />
            <span>STUDENT CAREER PORTAL • APPLICATION TRACKER</span>
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0F172A', margin: 0, fontFamily: 'var(--font-heading)' }}>
            My Applied Opportunities
          </h1>
          <p style={{ color: '#64748B', fontSize: '14px', marginTop: '4px', margin: 0 }}>
            Track the status of all your submitted job, internship, and project applications in real time.
          </p>
        </div>

        <button
          onClick={loadApplications}
          className="sb-btn-secondary-sm"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
        >
          <Clock size={14} />
          <span>Refresh Status</span>
        </button>
      </div>

      {/* ─── 2. SUMMARY METRICS BAR ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Submitted</div>
          <div style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>{totalApplied}</div>
          <div style={{ fontSize: '12px', color: '#2563EB', fontWeight: 600, marginTop: '4px' }}>Active Candidate Track</div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Shortlisted</div>
          <div style={{ fontSize: '32px', fontWeight: 800, color: '#D97706', marginTop: '4px' }}>{totalShortlisted}</div>
          <div style={{ fontSize: '12px', color: '#D97706', fontWeight: 600, marginTop: '4px' }}>Interview Ready</div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Offers Extended</div>
          <div style={{ fontSize: '32px', fontWeight: 800, color: '#10B981', marginTop: '4px' }}>{totalSelected}</div>
          <div style={{ fontSize: '12px', color: '#10B981', fontWeight: 600, marginTop: '4px' }}>Placements Confirmed</div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Avg Readiness Score</div>
          <div style={{ fontSize: '32px', fontWeight: 800, color: '#14B8A6', marginTop: '4px' }}>{avgMatchScore}%</div>
          <div style={{ fontSize: '12px', color: '#14B8A6', fontWeight: 600, marginTop: '4px' }}>Explainable Skill Signal</div>
        </div>
      </div>

      {/* ─── 3. FILTER & SEARCH CONTROLS ─── */}
      <div style={{ background: '#FFFFFF', padding: '16px 20px', borderRadius: '16px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        
        {/* Status Tabs */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: `All (${applications.length})` },
            { id: 'APPLIED', label: 'Applied' },
            { id: 'SHORTLISTED', label: 'Shortlisted' },
            { id: 'SELECTED', label: 'Selected' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              style={{
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                background: statusFilter === tab.id ? '#0F172A' : '#F1F5F9',
                color: statusFilter === tab.id ? '#FFFFFF' : '#475569',
                transition: 'all 0.15s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Box */}
        <div style={{ position: 'relative', minWidth: '260px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input
            type="text"
            placeholder="Search by job or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px 8px 36px',
              borderRadius: '10px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* ─── 4. APPLICATIONS LIST ─── */}
      {loading ? (
        <div style={{ padding: '60px', textAnchor: 'middle', textAlign: 'center', color: '#64748B' }}>
          <Clock size={28} className="sb-spin" style={{ marginBottom: '12px', color: '#2563EB' }} />
          <div>Fetching your submitted applications...</div>
        </div>
      ) : error ? (
        <div style={{ padding: '32px', background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '16px', color: '#991B1B' }}>
          <AlertCircle size={20} style={{ marginBottom: '8px' }} />
          <div style={{ fontWeight: 700 }}>Unable to load applications</div>
          <div style={{ fontSize: '13px', marginTop: '4px' }}>{error}</div>
        </div>
      ) : filteredApps.length === 0 ? (
        <div style={{ background: '#FFFFFF', padding: '60px 24px', borderRadius: '20px', border: '1px dashed #CBD5E1', textAlign: 'center' }}>
          <Briefcase size={44} style={{ color: '#94A3B8', marginBottom: '16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A', margin: '0 0 8px 0' }}>
            {searchQuery || statusFilter !== 'ALL' ? 'No applications match your filter' : 'No applications submitted yet'}
          </h3>
          <p style={{ color: '#64748B', fontSize: '14px', maxWidth: '440px', margin: '0 auto 20px auto' }}>
            {searchQuery || statusFilter !== 'ALL'
              ? 'Try changing your search keywords or status filter options.'
              : 'Browse open opportunities posted by recruiters and top industry partners to submit your first application.'}
          </p>
          {onNavigateToOpp && (
            <button
              onClick={onNavigateToOpp}
              className="sb-btn-primary-md"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '10px', background: '#2563EB', color: 'white', fontWeight: 700, border: 'none', cursor: 'pointer' }}
            >
              <span>Explore Open Opportunities</span>
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredApps.map(app => {
            const opp = app.opportunity || {};
            const badge = getStatusBadge(app.status);

            return (
              <div
                key={app.id}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1px solid #E2E8F0',
                  padding: '24px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  transition: 'all 0.2s ease'
                }}
              >
                {/* Top Row: Company & Title */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ flex: 1, minWidth: '260px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {opp.company || 'Tech Company'}
                      </span>
                      <span style={{ background: '#F1F5F9', color: '#475569', padding: '2px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>
                        {opp.type || 'INTERNSHIP'}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      {opp.title || 'Software Engineering Opportunity'}
                    </h3>
                  </div>

                  {/* Status Badge */}
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    background: badge.bg,
                    color: badge.color,
                    fontSize: '13px',
                    fontWeight: 700
                  }}>
                    {badge.icon}
                    <span>{badge.label}</span>
                  </div>
                </div>

                {/* Metadata Row */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', fontSize: '13px', color: '#475569', borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #F1F5F9', padding: '12px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={15} style={{ color: '#64748B' }} />
                    <span>Applied on <strong>{formatDate(app.appliedAt)}</strong></span>
                  </div>

                  {opp.stipend && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <DollarSign size={15} style={{ color: '#10B981' }} />
                      <span>{opp.stipend}</span>
                    </div>
                  )}

                  {opp.location && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={15} style={{ color: '#2563EB' }} />
                      <span>{opp.location} ({opp.mode || 'Hybrid'})</span>
                    </div>
                  )}

                  {app.matchScore && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Sparkles size={15} style={{ color: '#D97706' }} />
                      <span>Match Score: <strong>{app.matchScore}%</strong></span>
                    </div>
                  )}
                </div>

                {/* Required Skills */}
                {opp.requiredSkills && opp.requiredSkills.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>Matched Skills:</span>
                    {opp.requiredSkills.map((sk, idx) => (
                      <span key={idx} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '3px 10px', borderRadius: '6px', fontSize: '12px', color: '#0F172A', fontWeight: 600 }}>
                        {sk}
                      </span>
                    ))}
                  </div>
                )}

                {/* Applicant Notes or Recruiter Feedback */}
                {app.applicantNotes && (
                  <div style={{ background: '#F8FAFC', padding: '12px 16px', borderRadius: '10px', borderLeft: '3px solid #2563EB', fontSize: '13px', color: '#334155' }}>
                    <strong style={{ color: '#0F172A' }}>Your Application Note:</strong> "{app.applicantNotes}"
                  </div>
                )}

                {app.recruiterNote && (
                  <div style={{ background: '#FEF3C7', padding: '12px 16px', borderRadius: '10px', borderLeft: '3px solid #D97706', fontSize: '13px', color: '#92400E' }}>
                    <strong>Recruiter Note:</strong> "{app.recruiterNote}"
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
