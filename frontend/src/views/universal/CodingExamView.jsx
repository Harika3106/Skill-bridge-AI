import React, { useState, useEffect } from 'react';
import {
  Terminal, Play, CheckCircle2, XCircle, Clock, Cpu, Award,
  RefreshCw, ArrowRight, ArrowLeft, Code, AlertCircle, Sparkles
} from 'lucide-react';
import { codingExamApi, intelligenceApi } from '../../api';

export default function CodingExamView({ onNavigate }) {
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [isRetest, setIsRetest] = useState(false);
  const [aiReview, setAiReview] = useState(null);
  const [loadingAiReview, setLoadingAiReview] = useState(false);

  useEffect(() => {
    loadProblem(isRetest);
  }, [isRetest]);

  const loadProblem = async (retestFlag) => {
    try {
      const p = await codingExamApi.getProblem(retestFlag);
      setProblem(p);
      const initialCode = p.starterCodes?.[selectedLanguage] || p.starterCodes?.['python'] || '# Write your solution here\n';
      setCode(initialCode);
      setEvaluationResult(null);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLanguageChange = (lang) => {
    setSelectedLanguage(lang);
    if (problem?.starterCodes?.[lang]) {
      setCode(problem.starterCodes[lang]);
    }
  };

  const handleRunAndSubmit = async () => {
    if (!problem || !code.trim()) return;
    setEvaluating(true);
    try {
      const res = await codingExamApi.submit(problem.problemCode, selectedLanguage, code);
      setEvaluationResult(res);
    } catch (err) {
      alert(err.message || 'Execution error');
    } finally {
      setEvaluating(false);
    }
  };

  if (!problem) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
        <RefreshCw style={{ width: '28px', height: '28px', animation: 'spin 1s linear infinite', margin: '0 auto 12px auto' }} />
        <div>Loading Coding & Problem Solving Exam...</div>
      </div>
    );
  }

  return (
    <div className="view-container">
      {/* Back / Navigation Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <button
          onClick={() => onNavigate && onNavigate('resume-intelligence')}
          className="sb-btn-back"
          title="Return to Resume Intelligence to view extracted skills and claims"
        >
          <ArrowLeft style={{ width: '16px', height: '16px', color: '#2563EB' }} />
          <span>← Back to Resume Intelligence</span>
        </button>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => onNavigate && onNavigate('universal-assessment')}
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
            <span>Universal Assessments</span>
          </button>
          <button
            onClick={() => onNavigate && onNavigate('dashboard')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              background: '#f1f5f9',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              color: '#475569',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <span>Dashboard</span>
          </button>
        </div>
      </div>

      {/* Header */}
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
            CROSS-ENGINEERING COMPUTATIONAL SOLVER
          </span>
          <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Multi-Language Automated Test Harness</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>
            {problem.title}
          </h1>
          <button
            onClick={() => setIsRetest(!isRetest)}
            style={{
              padding: '6px 14px',
              background: isRetest ? '#14B8A6' : 'rgba(255,255,255,0.15)',
              color: 'white',
              border: 'none',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            {isRetest ? 'Controlled Variation Active (Re-test)' : 'Switch to Variation'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '20px' }}>
        {/* Left Column: Problem Description & Test Cases */}
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', height: 'fit-content' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <span style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, color: '#334155' }}>
              {problem.difficulty}
            </span>
            <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 700 }}>
              {problem.branchCategory.replace(/_/g, ' ')}
            </span>
          </div>

          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0B1F3A', marginBottom: '8px' }}>
            Problem Statement
          </h3>
          <p style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6, marginBottom: '16px' }}>
            {problem.description}
          </p>

          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Input Format</div>
            <div style={{ fontSize: '13px', color: '#1e293b', marginTop: '2px' }}>{problem.inputFormat}</div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Output Format</div>
            <div style={{ fontSize: '13px', color: '#1e293b', marginTop: '2px' }}>{problem.outputFormat}</div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Constraints</div>
            <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#475569', background: '#f8fafc', padding: '6px 10px', borderRadius: '6px', marginTop: '2px' }}>
              {problem.constraints}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B' }}>SAMPLE INPUT</div>
              <pre style={{ background: '#0F172A', color: '#10B981', padding: '10px', borderRadius: '6px', fontSize: '12px', overflowX: 'auto', marginTop: '4px' }}>
                {problem.sampleInput}
              </pre>
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B' }}>SAMPLE OUTPUT</div>
              <pre style={{ background: '#0F172A', color: '#38BDF8', padding: '10px', borderRadius: '6px', fontSize: '12px', overflowX: 'auto', marginTop: '4px' }}>
                {problem.sampleOutput}
              </pre>
            </div>
          </div>
        </div>

        {/* Right Column: Code Editor & Execution Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Editor Header Bar */}
          <div style={{ background: '#1E293B', borderRadius: '12px 12px 0 0', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Code style={{ width: '18px', height: '18px', color: '#38BDF8' }} />
              <span style={{ color: 'white', fontWeight: 700, fontSize: '13px' }}>Solution Editor</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <select
                value={selectedLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
                style={{ background: '#0F172A', color: 'white', border: '1px solid #334155', borderRadius: '6px', padding: '4px 10px', fontSize: '12px' }}
              >
                {problem.supportedLanguages.map(lang => (
                  <option key={lang} value={lang}>{lang.toUpperCase()}</option>
                ))}
              </select>

              <button
                onClick={handleRunAndSubmit}
                disabled={evaluating}
                style={{
                  padding: '6px 14px',
                  background: '#2563EB',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: evaluating ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Play style={{ width: '14px', height: '14px', fill: 'white' }} />
                <span>{evaluating ? 'Evaluating...' : 'Run & Submit'}</span>
              </button>
            </div>
          </div>

          {/* Code Textarea */}
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck="false"
            style={{
              width: '100%',
              minHeight: '340px',
              background: '#0F172A',
              color: '#F8FAFC',
              fontFamily: 'Consolas, Monaco, monospace',
              fontSize: '13px',
              padding: '16px',
              border: 'none',
              borderRadius: '0 0 12px 12px',
              outline: 'none',
              resize: 'vertical',
              lineHeight: 1.5,
              marginTop: '-16px'
            }}
          />

          {/* Evaluation Results Card */}
          {evaluationResult && (
            <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 800,
                  background: evaluationResult.passedTestCases === evaluationResult.totalTestCases ? '#dcfce7' : '#fef3c7',
                  color: evaluationResult.passedTestCases === evaluationResult.totalTestCases ? '#166534' : '#92400e'
                }}>
                  {evaluationResult.executionVerdict}
                </span>

                <span style={{ fontSize: '16px', fontWeight: 800, color: '#2563EB' }}>
                  Score: {Math.round(evaluationResult.finalScore)}%
                </span>
              </div>

              {/* Three Metrics */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>CORRECTNESS</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b', marginTop: '2px' }}>
                    {Math.round(evaluationResult.correctnessPercent)}%
                  </div>
                </div>
                <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>CODE QUALITY</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#10B981', marginTop: '2px' }}>
                    {Math.round(evaluationResult.codeQualityPercent)}%
                  </div>
                </div>
                <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>EFFICIENCY</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#38BDF8', marginTop: '2px' }}>
                    {Math.round(evaluationResult.efficiencyPercent)}%
                  </div>
                </div>
              </div>

              {/* Test Cases Breakdown with Actual Sandbox Output */}
              <div style={{ fontSize: '12px' }}>
                <div style={{ fontWeight: 700, color: '#475569', marginBottom: '8px' }}>Test Case Breakdown:</div>
                {evaluationResult.testCaseResults.map((tc) => (
                  <div key={tc.testCaseNumber} style={{ padding: '8px 12px', background: '#F8FAFC', border: `1px solid ${tc.passed ? '#BBF7D0' : '#FECACA'}`, borderRadius: '6px', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      {tc.passed ? <CheckCircle2 style={{ width: '16px', height: '16px', color: '#10B981' }} /> : <XCircle style={{ width: '16px', height: '16px', color: '#EF4444' }} />}
                      <span style={{ fontWeight: 700 }}>Case #{tc.testCaseNumber} {tc.isHidden ? '(Hidden Test)' : '(Sample Test)'}:</span>
                      <span style={{ fontWeight: 700, color: tc.passed ? '#166534' : '#991B1B' }}>{tc.passed ? 'PASSED' : 'OUTPUT MISMATCH'}</span>
                    </div>
                    {!tc.isHidden && (
                      <div style={{ fontSize: '11px', fontFamily: 'monospace', color: '#334155', background: 'white', padding: '6px', borderRadius: '4px', marginTop: '4px' }}>
                        <div><strong>Input:</strong> {tc.input}</div>
                        <div><strong>Expected:</strong> {tc.expectedOutput}</div>
                        <div><strong>Sandbox Output:</strong> {tc.actualOutput || '<no output / exception>'}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* AI Code Review Trigger */}
              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #E4E7EC' }}>
                <button
                  type="button"
                  onClick={async () => {
                    setLoadingAiReview(true);
                    try {
                      const res = await intelligenceApi.codeReview(selectedLanguage, code, problem.branchCategory);
                      setAiReview(res.content);
                    } catch (e) {
                      setAiReview("AI Review unavailable: " + e.message);
                    } finally {
                      setLoadingAiReview(false);
                    }
                  }}
                  disabled={loadingAiReview}
                  style={{
                    background: '#EEF2FF',
                    border: '1px solid #C7D2FE',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#3949AB',
                    cursor: loadingAiReview ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Sparkles style={{ width: '14px', height: '14px' }} />
                  {loadingAiReview ? 'Reviewing in Sandbox...' : 'Run SkillBridge AI Code & Complexity Review'}
                </button>

                {aiReview && (
                  <div style={{
                    marginTop: '12px',
                    background: '#F8FAFC',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    padding: '14px',
                    fontSize: '13px',
                    color: '#1E293B',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-line'
                  }}>
                    <div style={{ fontWeight: 800, fontSize: '12px', color: '#0F766E', marginBottom: '6px' }}>
                      SkillBridge Intelligence Code Evaluation:
                    </div>
                    {aiReview}
                  </div>
                )}

                <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => onNavigate && onNavigate('resume-intelligence')}
                    style={{
                      padding: '10px 18px',
                      background: '#10B981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)'
                    }}
                  >
                    <ArrowLeft style={{ width: '15px', height: '15px' }} />
                    <span>← Back to Resume Intelligence</span>
                  </button>

                  <button
                    onClick={() => onNavigate && onNavigate('universal-assessment')}
                    style={{
                      padding: '10px 18px',
                      background: '#2563EB',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    Take Universal Technical Exam →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
