import { useState } from 'react';
import { Award, CheckCircle2, Clock, PlayCircle, BarChart3, HelpCircle, ShieldCheck, Zap, ArrowRight, ArrowLeft, RefreshCw, X } from 'lucide-react';

export default function AssessmentCenter({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('ALL');
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState(null);

  const categories = ['ALL', 'APTITUDE', 'TECHNICAL', 'CODING', 'COMMUNICATION', 'LOGICAL'];

  const assessments = [
    {
      id: 'tech_py_101',
      title: 'Python Advanced Concepts & Data Structures',
      category: 'TECHNICAL',
      questionsCount: 5,
      durationMinutes: 15,
      skillTag: 'Python',
      status: 'COMPLETED',
      score: 92,
      accuracy: '92%',
      completedAt: '2 days ago',
      questions: [
        {
          q: 'Which of the following is a mutable data structure in Python?',
          options: ['Tuple', 'String', 'List', 'Frozenset'],
          correct: 2
        },
        {
          q: 'What is the time complexity of dictionary lookup in Python on average?',
          options: ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'],
          correct: 2
        },
        {
          q: 'What does the `@classmethod` decorator do?',
          options: ['Passes instance as first arg', 'Passes class as first arg', 'Makes method static', 'Deletes class'],
          correct: 1
        }
      ]
    },
    {
      id: 'apt_num_201',
      title: 'Quantitative Aptitude & Problem Solving',
      category: 'APTITUDE',
      questionsCount: 10,
      durationMinutes: 20,
      skillTag: 'Aptitude',
      status: 'PENDING',
      score: null,
      accuracy: '--',
      questions: [
        {
          q: 'A train 150m long is running at 54 km/hr. How long will it take to cross a platform 250m long?',
          options: ['20 seconds', '26.6 seconds', '30 seconds', '15 seconds'],
          correct: 1
        },
        {
          q: 'If 12 men can complete a work in 10 days, how many days will 15 men take?',
          options: ['6 days', '8 days', '10 days', '12 days'],
          correct: 1
        }
      ]
    },
    {
      id: 'code_algo_301',
      title: 'Data Structures & Algorithms Screening Test',
      category: 'CODING',
      questionsCount: 5,
      durationMinutes: 30,
      skillTag: 'Algorithms',
      status: 'COMPLETED',
      score: 85,
      accuracy: '85%',
      completedAt: '1 week ago',
      questions: [
        {
          q: 'Which algorithm is best suited for finding the shortest path in a weighted graph without negative edges?',
          options: ['DFS', 'Dijkstra Algorithm', 'Kruskal Algorithm', 'Bellman-Ford'],
          correct: 1
        }
      ]
    },
    {
      id: 'comm_verbal_101',
      title: 'Business Communication & Verbal Ability',
      category: 'COMMUNICATION',
      questionsCount: 8,
      durationMinutes: 15,
      skillTag: 'Communication',
      status: 'PENDING',
      score: null,
      accuracy: '--',
      questions: [
        {
          q: 'Select the most appropriate synonym for "Meticulous":',
          options: ['Careless', 'Thorough & Precise', 'Fast', 'Hesitant'],
          correct: 1
        }
      ]
    },
    {
      id: 'logic_reason_201',
      title: 'Logical Reasoning & Pattern Analysis',
      category: 'LOGICAL',
      questionsCount: 10,
      durationMinutes: 20,
      skillTag: 'Logical Reasoning',
      status: 'PENDING',
      score: null,
      accuracy: '--',
      questions: [
        {
          q: 'Find the next number in sequence: 2, 6, 12, 20, 30, ?',
          options: ['40', '42', '44', '50'],
          correct: 1
        }
      ]
    }
  ];

  const filtered = activeTab === 'ALL' 
    ? assessments 
    : assessments.filter(a => a.category === activeTab);

  const startQuiz = (assessment) => {
    setActiveQuiz(assessment);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizResult(null);
  };

  const handleSelectAnswer = (qIdx, oIdx) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [qIdx]: oIdx }));
  };

  const submitQuiz = () => {
    if (!activeQuiz) return;
    let correctCount = 0;
    activeQuiz.questions.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correct) correctCount++;
    });
    const percentage = Math.round((correctCount / activeQuiz.questions.length) * 100);
    setQuizResult({
      score: percentage,
      correct: correctCount,
      total: activeQuiz.questions.length
    });
    setQuizSubmitted(true);
  };

  return (
    <section className="content">
      {/* Back / Navigation Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <button
          onClick={() => onNavigate && onNavigate('resume-intelligence')}
          className="sb-btn-back"
          title="Return to Resume Intelligence to view extracted skills and claims"
        >
          <ArrowLeft style={{ width: '16px', height: '16px', color: '#635bff' }} />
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

      {/* Hero Banner */}
      <div className="hero" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%)' }}>
        <div>
          <label style={{ background: 'rgba(99,91,255,0.25)', color: '#a5b4fc', borderColor: '#635bff' }}>
            SKILLBRIDGE AI ASSESSMENT CENTER
          </label>
          <h2 style={{ color: 'white' }}>Verified Skill Evaluation &<br />Automated Recruiter Credentialing</h2>
          <p style={{ color: '#cbd5e1' }}>
            Take standardized AI assessments across Aptitude, Coding, Technical, and Communication to earn verified badges and boost your recruiter matching score.
          </p>
        </div>

        <div className="readiness" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)' }}>
          <strong style={{ color: '#818cf8' }}>88.5%</strong>
          <span style={{ color: '#cbd5e1' }}>Average Assessment Accuracy</span>
          <div className="bar" style={{ background: 'rgba(255,255,255,0.1)' }}>
            <i style={{ width: '88.5%', background: 'linear-gradient(90deg, #10b981, #635bff)' }} />
          </div>
          <small style={{ color: '#94a3b8' }}>2 Assessments Verified</small>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="stats">
        <div className="statCard">
          <Award style={{ width: '22px', height: '22px', color: '#635bff' }} />
          <div>
            <div className="val">2 / 5</div>
            <div className="name">Completed Assessments</div>
          </div>
        </div>

        <div className="statCard">
          <Zap style={{ width: '22px', height: '22px', color: '#10b981' }} />
          <div>
            <div className="val">88.5%</div>
            <div className="name">Avg. Accuracy Score</div>
          </div>
        </div>

        <div className="statCard">
          <Clock style={{ width: '22px', height: '22px', color: '#f59e0b' }} />
          <div>
            <div className="val">45 Mins</div>
            <div className="name">Total Time Completed</div>
          </div>
        </div>

        <div className="statCard">
          <ShieldCheck style={{ width: '22px', height: '22px', color: '#0284c7' }} />
          <div>
            <div className="val">2 Badges</div>
            <div className="name">Verified Badges Earned</div>
          </div>
        </div>
      </div>

      {/* Category Pills Header */}
      <div className="section" style={{ marginTop: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Available Skill Assessments</h3>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>Select a category to test your proficiency</p>
          </div>

          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  border: activeTab === cat ? '1px solid #635bff' : '1px solid #e2e8f0',
                  background: activeTab === cat ? '#635bff' : '#ffffff',
                  color: activeTab === cat ? '#ffffff' : '#64748b',
                  cursor: 'pointer'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Assessment Grid Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
          {filtered.map(a => (
            <div 
              key={a.id} 
              style={{ 
                background: '#ffffff', 
                border: '1px solid #e2e8f0', 
                borderRadius: '16px', 
                padding: '20px', 
                display: 'flex', 
                flexDirection: 'column', 
                justify: 'space-between',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 800, padding: '4px 10px', borderRadius: '12px', background: '#f0efff', color: '#635bff', letterSpacing: '0.8px' }}>
                    {a.category}
                  </span>
                  {a.status === 'COMPLETED' ? (
                    <span style={{ fontSize: '11px', fontWeight: 800, color: '#059669', background: '#d1fae5', padding: '3px 8px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CheckCircle2 style={{ width: '12px', height: '12px' }} /> Verified ({a.score}%)
                    </span>
                  ) : (
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#d97706', background: '#fef3c7', padding: '3px 8px', borderRadius: '10px' }}>
                      Pending Assessment
                    </span>
                  )}
                </div>

                <h4 style={{ margin: '0 0 8px', fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>{a.title}</h4>
                <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', gap: '14px', marginBottom: '16px' }}>
                  <span>⏱️ {a.durationMinutes} Mins</span>
                  <span>❓ {a.questionsCount} Questions</span>
                  <span>🏷️ {a.skillTag}</span>
                </div>
              </div>

              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                  {a.status === 'COMPLETED' ? `Completed ${a.completedAt}` : 'Not yet taken'}
                </span>
                <button
                  onClick={() => startQuiz(a)}
                  style={{
                    padding: '8px 14px',
                    background: a.status === 'COMPLETED' ? '#f1f5f9' : '#635bff',
                    color: a.status === 'COMPLETED' ? '#475569' : '#ffffff',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {a.status === 'COMPLETED' ? 'Retake Test' : 'Start Assessment'} <ArrowRight style={{ width: '14px', height: '14px' }} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Quiz Modal */}
      {activeQuiz && (
        <div className="sb-modal-overlay" style={{ zIndex: 1200 }}>
          <div className="sb-modal-card" style={{ maxWidth: '640px', width: '100%', borderRadius: '18px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: 800, color: '#635bff', letterSpacing: '1px' }}>LIVE SKILL ASSESSMENT</span>
                <h3 style={{ margin: '2px 0 0', fontSize: '17px', color: '#0f172a' }}>{activeQuiz.title}</h3>
              </div>
              <button onClick={() => setActiveQuiz(null)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer' }}>✕</button>
            </div>

            {!quizSubmitted ? (
              <div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {activeQuiz.questions.map((q, qIdx) => (
                    <div key={qIdx} style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                      <p style={{ margin: '0 0 12px', fontWeight: 700, fontSize: '14px', color: '#0f172a' }}>
                        Q{qIdx + 1}. {q.q}
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {q.options.map((opt, oIdx) => {
                          const isSelected = quizAnswers[qIdx] === oIdx;
                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleSelectAnswer(qIdx, oIdx)}
                              style={{
                                textAlign: 'left',
                                padding: '10px 14px',
                                borderRadius: '8px',
                                fontSize: '13px',
                                border: isSelected ? '2px solid #635bff' : '1px solid #cbd5e1',
                                background: isSelected ? '#f0efff' : '#ffffff',
                                color: isSelected ? '#635bff' : '#334155',
                                fontWeight: isSelected ? 700 : 500,
                                cursor: 'pointer'
                              }}
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                  <button onClick={() => setActiveQuiz(null)} style={{ padding: '10px 16px', background: '#f1f5f9', borderRadius: '10px', fontWeight: 600 }}>Cancel</button>
                  <button 
                    onClick={submitQuiz}
                    disabled={Object.keys(quizAnswers).length < activeQuiz.questions.length}
                    style={{ 
                      padding: '10px 20px', 
                      background: '#635bff', 
                      color: 'white', 
                      borderRadius: '10px', 
                      fontWeight: 700,
                      opacity: Object.keys(quizAnswers).length < activeQuiz.questions.length ? 0.5 : 1
                    }}
                  >
                    Submit Assessment →
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ fontSize: '48px', marginBottom: '8px' }}>🎉</div>
                <h3 style={{ margin: '0 0 6px', fontSize: '20px', color: '#0f172a' }}>Assessment Completed!</h3>
                <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 20px' }}>Your responses have been verified by SkillBridge AI.</p>

                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '20px', borderRadius: '14px', marginBottom: '20px', display: 'inline-block', minWidth: '240px' }}>
                  <div style={{ fontSize: '36px', fontWeight: 900, color: '#15803d' }}>{quizResult?.score}%</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#166534', marginTop: '4px' }}>
                    {quizResult?.correct} of {quizResult?.total} Correct Answers
                  </div>
                </div>

                <div>
                  <button onClick={() => setActiveQuiz(null)} style={{ padding: '10px 24px', background: '#635bff', color: 'white', borderRadius: '10px', fontWeight: 700 }}>
                    Return to Assessment Center
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
