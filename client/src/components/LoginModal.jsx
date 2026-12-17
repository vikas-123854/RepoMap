
import { useState, useEffect } from 'react';
import { signInWithGoogle } from '../firebase';
import axios from 'axios';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/>
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/>
      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/>
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/>
    </svg>
  );
}

export default function LoginModal({ open, onClose, onAuthSuccess }) {
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    setNotice('');

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function handleGoogleLogin() {
    setLoading(true);
    setNotice('');

    try {
      // Open Google account selection popup
      const result = await signInWithGoogle();

      // Get Firebase ID token
      const idToken = await result.user.getIdToken();

      // Verify token with our backend and create app session
      const { data } = await axios.post('/api/auth/firebase', { idToken });

      onAuthSuccess(data.user);
      onClose();
    } catch (error) {
      console.error('Google sign-in error:', error);

      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        'Google sign-in failed. Please try again.';

      setNotice(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-card-title"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        background: 'rgba(33, 37, 41, 0.45)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 400,
          background: '#fffef7',
          border: '2px solid #212529',
          borderRadius: 16,
          boxShadow: '6px 6px 0 #212529',
          padding: '28px 26px 24px',
          position: 'relative',
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close login modal"
          style={{
            position: 'absolute',
            top: 12,
            right: 14,
            background: 'transparent',
            border: 'none',
            fontSize: 22,
            color: '#6b7280',
            cursor: 'pointer',
          }}
        >
          ×
        </button>

        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <div style={{ fontSize: 36, marginBottom: 4 }}>🗺️</div>
          <h2
            id="login-card-title"
            style={{
              fontFamily: "'Caveat', cursive",
              fontSize: 30,
              fontWeight: 700,
              color: '#212529',
              margin: '0 0 4px',
            }}
          >
            Sign in to RepoMap
          </h2>
          <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>
            Save your architecture maps and chat seamlessly
          </p>
        </div>

        <button
          id="google-login-btn"
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            width: '100%',
            padding: '11px 16px',
            borderRadius: 10,
            border: '2px solid #212529',
            background: '#ffffff',
            color: '#212529',
            fontSize: 14,
            fontWeight: 600,
            boxShadow: '3px 3px 0 #e9dfc8',
            cursor: loading ? 'wait' : 'pointer',
            opacity: loading ? 0.7 : 1,
          }}
        >
          <GoogleIcon />
          <span>{loading ? 'Signing in…' : 'Continue with Google'}</span>
        </button>

        {notice && (
          <div
            role="alert"
            style={{
              marginTop: 16,
              padding: '10px 12px',
              borderRadius: 10,
              background: '#fff3bf',
              border: '1.5px solid #f59f00',
              fontSize: 12,
              color: '#5c3a00',
              lineHeight: 1.45,
            }}
          >
            {notice}
          </div>
        )}

        <p style={{ marginTop: 18, marginBottom: 0, textAlign: 'center', fontSize: 11, color: '#9ca3af' }}>
          Secure Google sign-in
        </p>
      </div>
    </div>
  );
}
