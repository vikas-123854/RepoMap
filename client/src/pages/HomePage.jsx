
import { useState } from 'react';
import AuthButton from '../components/AuthButton.jsx';
import { parseGitHubUrl } from '../utils/urlParser.js';

export default function HomePage({ onNavigate, user, onOpenLogin, onLogout }) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const parsed = parseGitHubUrl(input);
    if (!parsed) {
      setError('Enter a GitHub URL or owner/repo shorthand.');
      return;
    }
    onNavigate(parsed.owner, parsed.repo);
  }

  const examples = [
    'facebook/react',
    'expressjs/express',
    'vitejs/vite',
    'tiangolo/fastapi',
  ];

  const features = [
    { icon: '🧠', title: 'AI-Powered', desc: 'AI automatically maps the architecture' },
    { icon: '✏️', title: 'Mind Map', desc: 'Interactive architecture diagrams' },
    { icon: '💬', title: 'AI Chat', desc: 'Click any node to get an explanation' },
    { icon: '⚡', title: 'Cached', desc: '7-day cache for instant reload' },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 55%, #f0fdfa 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '90px 20px 50px',
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* Background decoration */}
      <div style={{
        position: 'absolute',
        width: 360,
        height: 360,
        borderRadius: '50%',
        background: '#bfdbfe',
        filter: 'blur(100px)',
        opacity: 0.35,
        top: -140,
        left: -100,
        pointerEvents: 'none',
      }} />

      <div style={{
        position: 'absolute',
        width: 350,
        height: 350,
        borderRadius: '50%',
        background: '#99f6e4',
        filter: 'blur(110px)',
        opacity: 0.3,
        bottom: -150,
        right: -100,
        pointerEvents: 'none',
      }} />

      {/* Top-right Auth button */}
      <div style={{
        position: 'absolute',
        top: 20,
        right: 24,
        zIndex: 20,
      }}>
        <AuthButton
          user={user}
          onOpenLogin={onOpenLogin}
          onLogout={onLogout}
          variant="light"
        />
      </div>

      {/* Main header */}
      <div style={{
        marginBottom: 38,
        textAlign: 'center',
        position: 'relative',
        zIndex: 1,
        maxWidth: 650,
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 76,
          height: 76,
          borderRadius: 24,
          background: 'linear-gradient(135deg, #2563eb, #14b8a6)',
          boxShadow: '0 12px 30px rgba(37,99,235,0.22)',
          fontSize: 38,
          marginBottom: 20,
        }}>
          🗺️
        </div>

        <div style={{
          fontSize: 13,
          fontWeight: 700,
          color: '#2563eb',
          letterSpacing: '2px',
          textTransform: 'uppercase',
          marginBottom: 10,
        }}>
          Visualize your code
        </div>

        <h1 style={{
          fontSize: 'clamp(38px, 6vw, 58px)',
          fontWeight: 800,
          color: '#0f172a',
          margin: '0 0 14px',
          letterSpacing: '-2px',
        }}>
          Repo<span style={{
            background: 'linear-gradient(90deg, #2563eb, #14b8a6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>Map</span>
        </h1>

        <p style={{
          color: '#64748b',
          fontSize: 16,
          maxWidth: 480,
          margin: '0 auto',
          lineHeight: 1.8,
        }}>
          Turn any GitHub repository into an{' '}
          <strong style={{ color: '#334155' }}>interactive mind map</strong>
          {' '}with AI-powered architecture explanations.
        </p>
      </div>

      {/* Repository input */}
      <form onSubmit={handleSubmit} style={{
        width: '100%',
        maxWidth: 620,
        position: 'relative',
        zIndex: 2,
      }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          padding: 9,
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 18,
          boxShadow: '0 15px 40px rgba(15,23,42,0.08)',
        }}>
          <input
            id="repo-url-input"
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError('');
            }}
            placeholder="Paste GitHub URL or owner/repo..."
            style={{
              flex: '1 1 250px',
              minWidth: 0,
              border: 'none',
              borderRadius: 12,
              padding: '14px 16px',
              fontSize: 14,
              background: '#ffffff',
              color: '#0f172a',
              outline: 'none',
              fontFamily: 'Inter, sans-serif',
            }}
            autoFocus
            autoComplete="off"
            spellCheck={false}
          />

          <button
            id="generate-btn"
            type="submit"
            disabled={!input.trim()}
            style={{
              background: input.trim()
                ? 'linear-gradient(135deg, #2563eb, #1d4ed8)'
                : '#94a3b8',
              color: '#ffffff',
              border: 'none',
              borderRadius: 12,
              padding: '14px 25px',
              fontSize: 14,
              fontWeight: 700,
              cursor: input.trim() ? 'pointer' : 'not-allowed',
              boxShadow: input.trim()
                ? '0 5px 14px rgba(37,99,235,0.25)'
                : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            Generate Map →
          </button>
        </div>

        {error && (
          <p style={{
            marginTop: 10,
            color: '#dc2626',
            fontSize: 13,
            fontWeight: 500,
          }}>
            ⚠ {error}
          </p>
        )}
      </form>

      {/* Examples */}
      <div style={{
        marginTop: 22,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 9,
        position: 'relative',
        zIndex: 2,
      }}>
        <span style={{
          fontSize: 12,
          color: '#64748b',
          fontWeight: 600,
        }}>
          Try examples:
        </span>

        {examples.map((ex) => (
          <button
            key={ex}
            id={`example-${ex.replace('/', '-')}`}
            onClick={() => {
              setInput(ex);
              setError('');
            }}
            style={{
              fontSize: 12,
              border: '1px solid #dbeafe',
              borderRadius: 20,
              padding: '7px 13px',
              color: '#2563eb',
              background: '#ffffff',
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = '#eff6ff';
              e.currentTarget.style.borderColor = '#2563eb';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = '#ffffff';
              e.currentTarget.style.borderColor = '#dbeafe';
            }}
          >
            {ex}
          </button>
        ))}
      </div>

      {/* Features */}
      <div style={{
        marginTop: 55,
        display: 'flex',
        gap: 16,
        flexWrap: 'wrap',
        justifyContent: 'center',
        position: 'relative',
        zIndex: 1,
      }}>
        {features.map(({ icon, title, desc }) => (
          <div
            key={title}
            style={{
              background: 'rgba(255,255,255,0.9)',
              border: '1px solid #e2e8f0',
              borderRadius: 16,
              padding: '20px 16px',
              width: 175,
              textAlign: 'center',
              boxShadow: '0 6px 20px rgba(15,23,42,0.04)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 12px 25px rgba(37,99,235,0.10)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(15,23,42,0.04)';
            }}
          >
            <div style={{
              fontSize: 28,
              marginBottom: 12,
            }}>
              {icon}
            </div>

            <div style={{
              fontWeight: 700,
              fontSize: 14,
              color: '#0f172a',
              marginBottom: 7,
            }}>
              {title}
            </div>

            <div style={{
              fontSize: 11,
              color: '#64748b',
              lineHeight: 1.6,
            }}>
              {desc}
            </div>
          </div>
        ))}
      </div>

      <div style={{
        marginTop: 38,
        color: '#94a3b8',
        fontSize: 12,
        position: 'relative',
        zIndex: 1,
      }}>
        Built for developers · Powered by AI
      </div>
    </div>
  );
}
