import { useState } from 'react';
import { MessageSquare, Send, Bot, User, Sparkles, X, RefreshCw, AlertCircle, ArrowRight } from 'lucide-react';
import { intelligenceApi } from '../api';

export default function AiAssistantDrawer({ isOpen, onClose, contextPage = 'Dashboard' }) {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am SkillBridge Intelligence, your principal engineering architect and career intelligence engine. I understand your branch curriculum, verified competencies, and active learning roadmap. How can I assist you today?',
      followUps: [
        'Analyze my current verified skill competencies',
        'Recommend top engineering jobs matching my profile',
        'Explain step-by-step how to prepare for technical interviews',
        'Help me solve a computational engineering algorithm'
      ]
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastFailedText, setLastFailedText] = useState(null);

  const quickPrompts = [
    'What skills am I missing for senior engineering roles?',
    'Explain time & space complexity for graph algorithms',
    'Which Indian internships best match my branch?',
    'Review my engineering career milestones'
  ];

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    const userMsg = { sender: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);
    setLastFailedText(null);

    try {
      const res = await intelligenceApi.query(text, contextPage);
      let reply = res.content || 'Response generated based on platform engineering context.';
      
      setMessages(prev => [
        ...prev,
        {
          sender: 'ai',
          text: reply,
          provider: res.provider,
          sources: res.sources,
          followUps: res.followUpPrompts || []
        }
      ]);
    } catch (err) {
      setLastFailedText(text);
      setMessages(prev => [
        ...prev,
        {
          sender: 'ai',
          isError: true,
          text: `SkillBridge Intelligence notice: ${err.message || 'The AI service is temporarily unavailable.'}\n\nPlease check server connectivity or verify GEMINI_API_KEY / OPENAI_API_KEY in backend environment.`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    if (lastFailedText) {
      handleSend(lastFailedText);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="sb-drawer-overlay"
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        background: 'rgba(16, 24, 40, 0.55)',
        backdropFilter: 'blur(4px)',
        zIndex: 1200,
        display: 'flex',
        justifyContent: 'flex-end'
      }}
      onClick={onClose}
    >
      <div 
        className="sb-drawer-card"
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '460px',
          height: '100%',
          background: '#ffffff',
          boxShadow: '-10px 0 36px rgba(16, 24, 40, 0.18)',
          display: 'flex',
          flexDirection: 'column',
          borderLeft: '1px solid #E4E7EC'
        }}
      >
        {/* Drawer Header */}
        <div style={{
          padding: '20px 24px',
          background: '#101828',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#3949AB',
              display: 'grid',
              placeItems: 'center',
              boxShadow: '0 2px 8px rgba(57, 73, 171, 0.4)'
            }}>
              <Bot style={{ width: '20px', height: '20px', color: 'white' }} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', color: 'white', fontWeight: 800 }}>SkillBridge Intelligence</h3>
              <span style={{ fontSize: '11px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Sparkles style={{ width: '11px', height: '11px', color: '#2DD4BF' }} /> Engineering Co-Pilot • Context: {contextPage}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.1)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '6px 10px',
              cursor: 'pointer'
            }}
          >
            <X style={{ width: '16px', height: '16px' }} />
          </button>
        </div>

        {/* Messages Scroll Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', background: '#F8FAFC' }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: m.sender === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '88%',
                padding: '14px 16px',
                borderRadius: '12px',
                background: m.sender === 'user' ? '#3949AB' : m.isError ? '#FEF2F2' : '#ffffff',
                color: m.sender === 'user' ? '#ffffff' : m.isError ? '#991B1B' : '#344054',
                border: m.sender === 'user' ? 'none' : m.isError ? '1px solid #FCA5A5' : '1px solid #E4E7EC',
                fontSize: '13px',
                lineHeight: 1.6,
                boxShadow: '0 2px 8px rgba(16, 24, 40, 0.04)',
                whiteSpace: 'pre-line'
              }}>
                {m.text}

                {/* Sources tag if provided */}
                {m.sources && m.sources.length > 0 && (
                  <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #E4E7EC', fontSize: '11px', color: '#64748B' }}>
                    <strong>Sources:</strong> {m.sources.join(', ')}
                  </div>
                )}
              </div>

              {/* Error retry option */}
              {m.isError && (
                <button
                  onClick={handleRetry}
                  style={{
                    marginTop: '6px',
                    padding: '4px 10px',
                    background: '#DC2626',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <RefreshCw style={{ width: '11px', height: '11px' }} /> Retry Question
                </button>
              )}

              {/* Follow up suggestions */}
              {m.followUps && m.followUps.length > 0 && (
                <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px', width: '100%', maxWidth: '88%' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B' }}>Suggested follow-ups:</div>
                  {m.followUps.map((f, fIdx) => (
                    <button
                      key={fIdx}
                      onClick={() => handleSend(f)}
                      style={{
                        textAlign: 'left',
                        padding: '6px 10px',
                        background: '#EEF2FF',
                        border: '1px solid #C7D2FE',
                        borderRadius: '6px',
                        fontSize: '11px',
                        color: '#3949AB',
                        cursor: 'pointer',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <span>{f}</span>
                      <ArrowRight style={{ width: '11px', height: '11px' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', fontSize: '12px', padding: '10px 14px', background: 'white', borderRadius: '10px', border: '1px solid #E4E7EC', width: 'fit-content' }}>
              <RefreshCw style={{ width: '14px', height: '14px', animation: 'spin 1s linear infinite', color: '#3949AB' }} />
              <span>SkillBridge Intelligence synthesizing context...</span>
            </div>
          )}
        </div>

        {/* Quick Prompts Bar */}
        <div style={{ padding: '10px 16px', background: 'white', borderTop: '1px solid #E4E7EC', display: 'flex', gap: '8px', overflowX: 'auto' }}>
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(qp)}
              style={{
                whiteSpace: 'nowrap',
                padding: '5px 10px',
                background: '#F8FAFC',
                border: '1px solid #E4E7EC',
                borderRadius: '16px',
                fontSize: '11px',
                color: '#344054',
                cursor: 'pointer'
              }}
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div style={{ padding: '16px', background: 'white', borderTop: '1px solid #E4E7EC', display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="Ask engineering question, career advice, code analysis..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            disabled={loading}
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              outline: 'none',
              color: '#101828'
            }}
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            style={{
              padding: '10px 16px',
              background: loading || !input.trim() ? '#94A3B8' : '#3949AB',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 700,
              cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Send style={{ width: '14px', height: '14px' }} />
          </button>
        </div>
      </div>
    </div>
  );
}
