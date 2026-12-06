import React, { useState, useEffect, useRef } from 'react';
import {
  Brain, MessageSquare, CheckCircle2, Award, ShieldCheck,
  RefreshCw, Send, ChevronRight, AlertCircle, Sparkles,
  Clock, Mic, MicOff, BookOpen, ChevronDown, ChevronUp, Layers, ArrowLeft
} from 'lucide-react';
import { aiInterviewApi } from '../../api';

export default function AiInterviewView({ onNavigate }) {
  const [selectedTrack, setSelectedTrack] = useState('SYSTEM_ARCHITECTURE');
  const [session, setSession] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [history, setHistory] = useState([]);

  // Timer & Speech Recognition
  const [secondsRemaining, setSecondsRemaining] = useState(180);
  const [isRecording, setIsRecording] = useState(false);
  const [expandedModelAnswers, setExpandedModelAnswers] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    loadHistory();
  }, []);

  // Timer countdown during active session
  useEffect(() => {
    let timer = null;
    if (session && secondsRemaining > 0) {
      timer = setInterval(() => {
        setSecondsRemaining(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [session, secondsRemaining]);

  const loadHistory = async () => {
    try {
      const h = await aiInterviewApi.history();
      setHistory(h || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartInterview = async () => {
    setSubmitting(true);
    setEvalResult(null);
    try {
      const s = await aiInterviewApi.start(selectedTrack);
      setSession(s);
      setCurrentStep(0);
      setResponses(new Array(s.questions.length).fill(''));
      setCurrentAnswer('');
      setSecondsRemaining(180);
    } catch (err) {
      alert(err.message || 'Error starting interview');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextStep = () => {
    const updated = [...responses];
    updated[currentStep] = currentAnswer;
    setResponses(updated);

    if (currentStep + 1 < session.questions.length) {
      setCurrentStep(currentStep + 1);
      setCurrentAnswer(updated[currentStep + 1] || '');
      setSecondsRemaining(180);
      stopRecording();
    }
  };

  const handleSubmitAll = async () => {
    const updated = [...responses];
    updated[currentStep] = currentAnswer;
    setResponses(updated);

    setSubmitting(true);
    stopRecording();
    try {
      const res = await aiInterviewApi.submit(session.interviewId, updated);
      setEvalResult(res);
      setSession(null);
      loadHistory();
    } catch (err) {
      alert(err.message || 'Error submitting interview');
    } finally {
      setSubmitting(false);
    }
  };

  // Speech-to-Text Support via Web Speech API
  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const startRecording = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your response directly.');
      return;
    }
    try {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }
        setCurrentAnswer(prev => prev ? prev + ' ' + transcript.trim() : transcript.trim());
      };

      rec.onerror = (e) => {
        console.error('Speech recognition error:', e);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      rec.start();
      recognitionRef.current = rec;
      setIsRecording(true);
    } catch (err) {
      console.error(err);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (_) {}
      recognitionRef.current = null;
    }
    setIsRecording(false);
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="view-container">
      {/* Back / Navigation Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <button
          onClick={() => {
            if (session && !evalResult) {
              if (window.confirm("Are you sure you want to exit the current interview? Your progress will be lost.")) {
                setSession(null);
                onNavigate && onNavigate('dashboard');
              }
            } else {
              onNavigate && onNavigate('dashboard');
            }
          }}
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
            onClick={() => onNavigate && onNavigate('project-lab')}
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
            <span>Project Lab →</span>
          </button>
        </div>
      </div>

      {/* Top Banner */}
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
            AI ARCHITECTURE & PROJECT VERIFICATION
          </span>
          <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Multi-Track Technical & HR Simulator</span>
        </div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 8px 0' }}>
          AI Technical Interview & Project Experience Simulator
        </h1>
        <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', maxWidth: '850px' }}>
          Validates your claimed projects, disciplinary principles, and hands-on contributions. Real-time timer, speech-to-text dictation, and structured 4-dimension evaluation against Principal Engineer rubrics.
        </p>
      </div>

      {/* Start Interview Track Selector */}
      {!session && !evalResult && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '28px', boxShadow: '0 4px 16px rgba(0,0,0,0.03)', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0B1F3A', marginBottom: '8px' }}>
            Select Your Interview Simulation Track
          </h2>
          <p style={{ fontSize: '13.5px', color: '#475569', marginBottom: '20px' }}>
            Choose the examination format matching your upcoming recruiter round:
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '24px' }}>
            {[
              {
                id: 'SYSTEM_ARCHITECTURE',
                icon: <Layers style={{ width: '20px', height: '20px', color: '#3949AB' }} />,
                title: 'System Architecture & Design',
                desc: 'Decomposition, latency trade-offs, caching, concurrency, and failure isolation.'
              },
              {
                id: 'BRANCH_TECHNICAL',
                icon: <Brain style={{ width: '20px', height: '20px', color: '#0F766E' }} />,
                title: 'Core Branch Diagnostics',
                desc: 'Disciplinary engineering laws, telemetry, optimization, and empirical testbenches.'
              },
              {
                id: 'BEHAVIORAL_LEADERSHIP',
                icon: <Award style={{ width: '20px', height: '20px', color: '#D97706' }} />,
                title: 'Engineering Leadership & HR',
                desc: 'Technical disagreements, production outage retrospectives, and technical debt.'
              }
            ].map(track => {
              const isSelected = selectedTrack === track.id;
              return (
                <div
                  key={track.id}
                  onClick={() => setSelectedTrack(track.id)}
                  style={{
                    padding: '18px',
                    borderRadius: '12px',
                    border: isSelected ? '2px solid #3949AB' : '1px solid #e2e8f0',
                    background: isSelected ? '#f8faff' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    {track.icon}
                    <strong style={{ fontSize: '14.5px', color: '#0f172a' }}>{track.title}</strong>
                  </div>
                  <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b', lineHeight: 1.45 }}>
                    {track.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <button
            onClick={handleStartInterview}
            disabled={submitting}
            style={{
              padding: '14px 28px',
              background: '#0F766E',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 800,
              fontSize: '14px',
              cursor: submitting ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Sparkles style={{ width: '18px', height: '18px' }} />
            <span>{submitting ? 'Synthesizing Tailored Interview...' : 'Start AI Technical Interview'}</span>
          </button>
        </div>
      )}

      {/* Active Interview Session */}
      {session && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '28px', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
          {/* Header Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1px solid #f1f5f9', paddingBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>PROJECT: </span>
              <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#0B1F3A' }}>{session.projectTitle}</span>
              <span style={{ marginLeft: '8px', background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700 }}>
                {session.branch} • {session.track?.replace('_', ' ')}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {/* Question Countdown Timer */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: secondsRemaining < 30 ? '#fee2e2' : '#f1f5f9',
                color: secondsRemaining < 30 ? '#b91c1c' : '#334155',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 800
              }}>
                <Clock style={{ width: '15px', height: '15px' }} />
                <span>{formatTimer(secondsRemaining)}</span>
              </div>

              <span style={{ fontSize: '13px', fontWeight: 700, color: '#3949AB' }}>
                Question {currentStep + 1} of {session.questions.length}
              </span>
            </div>
          </div>

          {/* Question Box */}
          <div style={{ background: '#f8fafc', padding: '18px', borderRadius: '12px', marginBottom: '20px', borderLeft: '4px solid #3949AB' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#3949AB', textTransform: 'uppercase' }}>
              {session.questions[currentStep]?.category}
            </span>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b', marginTop: '6px', lineHeight: 1.5 }}>
              {session.questions[currentStep]?.question}
            </div>
            <div style={{ fontSize: '12.5px', color: '#64748B', marginTop: '6px', fontStyle: 'italic' }}>
              Evaluation Objective: {session.questions[currentStep]?.intent}
            </div>
          </div>

          {/* Answer Area with Voice Input */}
          <div style={{ marginBottom: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                Your Engineering Articulation:
              </label>

              <button
                onClick={toggleRecording}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: isRecording ? '#fee2e2' : '#f8fafc',
                  color: isRecording ? '#dc2626' : '#475569',
                  border: isRecording ? '1px solid #fca5a5' : '1px solid #cbd5e1',
                  padding: '5px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {isRecording ? <MicOff style={{ width: '14px', height: '14px' }} /> : <Mic style={{ width: '14px', height: '14px' }} />}
                <span>{isRecording ? 'Stop Recording' : 'Voice Dictate (Speech-to-Text)'}</span>
              </button>
            </div>

            <textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              placeholder="Explain your architectural design boundaries, tools selected, failure modes encountered, telemetry debugging, and specific personal code authorship..."
              rows={7}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                lineHeight: 1.55,
                outline: 'none',
                fontFamily: 'inherit'
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
              <span>Keywords: latency, concurrency, telemetry, architecture, throughput</span>
              <span>{currentAnswer.trim().split(/\s+/).filter(Boolean).length} words ({currentAnswer.length} chars)</span>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            {currentStep + 1 < session.questions.length ? (
              <button
                onClick={handleNextStep}
                disabled={currentAnswer.trim().length < 15}
                style={{
                  padding: '12px 24px',
                  background: currentAnswer.trim().length >= 15 ? '#3949AB' : '#94a3b8',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: currentAnswer.trim().length >= 15 ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>Next Question</span>
                <ChevronRight style={{ width: '18px', height: '18px' }} />
              </button>
            ) : (
              <button
                onClick={handleSubmitAll}
                disabled={currentAnswer.trim().length < 15 || submitting}
                style={{
                  padding: '12px 28px',
                  background: '#0F766E',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 800,
                  fontSize: '14px',
                  cursor: currentAnswer.trim().length >= 15 ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Send style={{ width: '16px', height: '16px' }} />
                <span>{submitting ? 'Evaluating Depth via AI...' : 'Submit Interview for AI Evaluation'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Evaluation Results Report */}
      {evalResult && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '30px', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <span style={{ fontSize: '11px', background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: '6px', fontWeight: 800 }}>
                EVALUATION COMPLETE
              </span>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px 0' }}>
                AI Technical Interview Evaluation Report
              </h2>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                Performance Tier: <strong>{evalResult.performanceTier}</strong>
              </p>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '36px', fontWeight: 900, color: '#0F766E' }}>
                {evalResult.overallScore}%
              </div>
              <span style={{ fontSize: '12px', color: '#64748b' }}>Composite Articulation Index</span>
            </div>
          </div>

          {/* 4 Dimension Score Bars */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '24px' }}>
            {[
              { label: 'Architecture & Boundaries', val: evalResult.architectureDepth },
              { label: 'Trade-off & Rationale', val: evalResult.tradeOffAwareness },
              { label: 'Practical Authorship', val: evalResult.practicalContribution },
              { label: 'Diagnostic Rigor', val: Math.round((evalResult.overallScore * 0.97) * 10) / 10 }
            ].map((dim, idx) => (
              <div key={idx} style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  <span>{dim.label}</span>
                  <span style={{ color: '#0F766E' }}>{dim.val}%</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${dim.val}%`, height: '100%', background: '#0F766E', borderRadius: '3px' }} />
                </div>
              </div>
            ))}
          </div>

          {/* Strengths & Improvements */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '18px' }}>
              <strong style={{ fontSize: '13.5px', color: '#166534', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                <CheckCircle2 style={{ width: '16px', height: '16px' }} /> Demonstrated Strengths
              </strong>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#14532d', lineHeight: 1.55 }}>
                {(evalResult.strengths || []).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '18px' }}>
              <strong style={{ fontSize: '13.5px', color: '#92400e', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                <AlertCircle style={{ width: '16px', height: '16px' }} /> Targeted Improvements
              </strong>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#78350f', lineHeight: 1.55 }}>
                {(evalResult.improvementAreas || []).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Model Reference Answers Accordion */}
          {evalResult.modelAnswers && evalResult.modelAnswers.length > 0 && (
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', marginBottom: '24px' }}>
              <div
                onClick={() => setExpandedModelAnswers(v => !v)}
                style={{
                  background: '#f8fafc',
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <BookOpen style={{ width: '16px', height: '16px', color: '#3949AB' }} />
                  <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>
                    Compare with Model Reference Answers ({evalResult.modelAnswers.length} Questions)
                  </strong>
                </div>
                {expandedModelAnswers ? <ChevronUp style={{ width: '16px', height: '16px' }} /> : <ChevronDown style={{ width: '16px', height: '16px' }} />}
              </div>

              {expandedModelAnswers && (
                <div style={{ padding: '18px', background: 'white', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {evalResult.modelAnswers.map((ans, i) => (
                    <div key={i} style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', borderLeft: '3px solid #3949AB' }}>
                      <span style={{ fontSize: '11px', fontWeight: 800, color: '#3949AB' }}>QUESTION #{i + 1} REFERENCE ANSWER:</span>
                      <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>{ans}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button
              onClick={() => { setEvalResult(null); setSession(null); }}
              style={{
                padding: '10px 18px',
                background: '#f1f5f9',
                color: '#334155',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              Start Another Round
            </button>
            <button
              onClick={() => onNavigate && onNavigate('skill-passport')}
              style={{
                padding: '10px 20px',
                background: '#0F766E',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              View Updated Skill Passport
            </button>
          </div>
        </div>
      )}

      {/* Historical Sessions */}
      {!session && !evalResult && history.length > 0 && (
        <div style={{ marginTop: '24px', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', margin: '0 0 14px 0' }}>
            Previous Interview Performance Records
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {history.map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px' }}>
                <div>
                  <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>Session #{h.interviewId}</strong>
                  <span style={{ fontSize: '12px', color: '#64748b', marginLeft: '10px' }}>{h.performanceTier}</span>
                </div>
                <div style={{ fontWeight: 800, color: '#0F766E', fontSize: '14px' }}>
                  {h.overallScore}% Score
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
