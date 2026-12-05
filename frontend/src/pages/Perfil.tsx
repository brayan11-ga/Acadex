// src/pages/Perfil.tsx
import { useState, useEffect } from "react";
import "../styles/perfil.css";
import { ProfileLoadingSkeleton } from "../components/skeletons/LoadingSkeletons";
import {
  obtenerMiPerfil,
  actualizarMiPerfil,
  type PerfilBackend,
} from "../services/perfil";

const LIMITE_DEFECTO_SEG = 1800;
const LIMITE_MINIMO_SEG = 10;
const LIMITE_MAXIMO_SEG = 12*3600;

const soloNumeros = (valor: string, largo: number, maximo: number) => {
  const d = valor.replace(/\D/g, "").slice(0, largo);
  return d !== "" && Number(d) > maximo ? String(maximo) : d;
};

function Perfil() {
  const [perfil, setPerfil] = useState<PerfilBackend | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [nombreUsuario, setNombreUsuario] = useState("");
  const [telefono, setTelefono] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [notifActivas, setNotifActivas] = useState(true);
  const [limiteHoras, setLimiteHoras] = useState("");
  const [limiteMin, setLimiteMin] = useState("");
  const [limiteSeg, setLimiteSeg] = useState("");
  
  useEffect(() => {
    obtenerMiPerfil()
      .then((datos) => {
        setPerfil(datos);
        setNombreUsuario(datos.nombre_usuario);
        setTelefono(datos.telefono ?? "");
        setDescripcion(datos.descripcion ?? "");
        setNotifActivas(datos.notif_activas);
        const total = datos.limite_cronometro ?? LIMITE_DEFECTO_SEG;
        setLimiteHoras(String(Math.floor(total / 3600)));
        setLimiteMin(String(Math.floor((total % 3600) / 60)));
        setLimiteSeg(String(total % 60));
        setError(null);
      })
      .catch(() => setError("No se pudo cargar el perfil"))
      .finally(() => setCargando(false));
  }, []);

  const manejarGuardar = async () => {
    const horas = Number(limiteHoras || 0);
    const min = Number(limiteMin || 0);
    const seg = Number(limiteSeg || 0);
    const totalSeg = horas*3600 +min * 60 + seg;
    if (
      ![horas, min, seg].every(Number.isInteger)|| horas<0 || min< 0 || seg< 0|| min>59 || seg>59 ||
      totalSeg < LIMITE_MINIMO_SEG || totalSeg> LIMITE_MAXIMO_SEG
    ) {
      setError(
        `El límite debe estar entre ${LIMITE_MINIMO_SEG} segundos y 12 horas (min y segundos entre 0 a 59).`
      );
      return;
    }
    setGuardando(true);
    try {
      const actualizado = await actualizarMiPerfil({
        nombre_usuario: nombreUsuario,
        telefono: telefono || undefined,
        descripcion: descripcion || undefined,
        notif_activas: notifActivas,
        limite_cronometro: totalSeg,
      });
      setPerfil(actualizado);
      setError(null);
    } catch {
      setError("No se pudieron guardar los cambios");
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return <ProfileLoadingSkeleton />;
  }

  if (!perfil) {
    return <p className="pixel-error">{error ?? "No se encontró el perfil"}</p>;
  }

  return (
    <section className="pixel-perfil-main">
      <header className="pixel-perfil-header">
        <div>
          <h1 className="pixel-perfil-title">Perfil</h1>
          <p className="pixel-perfil-subtitle">
            Gestiona la información de tu cuenta.
          </p>
        </div>
      </header>

      {error && <p className="pixel-error">{error}</p>}

      <section className="pixel-perfil-card">
        <div className="pixel-perfil-foto-row">
          <div className="pixel-perfil-avatar">👤</div>
          <div>
            <span className="pixel-perfil-label">Foto de perfil</span>
            <button type="button" className="pixel-btn-icono">
              Cambiar foto
            </button>
          </div>
        </div>

        <div className="pixel-perfil-grid">
          <div className="pixel-perfil-campo">
            <label className="pixel-perfil-label" htmlFor="perfil-nombre">Nombre de usuario</label>
            <input
              type="text"
              id="perfil-nombre"
              value={nombreUsuario}
              onChange={(e) => setNombreUsuario(e.target.value)}
              className="pixel-perfil-input"
            />
          </div>
          <div className="pixel-perfil-campo">
            <label className="pixel-perfil-label" htmlFor="perfil-telefono">Teléfono</label>
            <input
              type="text"
              id="perfil-telefono"
              value={telefono}
              placeholder="opcional"
              onChange={(e) => setTelefono(e.target.value)}
              className="pixel-perfil-input"
            />
          </div>
        </div>

        <div className="pixel-perfil-campo">
          <label className="pixel-perfil-label" htmlFor="perfil-descripcion">Descripción personal</label>
          <textarea
            rows={2}
            id="perfil-descripcion"
            value={descripcion}
            placeholder="Cuéntanos algo sobre ti..."
            onChange={(e) => setDescripcion(e.target.value)}
            className="pixel-perfil-textarea"
          />
        </div>
      </section>

      <section className="pixel-perfil-card">
        <div className="pixel-perfil-switch-row">
          <div>
            <p className="pixel-perfil-item-title">Notificaciones de priorización</p>
            <p className="pixel-perfil-item-desc">
              Avisos cuando una tarea sube de prioridad.
            </p>
          </div>
          <label className="pixel-switch">
            <input
              type="checkbox"
              aria-label="Notificaciones de priorización"
              checked={notifActivas}
              onChange={(e) => setNotifActivas(e.target.checked)}
            />
            <span className="pixel-switch-slider"></span>
          </label>
        </div>

        <div className="pixel-perfil-switch-row pixel-perfil-divisor">
          <div>
            <p className="pixel-perfil-item-title">Límite del cronómetro</p>
            <p className="pixel-perfil-item-desc">
              Tiempo máximo seguido antes de pausarse solo.
            </p>
          </div>
          <div className="pixel-perfil-limite pixel-tiempo">
            <label className="pixel-tiempo-campo">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={2}
                placeholder="0"
                value={limiteHoras}
                onChange={(e) => setLimiteHoras(soloNumeros(e.target.value, 2, 12))}
                className="pixel-perfil-input pixel-tiempo-input"
                aria-label="Horas"
              />
              <span>h</span>
            </label>
            <label className="pixel-tiempo-campo">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={2}
                placeholder="0"
                value={limiteMin}
                onChange={(e) => setLimiteMin(soloNumeros(e.target.value, 2, 59))}
                className="pixel-perfil-input pixel-tiempo-input"
                aria-label="Minutos"
              />
              <span>min</span>
            </label>
            <label className="pixel-tiempo-campo">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={2}
                placeholder="0"
                value={limiteSeg}
                onChange={(e) => setLimiteSeg(soloNumeros(e.target.value, 2, 59))}
                className="pixel-perfil-input pixel-tiempo-input"
                aria-label="Segundos"
              />
              <span>s</span>
            </label>
          </div>
        </div>
      </section>

      <div className="pixel-perfil-acciones">
        <button
          type="button"
          className="pixel-btn-primario"
          onClick={manejarGuardar}
          disabled={guardando}
        >
          {guardando ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </section>
  );
}

export default Perfil;