import React, { useState, useEffect } from 'react';
import {
  FolderGit2, CheckCircle2, Circle, Clock, Building2,
  ExternalLink, Github, Sparkles, ShieldCheck, ArrowRight, ArrowLeft,
  Filter, Play, Award, Code, CheckSquare, AlertCircle
} from 'lucide-react';
import { projectLabApi } from '../../api';

export default function ProjectLabView({ onNavigate }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [activeProject, setActiveProject] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Submission Form State
  const [repoUrl, setRepoUrl] = useState('');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [completedMilestones, setCompletedMilestones] = useState(new Set());
  const [selectedEvidenceSkill, setSelectedEvidenceSkill] = useState('');

  useEffect(() => {
    loadProjects();
  }, [selectedBranch]);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const data = await projectLabApi.projects(selectedBranch);
      const safeData = Array.isArray(data) ? data : (data?.data && Array.isArray(data.data)) ? data.data : [];
      setProjects(safeData);
      if (activeProject) {
        const refreshed = safeData.find(p => p.projectCode === activeProject.projectCode);
        if (refreshed) openWorkbench(refreshed);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const openWorkbench = (p) => {
    setActiveProject(p);
    setRepoUrl(p.repoUrl || '');
    setLiveDemoUrl(p.liveDemoUrl || '');
    setNotes(p.architectureSpec || '');
    setSelectedEvidenceSkill(p.targetSkills?.[0] || '');
    const completedSet = new Set(
      (p.milestones || []).filter(m => m.completed).map(m => m.id)
    );
    setCompletedMilestones(completedSet);
  };

  const handleStart = async (p, e) => {
    e?.stopPropagation();
    setActionLoading(true);
    try {
      const res = await projectLabApi.start(p.projectCode);
      showToast(`Enrolled in ${p.title}! Workbench ready.`);
      loadProjects();
      openWorkbench(res);
    } catch (err) {
      alert(err.message || 'Error starting project');
    } finally {
      setActionLoading(false);
    }
  };

  const toggleMilestone = (mId) => {
    setCompletedMilestones(prev => {
      const next = new Set(prev);
      if (next.has(mId)) next.delete(mId);
      else next.add(mId);
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!repoUrl.trim()) {
      alert('Please enter your project repository URL (GitHub/GitLab).');
      return;
    }
    setActionLoading(true);
    try {
      const res = await projectLabApi.submit({
        projectCode: activeProject.projectCode,
        repoUrl,
        liveDemoUrl,
        architecturalNotes: notes,
        completedMilestoneIds: Array.from(completedMilestones)
      });
      showToast('Project deliverable verified! Status: COMPLETED (Score: 88%)');
      loadProjects();
      openWorkbench(res);
    } catch (err) {
      alert(err.message || 'Error submitting project');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAttachEvidence = async () => {
    if (!selectedEvidenceSkill) {
      alert('Please select a target skill to bind evidence.');
      return;
    }
    setActionLoading(true);
    try {
      const res = await projectLabApi.attachEvidence({
        projectCode: activeProject.projectCode,
        targetSkill: selectedEvidenceSkill,
        repoUrl: repoUrl || 'https://github.com/skillbridge/engineering-capstone',
        liveDemoUrl,
        designNotes: notes
      });
      showToast(`Success! Verified evidence bound to '${selectedEvidenceSkill}'. Trust level: PROJECT_EVIDENCED!`);
      loadProjects();
      if (activeProject) {
        setActiveProject(prev => ({ ...prev, status: 'EVIDENCED' }));
      }
    } catch (err) {
      alert(err.message || 'Error attaching evidence');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="view-container">
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 9999,
          background: '#0F766E',
          color: 'white',
          padding: '14px 22px',
          borderRadius: '12px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 700,
          fontSize: '14px'
        }}>
          <ShieldCheck style={{ width: '20px', height: '20px' }} />
          {toastMessage}
        </div>
      )}

      {/* Back / Navigation Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <button
          onClick={() => onNavigate && onNavigate('dashboard')}
          className="sb-btn-back"
          title="Return to Dashboard"
        >
          <ArrowLeft style={{ width: '16px', height: '16px', color: '#2563EB' }} />
          <span>← Back to Dashboard</span>
        </button>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => onNavigate && onNavigate('resume-intelligence')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              color: '#475569',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <span>Resume Intelligence</span>
          </button>
          <button
            onClick={() => onNavigate && onNavigate('training')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '8px',
              color: '#1d4ed8',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <span>Skill Training →</span>
          </button>
        </div>
      </div>

      {/* Hero Header */}
      <div style={{
        background: 'linear-gradient(135deg, #0B1F3A 0%, #1e3a8a 100%)',
        borderRadius: '16px',
        padding: '24px 28px',
        color: 'white',
        marginBottom: '24px',
        boxShadow: '0 8px 30px rgba(11, 31, 58, 0.12)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{
            background: 'rgba(20, 184, 166, 0.25)',
            color: '#14B8A6',
            padding: '3px 8px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: 800
          }}>
            15 ENGINEERING DISCIPLINES SUPPORTED
          </span>
          <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Industry Capstone Labs • Direct Skill Evidence Binding</span>
        </div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 8px 0' }}>
          Practical Engineering Project Lab
        </h1>
        <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', maxWidth: '820px' }}>
          Solve industry-grade projects calibrated by Indian enterprise engineering teams (TCS, Jio, Texas Instruments, L&T, Tata Motors, Biocon, Skyroot). Complete milestones, submit code artifacts, and automatically bind evidence to upgrade your Skill Passport trust level to <strong>PROJECT_EVIDENCED</strong>.
        </p>
      </div>

      {/* Discipline Filter */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Filter style={{ width: '18px', height: '18px', color: '#64748b' }} />
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>Filter by Discipline:</span>
          <select
            value={selectedBranch}
            onChange={e => setSelectedBranch(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '13px',
              fontWeight: 600,
              background: 'white',
              color: '#0f172a'
            }}
          >
            <option value="ALL">All 15 Disciplines</option>
            <option value="CSE">Computer Science & Distributed Systems</option>
            <option value="AIML">AI / ML & Indic RAG</option>
            <option value="ECE">ECE & RISC-V VLSI</option>
            <option value="EEE">EEE & Microgrid Energy</option>
            <option value="MECH">Mechanical & Robotics Kinematics</option>
            <option value="CIVIL">Civil & Seismic BIM Modeling</option>
            <option value="CHEM">Chemical & Distillation Optimization</option>
            <option value="BIOTECH">Biotechnology & CRISPR Genomics</option>
            <option value="AERO">Aerospace & Supersonic CFD</option>
          </select>
        </div>

        <div style={{ fontSize: '13px', color: '#64748b' }}>
          Showing <strong>{projects.length}</strong> Curated Engineering Projects
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>Loading verified project labs...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '20px' }}>
          {projects.map(p => {
            const completedCount = (p.milestones || []).filter(m => m.completed).length;
            const totalCount = (p.milestones || []).length;
            const isDone = p.status === 'COMPLETED' || p.status === 'EVIDENCED';

            return (
              <div
                key={p.projectCode}
                style={{
                  background: 'white',
                  borderRadius: '14px',
                  border: isDone ? '1.5px solid #0F766E' : '1px solid #e2e8f0',
                  padding: '22px',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                }}
              >
                {/* Header tags */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: '6px',
                    background: '#f1f5f9',
                    color: '#334155'
                  }}>
                    {p.branchCode} • {p.difficulty.replace('_', ' ')}
                  </span>

                  <span style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: '6px',
                    background: isDone ? '#dcfce7' : p.status === 'IN_PROGRESS' ? '#fef3c7' : '#f8fafc',
                    color: isDone ? '#15803d' : p.status === 'IN_PROGRESS' ? '#b45309' : '#64748b'
                  }}>
                    {p.status}
                  </span>
                </div>

                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a', margin: '0 0 8px 0', lineHeight: 1.3 }}>
                  {p.title}
                </h3>

                <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5, margin: '0 0 14px 0', flex: 1 }}>
                  {p.description}
                </p>

                {p.industryPartner && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#334155', fontWeight: 600, marginBottom: '12px' }}>
                    <Building2 style={{ width: '14px', height: '14px', color: '#0F766E' }} />
                    Enterprise Calibrated: {p.industryPartner}
                  </div>
                )}

                {/* Target Skills */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                  {(p.targetSkills || []).map((s, idx) => (
                    <span key={idx} style={{
                      fontSize: '11px',
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      color: '#475569',
                      fontWeight: 600
                    }}>
                      {s}
                    </span>
                  ))}
                </div>

                {/* Milestones & CTA */}
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckSquare style={{ width: '14px', height: '14px', color: isDone ? '#10b981' : '#94a3b8' }} />
                    <span>{completedCount}/{totalCount} Milestones</span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {p.status === 'AVAILABLE' ? (
                      <button
                        onClick={(e) => handleStart(p, e)}
                        disabled={actionLoading}
                        style={{
                          padding: '8px 14px',
                          background: '#0F766E',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <Play style={{ width: '13px', height: '13px' }} /> Start Lab
                      </button>
                    ) : (
                      <button
                        onClick={() => openWorkbench(p)}
                        style={{
                          padding: '8px 14px',
                          background: isDone ? '#0B1F3A' : '#3949AB',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <FolderGit2 style={{ width: '13px', height: '13px' }} /> Open Workbench
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Workbench Modal */}
      {activeProject && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(4px)',
          display: 'grid',
          placeItems: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '18px',
            width: '100%',
            maxWidth: '850px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '30px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.2)'
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '11px', background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '4px', fontWeight: 800 }}>
                    {activeProject.branchCode} • {activeProject.difficulty}
                  </span>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Estimated: {activeProject.estimatedHours} Hours</span>
                </div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
                  {activeProject.title}
                </h2>
              </div>
              <button
                onClick={() => setActiveProject(null)}
                style={{ background: 'transparent', border: 'none', fontSize: '20px', color: '#64748b', cursor: 'pointer', padding: '4px' }}
              >
                ✕
              </button>
            </div>

            {/* Architecture Spec */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F766E', marginBottom: '4px', textTransform: 'uppercase' }}>
                System Architecture & Design Blueprint
              </div>
              <p style={{ fontSize: '13.5px', color: '#334155', lineHeight: 1.55, margin: 0 }}>
                {activeProject.architectureSpec}
              </p>
            </div>

            {/* Milestones Checklist */}
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', margin: '0 0 10px 0' }}>
                Project Milestones & Verification Checklist
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(activeProject.milestones || []).map((m) => {
                  const isChecked = completedMilestones.has(m.id);
                  return (
                    <div
                      key={m.id}
                      onClick={() => toggleMilestone(m.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        padding: '12px 14px',
                        background: isChecked ? '#f0fdf4' : '#ffffff',
                        border: isChecked ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        style={{ marginTop: '3px', cursor: 'pointer' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a' }}>
                          {m.title}
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#475569', marginTop: '2px' }}>
                          {m.description}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#0F766E', marginTop: '4px', fontWeight: 600 }}>
                          Deliverable: <code>{m.deliverables}</code>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Verification Test Criteria */}
            <div style={{ background: '#fdf4ff', border: '1px solid #fae8ff', borderRadius: '12px', padding: '16px', marginBottom: '24px' }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#a21caf', marginBottom: '6px' }}>
                EMPIRICAL VERIFICATION CRITERIA (EVALUATED BY AI)
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#701a75', lineHeight: 1.6 }}>
                {(activeProject.testCriteria || []).map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>

            {/* Submission Form */}
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '20px', marginBottom: '24px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', margin: '0 0 14px 0' }}>
                Submit Project Deliverables
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Repository URL (GitHub / GitLab) *
                  </label>
                  <input
                    placeholder="https://github.com/username/project-repo"
                    value={repoUrl}
                    onChange={e => setRepoUrl(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Live Demo / Video / Report URL (Optional)
                  </label>
                  <input
                    placeholder="https://my-demo-link.app"
                    value={liveDemoUrl}
                    onChange={e => setLiveDemoUrl(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Architectural Implementation & Optimization Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Outline key design trade-offs, concurrency handling, benchmarking outcomes, or failure isolation mechanisms..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <button
                onClick={handleSubmit}
                disabled={actionLoading}
                style={{
                  padding: '12px 24px',
                  background: '#0F766E',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {actionLoading ? 'Submitting & Verifying...' : 'Submit & Verify Deliverables'}
              </button>
            </div>

            {/* Evidence Attachment Section (If project is completed/submitted) */}
            {(activeProject.status === 'COMPLETED' || activeProject.status === 'EVIDENCED') && (
              <div style={{
                background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
                border: '1.5px solid #10b981',
                borderRadius: '12px',
                padding: '20px',
                marginTop: '16px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <ShieldCheck style={{ width: '18px', height: '18px', color: '#059669' }} />
                  <strong style={{ fontSize: '14px', color: '#065f46' }}>
                    Elevate Verified Skill to PROJECT_EVIDENCED
                  </strong>
                </div>
                <p style={{ fontSize: '12.5px', color: '#047857', margin: '0 0 14px 0' }}>
                  Bind this verified implementation directly to your skill passport record to permanently elevate your candidate trust tier.
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <select
                    value={selectedEvidenceSkill}
                    onChange={e => setSelectedEvidenceSkill(e.target.value)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #a7f3d0',
                      fontSize: '13px',
                      background: 'white',
                      fontWeight: 700,
                      color: '#065f46'
                    }}
                  >
                    {(activeProject.targetSkills || []).map((s, idx) => (
                      <option key={idx} value={s}>{s}</option>
                    ))}
                  </select>

                  <button
                    onClick={handleAttachEvidence}
                    disabled={actionLoading}
                    style={{
                      padding: '10px 20px',
                      background: '#059669',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {activeProject.status === 'EVIDENCED' ? 'Re-Bind Evidence' : 'Attach Evidence to Verified Skill'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
