import React, { useState, useEffect } from 'react';
import {
  GraduationCap, CheckCircle2, Play, BookOpen, Layers,
  Award, ArrowRight, ShieldCheck, RefreshCw, Sparkles, ChevronDown, ChevronUp,
  Code2, HelpCircle, Briefcase, Check, X, ArrowLeft, Send, ExternalLink, Lightbulb
} from 'lucide-react';
import { skillTrainingApi } from '../../api';

export default function FullSkillTrainingView({ onNavigate }) {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [expandedSkill, setExpandedSkill] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Interactive Module Runner state
  const [activeModalTrack, setActiveModalTrack] = useState(null);
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('theory'); // 'theory' | 'exercise' | 'test' | 'project'
  
  // Exercise submission state
  const [exerciseCode, setExerciseCode] = useState('');
  const [exerciseNotes, setExerciseNotes] = useState('');
  const [submittingExercise, setSubmittingExercise] = useState(false);
  const [exerciseFeedback, setExerciseFeedback] = useState(null);

  // Mini-test state
  const [testAnswers, setTestAnswers] = useState({});
  const [submittingTest, setSubmittingTest] = useState(false);
  const [testResult, setTestResult] = useState(null);

  // Saving module
  const [completingId, setCompletingId] = useState(null);

  useEffect(() => {
    loadTracks();
  }, []);

  const loadTracks = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await skillTrainingApi.tracks();
      const list = Array.isArray(data) ? data : (data?.data && Array.isArray(data.data)) ? data.data : [];
      setTracks(list);
      if (list && list.length > 0) {
        setExpandedSkill(list[0].skill);
      }
    } catch (e) {
      console.error(e);
      setLoadError(e.message || 'Failed to load skill training paths');
    } finally {
      setLoading(false);
    }
  };

  const openModuleRunner = (track, moduleIndex) => {
    setActiveModalTrack(track);
    setActiveModuleIndex(moduleIndex);
    setActiveTab('theory');
    setExerciseCode('');
    setExerciseNotes('');
    setExerciseFeedback(null);
    setTestAnswers({});
    setTestResult(null);
  };

  const closeModuleRunner = () => {
    setActiveModalTrack(null);
  };

  const activeModule = activeModalTrack?.modules?.[activeModuleIndex] || null;

  const handleCompleteModule = async (skill, moduleId) => {
    setCompletingId(moduleId);
    try {
      const updated = await skillTrainingApi.completeModule(skill, moduleId, 'Verified through interactive training walkthrough');
      setTracks(prev => prev.map(t => t.skill === skill ? updated : t));
      if (activeModalTrack && activeModalTrack.skill === skill) {
        setActiveModalTrack(updated);
      }
    } catch (err) {
      alert(err.message || 'Error updating module');
    } finally {
      setCompletingId(null);
    }
  };

  const handleSubmitExercise = async (e) => {
    e.preventDefault();
    if (!activeModalTrack || !activeModule) return;
    const ex = activeModule.exercises?.[0];
    const exerciseId = ex?.id || 'EX_1';
    
    setSubmittingExercise(true);
    setExerciseFeedback(null);
    try {
      const res = await skillTrainingApi.submitExercise(
        activeModalTrack.skill,
        activeModule.moduleId,
        exerciseId,
        exerciseCode,
        exerciseNotes
      );
      setExerciseFeedback(res);
      // Reload track to sync completion
      const updatedTracks = await skillTrainingApi.tracks();
      const safeUpdated = Array.isArray(updatedTracks) ? updatedTracks : (updatedTracks?.data && Array.isArray(updatedTracks.data)) ? updatedTracks.data : [];
      setTracks(safeUpdated);
      const updatedTrack = safeUpdated.find(t => t.skill === activeModalTrack.skill);
      if (updatedTrack) setActiveModalTrack(updatedTrack);
    } catch (err) {
      alert(err.message || 'Failed to evaluate exercise');
    } finally {
      setSubmittingExercise(false);
    }
  };

  const handleTestAnswerSelect = (qId, option) => {
    setTestAnswers(prev => ({ ...prev, [qId]: option }));
  };

  const handleSubmitMiniTest = async () => {
    if (!activeModalTrack || !activeModule) return;
    setSubmittingTest(true);
    setTestResult(null);
    try {
      const res = await skillTrainingApi.submitTest(
        activeModalTrack.skill,
        activeModule.moduleId,
        testAnswers
      );
      setTestResult(res);
      // Reload tracks
      const updatedTracks = await skillTrainingApi.tracks();
      const safeUpdated = Array.isArray(updatedTracks) ? updatedTracks : (updatedTracks?.data && Array.isArray(updatedTracks.data)) ? updatedTracks.data : [];
      setTracks(safeUpdated);
      const updatedTrack = safeUpdated.find(t => t.skill === activeModalTrack.skill);
      if (updatedTrack) setActiveModalTrack(updatedTrack);
    } catch (err) {
      alert(err.message || 'Failed to submit test');
    } finally {
      setSubmittingTest(false);
    }
  };

  const safeTracks = Array.isArray(tracks) ? tracks : (tracks?.data && Array.isArray(tracks.data)) ? tracks.data : [];

  const filteredTracks = safeTracks.filter(t => 
    t && t.skill && (
      t.skill.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.trackDepth || '').toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="view-container" style={{ padding: '24px 32px', maxWidth: '1200px', margin: '0 auto' }}>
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
            onClick={() => onNavigate && onNavigate('universal-assessment')}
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
            <span>Take Assessment →</span>
          </button>
        </div>
      </div>

      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #101828 0%, #1e293b 100%)',
        borderRadius: '16px',
        padding: '28px 32px',
        color: 'white',
        marginBottom: '24px',
        border: '1px solid #1e293b',
        boxShadow: '0 8px 32px rgba(16, 24, 40, 0.12)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <span style={{
            background: 'rgba(15, 118, 110, 0.3)',
            color: '#2dd4bf',
            padding: '4px 10px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: 800,
            letterSpacing: '0.5px'
          }}>
            END-TO-END SKILL TRAINING ENGINE
          </span>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
            Adaptive Curriculum for 100% of Claimed Engineering Skills
          </span>
        </div>
        <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 10px 0', letterSpacing: '-0.5px' }}>
          Skill Training & Practical Verification Pipeline
        </h1>
        <p style={{ margin: 0, fontSize: '14px', color: '#cbd5e1', maxWidth: '850px', lineHeight: 1.6 }}>
          Every engineering skill from your profile and resume is enrolled into a tailored learning pathway. 
          Complete theoretical lessons, interactive practical exercises, scored mini-tests, and capstone projects to elevate verified competency.
        </p>
      </div>

      {/* Search & Overview Stats */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <input
          type="text"
          placeholder="Filter training tracks by skill (e.g. Java, Python, CAD, PLC)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: '10px 16px',
            borderRadius: '8px',
            border: '1px solid #E4E7EC',
            background: '#F8FAFC',
            fontSize: '13px',
            color: '#101828',
            minWidth: '320px',
            outline: 'none'
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#64748B' }}>
          <span>Total Tracks: <strong style={{ color: '#101828' }}>{safeTracks.length}</strong></span>
          <span>•</span>
          <span>Ready for Re-Assessment: <strong style={{ color: '#0F766E' }}>{safeTracks.filter(t => t.isReadyForRetest).length}</strong></span>
          <button
            onClick={loadTracks}
            title="Refresh Training Tracks"
            style={{
              background: '#F8FAFC',
              border: '1px solid #E4E7EC',
              borderRadius: '6px',
              padding: '6px 10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: '#344054',
              fontSize: '12px'
            }}
          >
            <RefreshCw style={{ width: '13px', height: '13px' }} /> Refresh
          </button>
        </div>
      </div>

      {/* Content States */}
      {loading ? (
        <div style={{ padding: '60px', textAlign: 'center', color: '#64748B', background: 'white', borderRadius: '16px', border: '1px solid #E4E7EC' }}>
          <RefreshCw style={{ width: '32px', height: '32px', animation: 'spin 1s linear infinite', margin: '0 auto 12px auto', color: '#3949AB' }} />
          <div style={{ fontWeight: 600 }}>Synthesizing adaptive engineering curriculum...</div>
          <div style={{ fontSize: '12px', marginTop: '6px' }}>Calibrating theory, exercises, and assessments to candidate baseline.</div>
        </div>
      ) : loadError ? (
        <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '12px', padding: '24px', textAlign: 'center' }}>
          <div style={{ color: '#991B1B', fontWeight: 700, marginBottom: '8px' }}>Unable to load training tracks</div>
          <div style={{ color: '#7F1D1D', fontSize: '13px', marginBottom: '16px' }}>{loadError}</div>
          <button
            onClick={loadTracks}
            style={{ padding: '8px 18px', background: '#DC2626', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
          >
            Retry Loading
          </button>
        </div>
      ) : filteredTracks.length === 0 ? (
        <div style={{ background: 'white', borderRadius: '16px', padding: '40px', textAlign: 'center', border: '1px solid #E4E7EC' }}>
          <BookOpen style={{ width: '44px', height: '44px', color: '#94A3B8', margin: '0 auto 12px auto' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#101828' }}>No Active Training Tracks Matching Filter</h3>
          <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '440px', margin: '6px auto 16px auto' }}>
            Upload your resume or claim engineering skills to generate personalized learning modules.
          </p>
          <button
            onClick={() => onNavigate && onNavigate('resume-intelligence')}
            style={{ padding: '10px 20px', background: '#3949AB', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
          >
            Upload Resume / Add Skills
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredTracks.map((track) => {
            const isExpanded = expandedSkill === track.skill;
            const totalMod = Math.max(track.totalModules || 1, 1);
            const progressPercent = Math.min(100, Math.round(((track.completedCount || 0) / totalMod) * 100));

            return (
              <div
                key={track.skill}
                style={{
                  background: 'white',
                  borderRadius: '14px',
                  border: '1px solid #E4E7EC',
                  boxShadow: '0 2px 10px rgba(16, 24, 40, 0.04)',
                  overflow: 'hidden'
                }}
              >
                {/* Track Accordion Header */}
                <div
                  onClick={() => setExpandedSkill(isExpanded ? null : track.skill)}
                  style={{
                    padding: '20px 24px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    background: isExpanded ? '#F8FAFC' : 'white',
                    borderBottom: isExpanded ? '1px solid #E4E7EC' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '10px',
                      background: '#EEF2FF',
                      color: '#3949AB',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '14px'
                    }}>
                      {track.skill.slice(0, 2).toUpperCase()}
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '16px', fontWeight: 700, color: '#101828' }}>{track.skill}</span>
                        <span style={{ background: '#E0F2FE', color: '#0369A1', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700 }}>
                          {(track.trackDepth || 'FOUNDATION').replace(/_/g, ' ')}
                        </span>
                        {track.isReadyForRetest && (
                          <span style={{ background: '#CCFBF1', color: '#0F766E', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 800 }}>
                            RE-TEST ELIGIBLE
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '3px' }}>
                        Current Competency: <strong>{track.currentLevel}%</strong> • Target: <strong>{track.targetLevel}%</strong> • {track.completedCount} of {track.totalModules} Modules Verified
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ width: '130px', textAlign: 'right' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#3949AB', marginBottom: '4px' }}>
                        {progressPercent}% Complete
                      </div>
                      <div style={{ width: '100%', height: '6px', background: '#E4E7EC', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${progressPercent}%`, height: '100%', background: '#3949AB', transition: 'width 0.3s ease' }} />
                      </div>
                    </div>

                    {isExpanded ? <ChevronUp style={{ width: '20px', height: '20px', color: '#64748B' }} /> : <ChevronDown style={{ width: '20px', height: '20px', color: '#64748B' }} />}
                  </div>
                </div>

                {/* Track Details & Module Grid */}
                {isExpanded && (
                  <div style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#344054', margin: 0 }}>
                        Curated Learning Modules & Interactive Labs
                      </h4>

                      {track.isReadyForRetest && (
                        <button
                          onClick={() => onNavigate && onNavigate('universal-assessment')}
                          style={{
                            padding: '8px 16px',
                            background: '#0F766E',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: 800,
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <Sparkles style={{ width: '15px', height: '15px' }} />
                          <span>Start Non-Repeating Re-Assessment</span>
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {track.modules.map((m, mIdx) => (
                        <div
                          key={m.moduleId}
                          style={{
                            border: `1px solid ${m.isCompleted ? '#A7F3D0' : '#E4E7EC'}`,
                            background: m.isCompleted ? '#F0FDF4' : '#F8FAFC',
                            borderRadius: '10px',
                            padding: '16px 20px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '12px'
                          }}
                        >
                          <div style={{ flex: '1 1 340px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                              <span style={{
                                background: m.isCompleted ? '#0F766E' : '#101828',
                                color: 'white',
                                width: '22px',
                                height: '22px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '11px',
                                fontWeight: 700
                              }}>
                                {mIdx + 1}
                              </span>
                              <span style={{ fontSize: '14px', fontWeight: 700, color: '#101828' }}>
                                {m.title}
                              </span>
                              <span style={{ background: '#E2E8F0', color: '#475569', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 700 }}>
                                {m.level}
                              </span>
                            </div>
                            <p style={{ fontSize: '13px', color: '#64748B', margin: 0, lineHeight: 1.4, maxWidth: '650px' }}>
                              {m.theoryContent?.slice(0, 140)}...
                            </p>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {m.isCompleted ? (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#0F766E', fontWeight: 700, fontSize: '12px' }}>
                                <CheckCircle2 style={{ width: '16px', height: '16px' }} /> Verified Complete
                              </span>
                            ) : null}

                            <button
                              onClick={() => openModuleRunner(track, mIdx)}
                              style={{
                                padding: '8px 14px',
                                background: m.isCompleted ? '#F1F5F9' : '#3949AB',
                                color: m.isCompleted ? '#334155' : 'white',
                                border: '1px solid',
                                borderColor: m.isCompleted ? '#CBD5E1' : '#3949AB',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                              }}
                            >
                              <Play style={{ width: '13px', height: '13px' }} />
                              {m.isCompleted ? 'Review Lab' : 'Start Interactive Lab'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ─── Interactive Module Runner Modal / Drawer ─── */}
      {activeModalTrack && activeModule && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(16, 24, 40, 0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '900px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 20px 48px rgba(0,0,0,0.25)',
            border: '1px solid #E4E7EC'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '20px 24px',
              background: '#101828',
              color: 'white',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <div style={{ fontSize: '11px', color: '#94A3B8', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.5px' }}>
                  {activeModalTrack.skill} • MODULE {activeModuleIndex + 1} OF {activeModalTrack.modules.length}
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '4px 0 0 0', color: 'white' }}>
                  {activeModule.title}
                </h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{
                  background: activeModule.isCompleted ? '#CCFBF1' : '#334155',
                  color: activeModule.isCompleted ? '#0F766E' : '#E2E8F0',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: '6px'
                }}>
                  {activeModule.isCompleted ? 'VERIFIED COMPLETE' : 'IN PROGRESS'}
                </span>
                <button
                  onClick={closeModuleRunner}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    padding: '4px'
                  }}
                >
                  <X style={{ width: '22px', height: '22px' }} />
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div style={{
              display: 'flex',
              borderBottom: '1px solid #E4E7EC',
              background: '#F8FAFC',
              padding: '0 24px'
            }}>
              {[
                { id: 'theory', label: '1. Lesson Theory', icon: BookOpen },
                { id: 'exercise', label: '2. Practical Exercise', icon: Code2 },
                { id: 'test', label: '3. Mini-Test', icon: HelpCircle },
                { id: 'project', label: '4. Capstone Project', icon: Briefcase }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      padding: '12px 18px',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: isActive ? '3px solid #3949AB' : '3px solid transparent',
                      color: isActive ? '#3949AB' : '#64748B',
                      fontWeight: isActive ? 800 : 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <Icon style={{ width: '16px', height: '16px' }} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Modal Body */}
            <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
              {/* TAB 1: THEORY */}
              {activeTab === 'theory' && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                    <Lightbulb style={{ width: '18px', height: '18px', color: '#0F766E' }} />
                    <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#101828' }}>
                      Engineering Principles & Theoretical Deep Dive
                    </h4>
                  </div>

                  <div style={{
                    background: '#F8FAFC',
                    border: '1px solid #E4E7EC',
                    borderRadius: '10px',
                    padding: '20px',
                    fontSize: '14px',
                    color: '#344054',
                    lineHeight: 1.7,
                    whiteSpace: 'pre-line',
                    marginBottom: '20px'
                  }}>
                    {activeModule.theoryContent}
                  </div>

                  <div style={{ background: '#EEF2FF', border: '1px solid #C7D2FE', borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#3949AB', textTransform: 'uppercase', marginBottom: '4px' }}>
                      Core Practical Competency
                    </div>
                    <div style={{ fontSize: '13px', color: '#1E1B4B' }}>
                      {activeModule.practicalTask}
                    </div>
                  </div>

                  {activeModule.practiceCodeOrSolution && (
                    <div style={{ background: '#101828', borderRadius: '8px', padding: '16px', color: '#F8FAFC' }}>
                      <div style={{ fontSize: '11px', color: '#94A3B8', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 700 }}>
                        Reference Code / Solution Pattern
                      </div>
                      <pre style={{ margin: 0, fontSize: '12px', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                        {activeModule.practiceCodeOrSolution}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: PRACTICAL EXERCISE */}
              {activeTab === 'exercise' && (
                <div>
                  {activeModule.exercises && activeModule.exercises.length > 0 ? (
                    activeModule.exercises.map((ex, exIdx) => (
                      <div key={ex.id || exIdx}>
                        <div style={{ background: '#F8FAFC', border: '1px solid #E4E7EC', borderRadius: '10px', padding: '18px', marginBottom: '16px' }}>
                          <div style={{ fontSize: '11px', fontWeight: 800, color: '#0F766E', textTransform: 'uppercase', marginBottom: '6px' }}>
                            Exercise Task #{exIdx + 1}
                          </div>
                          <div style={{ fontSize: '14px', fontWeight: 600, color: '#101828', marginBottom: '8px' }}>
                            {ex.prompt}
                          </div>
                          {ex.hints && (
                            <div style={{ fontSize: '12px', color: '#64748B', fontStyle: 'italic' }}>
                              💡 Hint: {ex.hints}
                            </div>
                          )}
                        </div>

                        <form onSubmit={handleSubmitExercise}>
                          <div style={{ marginBottom: '14px' }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#344054', marginBottom: '6px' }}>
                              Your Code or Technical Solution:
                            </label>
                            <textarea
                              rows={8}
                              value={exerciseCode}
                              onChange={(e) => setExerciseCode(e.target.value)}
                              placeholder={ex.starterCode || "Write your solution here..."}
                              style={{
                                width: '100%',
                                padding: '12px',
                                fontFamily: 'monospace',
                                fontSize: '13px',
                                borderRadius: '8px',
                                border: '1px solid #CBD5E1',
                                background: '#0F172A',
                                color: '#F8FAFC',
                                outline: 'none'
                              }}
                            />
                          </div>

                          <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#344054', marginBottom: '6px' }}>
                              Execution Notes & Assumptions (Optional):
                            </label>
                            <input
                              type="text"
                              value={exerciseNotes}
                              onChange={(e) => setExerciseNotes(e.target.value)}
                              placeholder="e.g. Tested on Python 3.11 with boundary conditions"
                              style={{
                                width: '100%',
                                padding: '10px 14px',
                                fontSize: '13px',
                                borderRadius: '8px',
                                border: '1px solid #E4E7EC',
                                outline: 'none'
                              }}
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={submittingExercise || !exerciseCode.trim()}
                            style={{
                              padding: '10px 20px',
                              background: submittingExercise || !exerciseCode.trim() ? '#94A3B8' : '#3949AB',
                              color: 'white',
                              border: 'none',
                              borderRadius: '8px',
                              fontWeight: 700,
                              fontSize: '13px',
                              cursor: submittingExercise || !exerciseCode.trim() ? 'not-allowed' : 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                          >
                            <Send style={{ width: '14px', height: '14px' }} />
                            {submittingExercise ? 'Evaluating Exercise...' : 'Submit Practical Exercise'}
                          </button>
                        </form>

                        {/* Exercise Feedback */}
                        {exerciseFeedback && (
                          <div style={{
                            marginTop: '20px',
                            background: exerciseFeedback.passed ? '#F0FDF4' : '#FEF2F2',
                            border: `1px solid ${exerciseFeedback.passed ? '#86EFAC' : '#FCA5A5'}`,
                            borderRadius: '10px',
                            padding: '16px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                              {exerciseFeedback.passed ? (
                                <CheckCircle2 style={{ width: '18px', height: '18px', color: '#16A34A' }} />
                              ) : (
                                <X style={{ width: '18px', height: '18px', color: '#DC2626' }} />
                              )}
                              <span style={{ fontWeight: 800, fontSize: '14px', color: exerciseFeedback.passed ? '#15803D' : '#991B1B' }}>
                                Score: {exerciseFeedback.score}% — {exerciseFeedback.passed ? 'PASSED' : 'RETRY NEEDED'}
                              </span>
                            </div>
                            <div style={{ fontSize: '13px', color: '#334155' }}>
                              {exerciseFeedback.feedback}
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div style={{ textAlign: 'center', padding: '30px', color: '#64748B' }}>
                      No separate coding exercise defined for this module. Refer to practical task in Lesson Theory.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: MINI-TEST */}
              {activeTab === 'test' && (
                <div>
                  {activeModule.miniTest && activeModule.miniTest.length > 0 ? (
                    <div>
                      <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '16px' }}>
                        Answer all questions to verify module comprehension. Scoring 70%+ recalculates your verified skill mastery.
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {activeModule.miniTest.map((q, qIdx) => (
                          <div key={q.id || qIdx} style={{ background: '#F8FAFC', border: '1px solid #E4E7EC', borderRadius: '10px', padding: '18px' }}>
                            <div style={{ fontSize: '14px', fontWeight: 700, color: '#101828', marginBottom: '12px' }}>
                              Q{qIdx + 1}. {q.prompt}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {(q.options || []).map((opt, optIdx) => {
                                const isSelected = testAnswers[q.id] === opt;
                                return (
                                  <label
                                    key={optIdx}
                                    onClick={() => handleTestAnswerSelect(q.id, opt)}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '10px',
                                      padding: '10px 14px',
                                      borderRadius: '8px',
                                      border: isSelected ? '1px solid #3949AB' : '1px solid #E4E7EC',
                                      background: isSelected ? '#EEF2FF' : 'white',
                                      cursor: 'pointer',
                                      fontSize: '13px',
                                      color: '#344054'
                                    }}
                                  >
                                    <input
                                      type="radio"
                                      name={`q_${q.id}`}
                                      checked={isSelected}
                                      onChange={() => handleTestAnswerSelect(q.id, opt)}
                                      style={{ accentColor: '#3949AB' }}
                                    />
                                    <span>{opt}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div style={{ marginTop: '20px' }}>
                        <button
                          onClick={handleSubmitMiniTest}
                          disabled={submittingTest || Object.keys(testAnswers).length < activeModule.miniTest.length}
                          style={{
                            padding: '10px 20px',
                            background: submittingTest || Object.keys(testAnswers).length < activeModule.miniTest.length ? '#94A3B8' : '#0F766E',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: 700,
                            fontSize: '13px',
                            cursor: submittingTest || Object.keys(testAnswers).length < activeModule.miniTest.length ? 'not-allowed' : 'pointer'
                          }}
                        >
                          {submittingTest ? 'Scoring Assessment...' : 'Submit & Score Mini-Test'}
                        </button>
                      </div>

                      {/* Test Result Feedback */}
                      {testResult && (
                        <div style={{
                          marginTop: '20px',
                          background: testResult.passed ? '#F0FDF4' : '#FEF2F2',
                          border: `1px solid ${testResult.passed ? '#86EFAC' : '#FCA5A5'}`,
                          borderRadius: '10px',
                          padding: '18px'
                        }}>
                          <div style={{ fontSize: '16px', fontWeight: 800, color: testResult.passed ? '#15803D' : '#991B1B', marginBottom: '8px' }}>
                            Assessment Result: {testResult.score}% ({testResult.passed ? 'PASSED' : 'NEEDS IMPROVEMENT'})
                          </div>
                          <div style={{ fontSize: '13px', color: '#334155', marginBottom: '12px' }}>
                            Updated Verified Mastery: <strong>{testResult.updatedMastery}%</strong>
                          </div>
                          {testResult.review && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {testResult.review.map((r, rIdx) => (
                                <div key={rIdx} style={{ fontSize: '12px', color: '#475569', background: 'white', padding: '10px', borderRadius: '6px' }}>
                                  <strong>Q{rIdx + 1}:</strong> {r.isCorrect ? '✅ Correct' : `❌ Incorrect (Correct: ${r.correctAnswer})`} — {r.explanation}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '30px', color: '#64748B' }}>
                      No multiple-choice mini-test configured for this module.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: CAPSTONE PROJECT */}
              {activeTab === 'project' && (
                <div>
                  {activeModule.project ? (
                    <div>
                      <div style={{ background: '#F8FAFC', border: '1px solid #E4E7EC', borderRadius: '10px', padding: '20px', marginBottom: '18px' }}>
                        <div style={{ fontSize: '11px', fontWeight: 800, color: '#3949AB', textTransform: 'uppercase', marginBottom: '6px' }}>
                          Real-World Engineering Capstone Task
                        </div>
                        <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#101828', margin: '0 0 10px 0' }}>
                          {activeModule.project.title}
                        </h4>
                        <p style={{ fontSize: '13px', color: '#344054', lineHeight: 1.6, margin: 0 }}>
                          {activeModule.project.description}
                        </p>
                      </div>

                      {activeModule.project.deliverables && (
                        <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '10px', padding: '16px', marginBottom: '18px' }}>
                          <div style={{ fontSize: '12px', fontWeight: 800, color: '#166534', textTransform: 'uppercase', marginBottom: '6px' }}>
                            Key Deliverables
                          </div>
                          <div style={{ fontSize: '13px', color: '#14532D' }}>
                            {activeModule.project.deliverables}
                          </div>
                        </div>
                      )}

                      {activeModule.project.rubric && (
                        <div style={{ background: 'white', border: '1px solid #E4E7EC', borderRadius: '10px', padding: '16px', marginBottom: '18px' }}>
                          <div style={{ fontSize: '12px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>
                            Evaluation Rubric
                          </div>
                          <div style={{ fontSize: '13px', color: '#334155' }}>
                            {activeModule.project.rubric}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '30px', color: '#64748B' }}>
                      No separate capstone project required for this module.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer Controls */}
            <div style={{
              padding: '16px 24px',
              borderTop: '1px solid #E4E7EC',
              background: '#F8FAFC',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  disabled={activeModuleIndex === 0}
                  onClick={() => openModuleRunner(activeModalTrack, activeModuleIndex - 1)}
                  style={{
                    padding: '8px 14px',
                    background: 'white',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: activeModuleIndex === 0 ? '#94A3B8' : '#334155',
                    cursor: activeModuleIndex === 0 ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <ArrowLeft style={{ width: '13px', height: '13px' }} /> Previous Lesson
                </button>

                <button
                  disabled={activeModuleIndex >= (activeModalTrack.modules.length - 1)}
                  onClick={() => openModuleRunner(activeModalTrack, activeModuleIndex + 1)}
                  style={{
                    padding: '8px 14px',
                    background: 'white',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: activeModuleIndex >= (activeModalTrack.modules.length - 1) ? '#94A3B8' : '#334155',
                    cursor: activeModuleIndex >= (activeModalTrack.modules.length - 1) ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  Next Lesson <ArrowRight style={{ width: '13px', height: '13px' }} />
                </button>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => handleCompleteModule(activeModalTrack.skill, activeModule.moduleId)}
                  disabled={completingId === activeModule.moduleId || activeModule.isCompleted}
                  style={{
                    padding: '9px 18px',
                    background: activeModule.isCompleted ? '#E2E8F0' : '#0F766E',
                    color: activeModule.isCompleted ? '#64748B' : 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 800,
                    fontSize: '13px',
                    cursor: activeModule.isCompleted ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Check style={{ width: '15px', height: '15px' }} />
                  {completingId === activeModule.moduleId ? 'Saving Progress...' : activeModule.isCompleted ? 'Module Completed' : 'Complete Module'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
