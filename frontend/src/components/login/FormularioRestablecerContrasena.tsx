import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { EnlaceRecuperacionInvalido, restablecerContrasena } from '../../services/authService';
import PasswordField from '../auth/PasswordField';

export const FormularioRestablecerContrasena = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const [exito, setExito] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (password !== confirmacion) {
      setError(new Error('Las contraseñas no coinciden'));
      return;
    }

    setLoading(true);
    try {
      await restablecerContrasena(token as string, password);
      setExito(true);
      setTimeout(() => navigate('/iniciarSesion'), 2500);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error inesperado'));
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <section className="login">
        <div className="container-login">
          <p className="form-error" role="alert">El enlace no es válido.</p>
          <Link to="/olvide-contrasena">Solicitar un enlace nuevo</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="login">
      <div className="login-header">
        <i className="bi bi-shield-lock" style={{ fontSize: '3rem', color: 'var(--azure)' }}></i>
        <h1>Nueva contraseña</h1>
      </div>
      <div className="container-login">
        {exito ? (
          <p role="status">Contraseña actualizada. Te llevamos a iniciar sesión...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="input-container">
              <PasswordField
                id="password"
                label="Nueva contraseña"
                value={password}
                onChange={setPassword}
                placeholder="Mínimo 8 caracteres"
                minLength={8}
              />

              <PasswordField
                id="confirmacion"
                label="Confirmar contraseña"
                value={confirmacion}
                onChange={setConfirmacion}
                placeholder="Repite la contraseña"
                minLength={8}
              />
            </div>

            {error && <p className="form-error" role="alert">{error.message}</p>}
            {error instanceof EnlaceRecuperacionInvalido && (
              <Link to="/olvide-contrasena">Solicitar un enlace nuevo</Link>
            )}

            <button className="button-iniciar" type="submit" disabled={loading}>
              {loading ? 'Guardando...' : 'Cambiar contraseña'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
};

export default FormularioRestablecerContrasena;