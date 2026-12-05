// Formulario login
import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { iniciarSesion } from '../../services/authService';
import { fetchUsuarioActual } from '../../store/authSlice';
import { useAppDispatch } from '../../hooks/hooks';
import { Turnstile } from '../auth/Turnstile';
import { useTurnstile } from '../../hooks/useTurnstile';

export const FormularioLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const turnstile = useTurnstile();
  const location = useLocation();
  const estadoNavegacion = location.state as { mensajeExito?: unknown } | null;
  const mensajeDeNavegacion = estadoNavegacion?.mensajeExito;
  const [mensajeExito] = useState<string | null>(() =>
    typeof mensajeDeNavegacion === 'string' ? mensajeDeNavegacion : null,
  );

  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (typeof mensajeDeNavegacion === 'string') {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, mensajeDeNavegacion, navigate]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading || !turnstile.listo) return;
    setError(null);
    setLoading(true);

    try {
      const data = await iniciarSesion(email, password, turnstile.token);
      localStorage.setItem('access_token', data.access_token);

      const resultado = await dispatch(fetchUsuarioActual()).unwrap();

      if (resultado?.es_admin) {
        navigate('/admin');
      } else {
        navigate('/panel');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado');
    } finally {
      turnstile.reiniciar();
      setLoading(false);
    }
  };

  return (
    <section className="login">
      <div className="login-header">
        <i className="bi bi-person-circle" style={{ fontSize: '3rem', color: 'var(--azure)' }}></i>
        <h1>Iniciar Sesión</h1>
      </div>
      <div className="container-login">
        <form onSubmit={handleSubmit}>
          <div className="input-container">
            <label htmlFor="email">Correo electrónico</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              placeholder="Ingresa tu correo"
              required
            />

            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              placeholder="Ingresa tu contraseña"
              required
            />
          </div>

          <div className="password-option">
            <Link to="/olvide-contrasena">¿Olvidaste tu contraseña?</Link>
          </div>

          {mensajeExito && <p className="form-success" role="status">{mensajeExito}</p>}
          {error && <p className="form-error" role="alert">{error}</p>}

          <Turnstile key={turnstile.intento} accion="login" onToken={turnstile.setToken} />
          <button className="button-iniciar" type="submit" disabled={loading || !turnstile.listo}>
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="divider">
          <span>o</span>
        </div>

        <div className="register-option">
          <p>
            ¿No tienes una cuenta? <Link to="/registrarse">Regístrate aquí</Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default FormularioLogin;
