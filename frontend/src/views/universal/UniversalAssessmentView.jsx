import React, { useState, useEffect } from 'react';
import {
  Award, Clock, CheckCircle2, AlertCircle, HelpCircle, ArrowRight, ArrowLeft,
  ShieldCheck, RefreshCw, BarChart3, Layers, BookOpen, ChevronRight, Check, X,
  Sparkles, Lightbulb, Zap
} from 'lucide-react';
import { universalAssessmentApi, resumeIntelApi, branchesApi, intelligenceApi } from '../../api';

export default function UniversalAssessmentView({ onNavigate }) {
  const [examType, setExamType] = useState('UNIVERSAL_COMMON'); // UNIVERSAL_COMMON, BRANCH_TECHNICAL, RESUME_SPECIFIC
  const [selectedBranch, setSelectedBranch] = useState('CSE');
  const [examLength, setExamLength] = useState(30); // 10, 30, 60, 100
  const [branches, setBranches] = useState([]);
  const [resumeSkills, setResumeSkills] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState('');
  const [answerSubmitted, setAnswerSubmitted] = useState(false);
  const [answerResult, setAnswerResult] = useState(null);
  const [finalResult, setFinalResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(90);
  const [aiExplanation, setAiExplanation] = useState(null);
  const [loadingAiExplain, setLoadingAiExplain] = useState(false);

  useEffect(() => {
    loadBranchesAndClaims();
  }, []);

  useEffect(() => {
    let interval = null;
    if (activeSession && !answerSubmitted && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeSession, answerSubmitted, timeLeft]);

  const loadBranchesAndClaims = async () => {
    try {
      const bList = await branchesApi.all();
      setBranches(Array.isArray(bList) ? bList : []);
      const claims = await resumeIntelApi.claims();
      const safeClaims = Array.isArray(claims) ? claims : [];
      const skills = safeClaims.map(c => c.skill);
      setResumeSkills(skills);
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartExam = async () => {
    setLoading(true);
    setFinalResult(null);
    setAnswerSubmitted(false);
    setAnswerResult(null);
    setAiExplanation(null);
    try {
      const res = await universalAssessmentApi.start(
        examType,
        selectedBranch,
        examType === 'RESUME_SPECIFIC' ? resumeSkills.slice(0, 5) : null,
        examLength
      );
      setActiveSession(res);
      setCurrentQIndex(0);
      setSelectedOption('');
      setTimeLeft(res.questions[0]?.timeLimitSeconds || 90);
    } catch (err) {
      alert(err.message || 'Failed to start examination');
    } finally {
      setLoading(false);
    }
  };

  const handleExplainWithAi = async () => {
    if (!activeSession) return;
    const currentQ = activeSession.questions[currentQIndex];
    setLoadingAiExplain(true);
    try {
      const res = await intelligenceApi.explainQuestion(
        currentQ.questionCode,
        currentQ.prompt,
        currentQ.options,
        currentQ.correctAnswer,
        selectedOption
      );
      setAiExplanation(res.content);
    } catch (err) {
      setAiExplanation("Unable to generate AI explanation at this moment. " + err.message);
    } finally {
      setLoadingAiExplain(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!selectedOption || !activeSession) return;
    const currentQ = activeSession.questions[currentQIndex];
    setLoading(true);
    try {
      const res = await universalAssessmentApi.answer(
        activeSession.sessionCode,
        currentQ.questionCode,
        selectedOption,
        (currentQ.timeLimitSeconds || 90) - timeLeft
      );
      setAnswerResult(res);
      setAnswerSubmitted(true);
    } catch (err) {
      alert(err.message || 'Failed to submit answer');
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuestion = async () => {
    if (currentQIndex + 1 < activeSession.questions.length) {
      const nextIdx = currentQIndex + 1;
      setCurrentQIndex(nextIdx);
      setSelectedOption('');
      setAnswerSubmitted(false);
      setAnswerResult(null);
      setTimeLeft(activeSession.questions[nextIdx]?.timeLimitSeconds || 90);
    } else {
      // Finalize Assessment
      setLoading(true);
      try {
        const result = await universalAssessmentApi.submit(activeSession.sessionCode);
        setFinalResult(result);
        setActiveSession(null);
      } catch (err) {
        alert(err.message || 'Failed to finalize exam');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="view-container">
      {/* Back / Navigation Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <button
          onClick={() => {
            if (activeSession && !finalResult) {
              if (window.confirm("Are you sure you want to leave the active assessment? Your current question progress will not be submitted.")) {
                setActiveSession(null);
                onNavigate && onNavigate('resume-intelligence');
              }
            } else {
              onNavigate && onNavigate('resume-intelligence');
            }
          }}
          className="sb-btn-back"
          title="Return to Resume Intelligence to view extracted skills and claims"
        >
          <ArrowLeft style={{ width: '16px', height: '16px', color: '#2563EB' }} />
          <span>← Back to Resume Intelligence</span>
        </button>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => onNavigate && onNavigate('dashboard')}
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
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => onNavigate && onNavigate('coding-exam')}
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
            <span>Coding Lab →</span>
          </button>
        </div>
      </div>

      {/* Top Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0B1F3A 0%, #1e3a8a 100%)',
        borderRadius: '16px',
        padding: '24px 28px',
        color: 'white',
        marginBottom: '24px'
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
            NON-REPEATING QUESTION ENGINE
          </span>
          <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Universal Engineering Competency Assessment</span>
        </div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 8px 0' }}>
          Universal Engineering & Technical Competency Assessment
        </h1>
        <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', maxWidth: '800px' }}>
          Branch-neutral baseline testing, faculty-specific engineering examination, and resume-claimed skill verification. Powered by semantic question fingerprinting to guarantee no repeated questions.
        </p>
      </div>

      {/* Main Mode Selection (When no exam is active and no result is shown) */}
      {!activeSession && !finalResult && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0B1F3A', marginBottom: '16px' }}>
            Select Assessment Dimension
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            {/* Mode 1: Universal Common */}
            <div
              onClick={() => setExamType('UNIVERSAL_COMMON')}
              style={{
                border: `2px solid ${examType === 'UNIVERSAL_COMMON' ? '#2563EB' : '#e2e8f0'}`,
                background: examType === 'UNIVERSAL_COMMON' ? '#eff6ff' : '#f8fafc',
                borderRadius: '12px',
                padding: '20px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ background: '#dbeafe', color: '#1e40af', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                  BRANCH-NEUTRAL
                </span>
                <span style={{ fontSize: '12px', color: '#64748B' }}>12 Core Sections</span>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0B1F3A', margin: '0 0 8px 0' }}>
                Universal Engineering Common Exam
              </h3>
              <p style={{ fontSize: '12px', color: '#475569', margin: 0, lineHeight: 1.5 }}>
                Tests quantitative aptitude, logical reasoning, verbal clarity, data interpretation, basic engg math, digital literacy, ethics, and safety awareness across all engineering disciplines.
              </p>
            </div>

            {/* Mode 2: Branch Specific */}
            <div
              onClick={() => setExamType('BRANCH_TECHNICAL')}
              style={{
                border: `2px solid ${examType === 'BRANCH_TECHNICAL' ? '#2563EB' : '#e2e8f0'}`,
                background: examType === 'BRANCH_TECHNICAL' ? '#eff6ff' : '#f8fafc',
                borderRadius: '12px',
                padding: '20px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ background: '#fef3c7', color: '#92400e', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                  FACULTY SPECIFIC
                </span>
                <span style={{ fontSize: '12px', color: '#64748B' }}>Branch Question Bank</span>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0B1F3A', margin: '0 0 8px 0' }}>
                Branch-Specific Technical Exam
              </h3>
              <p style={{ fontSize: '12px', color: '#475569', margin: 0, lineHeight: 1.5 }}>
                Specialized technical questions for CSE, ECE, EEE, Mechanical, Civil, Chemical, Biotechnology, Aerospace, Automobile, and other engineering streams.
              </p>
            </div>

            {/* Mode 3: Resume Specific */}
            <div
              onClick={() => setExamType('RESUME_SPECIFIC')}
              style={{
                border: `2px solid ${examType === 'RESUME_SPECIFIC' ? '#2563EB' : '#e2e8f0'}`,
                background: examType === 'RESUME_SPECIFIC' ? '#eff6ff' : '#f8fafc',
                borderRadius: '12px',
                padding: '20px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ background: '#ecfdf5', color: '#065f46', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                  RESUME EVIDENCE
                </span>
                <span style={{ fontSize: '12px', color: '#64748B' }}>Your Extracted Skills</span>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0B1F3A', margin: '0 0 8px 0' }}>
                Resume-Claimed Skill Verification
              </h3>
              <p style={{ fontSize: '12px', color: '#475569', margin: 0, lineHeight: 1.5 }}>
                Directly validates skills claimed on your uploaded resume ({resumeSkills.slice(0, 3).join(', ') || 'Python, CAD, PLC, SQL'}).
              </p>
            </div>
          </div>

          {examType === 'BRANCH_TECHNICAL' && (
            <div style={{ marginBottom: '20px', background: '#f8fafc', padding: '16px', borderRadius: '10px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                Select Engineering Branch:
              </label>
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                style={{ width: '100%', maxWidth: '380px', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: 'white' }}
              >
                {branches.map(b => (
                  <option key={b.code} value={b.code}>{b.code} – {b.name} ({b.category})</option>
                ))}
              </select>
            </div>
          )}

          {/* Exam Length & Volume Selector */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
              Select Assessment Volume & Time Commitment:
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
              {[
                { count: 10, label: 'Quick Practice', time: '15 Mins', badge: 'Sprint' },
                { count: 30, label: 'Standard Exam', time: '45 Mins', badge: 'Balanced' },
                { count: 60, label: 'Comprehensive Exam', time: '90 Mins', badge: 'Thorough' },
                { count: 100, label: 'Advanced Mock Exam', time: '150 Mins', badge: 'Full Simulation' },
              ].map(opt => {
                const isSel = examLength === opt.count;
                return (
                  <div
                    key={opt.count}
                    onClick={() => setExamLength(opt.count)}
                    style={{
                      border: isSel ? '2px solid #3949AB' : '1px solid #E4E7EC',
                      background: isSel ? '#EEF2FF' : '#F8FAFC',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <strong style={{ fontSize: '14px', color: isSel ? '#3949AB' : '#101828' }}>{opt.count} Questions</strong>
                      <span style={{ fontSize: '10px', fontWeight: 700, background: isSel ? '#C7D2FE' : '#E2E8F0', color: isSel ? '#312E81' : '#475569', padding: '2px 5px', borderRadius: '4px' }}>
                        {opt.badge}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>
                      {opt.label} • {opt.time}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleStartExam}
            disabled={loading}
            style={{
              padding: '14px 28px',
              background: '#2563EB',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 800,
              fontSize: '15px',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <span>{loading ? 'Preparing Questions...' : 'Start Assessment'}</span>
            <ArrowRight style={{ width: '18px', height: '18px' }} />
          </button>
        </div>
      )}

      {/* Active Exam Session View */}
      {activeSession && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '28px', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
          {/* Progress & Timer Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#0B1F3A' }}>
                Question {currentQIndex + 1} of {activeSession.questions.length}
              </span>
              <span style={{ background: '#f1f5f9', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', color: '#475569', fontWeight: 600 }}>
                {activeSession.questions[currentQIndex]?.section.replace(/_/g, ' ')}
              </span>
              <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700 }}>
                {activeSession.questions[currentQIndex]?.difficulty}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: timeLeft < 20 ? '#dc2626' : '#2563EB', fontWeight: 700, fontSize: '14px' }}>
                <Clock style={{ width: '16px', height: '16px' }} />
                <span>{timeLeft}s</span>
              </div>
              <button
                onClick={() => {
                  if (window.confirm("Exit exam and return to Resume Intelligence? Your answers will not be recorded.")) {
                    setActiveSession(null);
                    onNavigate && onNavigate('resume-intelligence');
                  }
                }}
                style={{
                  padding: '6px 12px',
                  background: '#fee2e2',
                  color: '#b91c1c',
                  border: '1px solid #fecaca',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
                title="Exit exam and return to Resume Intelligence"
              >
                ← Exit Exam
              </button>
            </div>
          </div>

          {/* Question Prompt */}
          <div style={{ fontSize: '17px', fontWeight: 700, color: '#1e293b', marginBottom: '24px', lineHeight: 1.5 }}>
            {activeSession.questions[currentQIndex]?.prompt}
          </div>

          {/* Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
            {activeSession.questions[currentQIndex]?.options.map((opt, idx) => (
              <label
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px 18px',
                  borderRadius: '10px',
                  border: `2px solid ${selectedOption === opt ? '#2563EB' : '#e2e8f0'}`,
                  background: selectedOption === opt ? '#eff6ff' : 'white',
                  cursor: answerSubmitted ? 'default' : 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <input
                  type="radio"
                  name="quiz-option"
                  value={opt}
                  checked={selectedOption === opt}
                  disabled={answerSubmitted}
                  onChange={() => setSelectedOption(opt)}
                  style={{ accentColor: '#2563EB', width: '16px', height: '16px' }}
                />
                <span style={{ fontSize: '14px', color: '#1e293b', fontWeight: selectedOption === opt ? 600 : 400 }}>
                  {opt}
                </span>
              </label>
            ))}
          </div>

          {/* Explanation on Answer Submit */}
          {answerSubmitted && answerResult && (
            <div style={{
              background: answerResult.isCorrect ? '#f0fdf4' : '#fef2f2',
              border: `1px solid ${answerResult.isCorrect ? '#bbf7d0' : '#fecaca'}`,
              borderRadius: '10px',
              padding: '16px',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '14px', color: answerResult.isCorrect ? '#166534' : '#991b1b', marginBottom: '6px' }}>
                {answerResult.isCorrect ? <Check style={{ width: '18px', height: '18px' }} /> : <X style={{ width: '18px', height: '18px' }} />}
                <span>{answerResult.isCorrect ? 'Correct Answer!' : 'Incorrect'} (+{answerResult.scoreAwarded} pts)</span>
              </div>
              <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>
                <b>Explanation:</b> {answerResult.explanation}
              </p>

              <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={handleExplainWithAi}
                  disabled={loadingAiExplain}
                  style={{
                    background: 'white',
                    border: '1px solid #C7D2FE',
                    borderRadius: '6px',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#3949AB',
                    cursor: loadingAiExplain ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Sparkles style={{ width: '13px', height: '13px' }} />
                  {loadingAiExplain ? 'Generating Derivation...' : 'Explain in Deep Detail with AI'}
                </button>
              </div>

              {aiExplanation && (
                <div style={{
                  marginTop: '12px',
                  background: 'white',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  padding: '14px',
                  fontSize: '13px',
                  color: '#1E293B',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-line'
                }}>
                  <div style={{ fontWeight: 800, fontSize: '12px', color: '#0F766E', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Lightbulb style={{ width: '14px', height: '14px' }} /> SkillBridge Intelligence Deep Derivation:
                  </div>
                  {aiExplanation}
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            {!answerSubmitted ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={!selectedOption || loading}
                style={{
                  padding: '12px 24px',
                  background: selectedOption ? '#2563EB' : '#94a3b8',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: selectedOption ? 'pointer' : 'not-allowed'
                }}
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                disabled={loading}
                style={{
                  padding: '12px 24px',
                  background: '#0B1F3A',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>{currentQIndex + 1 === activeSession.questions.length ? 'Finish & See Report' : 'Next Question'}</span>
                <ChevronRight style={{ width: '18px', height: '18px' }} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Assessment Completed Results View */}
      {finalResult && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <Award style={{ width: '48px', height: '48px', color: '#10B981', margin: '0 auto 12px auto' }} />
            <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0B1F3A', margin: '0 0 6px 0' }}>
              Assessment Completed Successfully
            </h2>
            <span style={{ background: '#dcfce7', color: '#166534', padding: '4px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 700 }}>
              {finalResult.performanceTier}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>OVERALL SCORE</div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: '#2563EB', marginTop: '4px' }}>
                {Math.round(finalResult.overallPercentage)}%
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>ACCURACY</div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: '#10B981', marginTop: '4px' }}>
                {finalResult.correctAnswers} / {finalResult.totalQuestions}
              </div>
            </div>
          </div>

          {/* Section Breakdown */}
          <div style={{ marginBottom: '28px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0B1F3A', marginBottom: '14px' }}>
              Section Performance Breakdown
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Object.entries(finalResult.sectionScores || {}).map(([sec, score]) => (
                <div key={sec}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600, color: '#334155' }}>{sec.replace(/_/g, ' ')}</span>
                    <span style={{ fontWeight: 700, color: '#2563EB' }}>{Math.round(score)}%</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${score}%`, height: '100%', background: score >= 70 ? '#10B981' : score >= 50 ? '#F59E0B' : '#EF4444' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Navigation */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', borderTop: '1px solid #f1f5f9', paddingTop: '20px' }}>
            <button
              onClick={() => onNavigate && onNavigate('resume-intelligence')}
              style={{
                flex: 1,
                minWidth: '220px',
                padding: '12px 18px',
                background: '#10B981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 800,
                fontSize: '14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)'
              }}
            >
              <ArrowLeft style={{ width: '16px', height: '16px' }} />
              <span>← Back to Resume Intelligence</span>
            </button>
            <button
              onClick={() => onNavigate && onNavigate('skill-mastery')}
              style={{
                flex: 1,
                minWidth: '180px',
                padding: '12px',
                background: '#0B1F3A',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              View Skill Mastery Matrix
            </button>
            <button
              onClick={() => onNavigate && onNavigate('training')}
              style={{
                flex: 1,
                minWidth: '180px',
                padding: '12px',
                background: '#2563EB',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              Enter Full Skill Training
            </button>
            <button
              onClick={() => { setFinalResult(null); setActiveSession(null); }}
              style={{
                padding: '12px 18px',
                background: '#f1f5f9',
                color: '#475569',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              Take Another Exam
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
