import { useEffect, useState } from 'react';
import './App.css';

export default function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [mode, setMode] = useState('login'); // 'login' | 'register'

  useEffect(() => {
    if (token) setNotice('');
  }, [token]);

  const login = async (e) => {
    e.preventDefault();
    setLoading(true);
    setNotice('');
    try {
      const res = await fetch(
        `http://localhost:3001/login?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setNotice('Error de autenticación');
      } else {
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.username);
        setToken(data.token);
        setUsername('');
        setPassword('');
      }
    } catch (err) {
      setNotice('No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const register = async (e) => {
    e.preventDefault();
    setLoading(true);
    setNotice('');
    try {
      const res = await fetch(
        `http://localhost:3001/register?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setNotice('No se pudo crear la cuenta');
      } else {
        // Auto-login tras registrar
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.username);
        setToken(data.token);
        setUsername('');
        setPassword('');
      }
    } catch (err) {
      setNotice('No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const submit = mode === 'login' ? login : register;

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setToken('');
  };

  const displayName = localStorage.getItem('username') || '';

  return (
    <div className="page">
      <div className="card">
        {!token ? (
          <>
            <div className="title">
              <div className="badge">🔒</div>
              <span>{mode === 'login' ? 'Acceso' : 'Registro'}</span>
            </div>
            <form onSubmit={submit} className="form">
              <label className="field">
                <span className="label">Usuario</span>
                <input
                  className="input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  placeholder="tu.usuario"
                />
              </label>
              <label className="field">
                <span className="label">Contraseña</span>
                <input
                  className="input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="••••••••"
                />
              </label>
              <button type="submit" className="btn" disabled={loading}>
                {loading
                  ? (mode === 'login' ? 'Entrando…' : 'Creando…')
                  : (mode === 'login' ? 'Entrar' : 'Crear cuenta')}
              </button>
            </form>
            <p className="help">{notice}</p>
            <p className="alt">
              {mode === 'login' ? (
                <>¿No tienes cuenta?{' '}
                  <button type="button" className="link" onClick={() => setMode('register')}>Crear una</button>
                </>
              ) : (
                <>¿Ya tienes cuenta?{' '}
                  <button type="button" className="link" onClick={() => setMode('login')}>Inicia sesión</button>
                </>
              )}
            </p>
          </>
        ) : (
          <>
            <div className="title">
              <div className="badge">{displayName ? displayName[0].toUpperCase() : '🙂'}</div>
              <span>Bienvenido{displayName ? `, ${displayName}` : ''}</span>
            </div>
            <p className="subtle">Has iniciado sesión.</p>
            <button onClick={logout} className="btn">Salir</button>
          </>
        )}
      </div>
    </div>
  );
}