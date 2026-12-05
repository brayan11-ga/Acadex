
// Ruta: frontend/src/router/AppRouter.tsx
import { lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { RutaAdmin } from "./RutaAdmin";
import { RouteContent } from "./RouteContent";
import { loadLandingPage } from "./loadLandingPage";

// Páginas públicas
const Inicio = lazy(loadLandingPage);
const IniciarSesion = lazy(() => import("../pages/Login"));
const Registrarse = lazy(() => import("../pages/Register"));
const OlvideContrasena = lazy(() => import("../pages/OlvideContrasena"));
const RestablecerContrasena = lazy(() => import("../pages/RestablecerContrasena"));
const LegalInformation = lazy(() => import("../pages/LegalInformation"));

// Páginas protegidas
const AppLayout = lazy(() => import("../layouts/AppLayout"));
const Panel = lazy(() => import("../pages/Panel"));
const Tareas = lazy(() => import("../pages/Tareas"));
const Perfil = lazy(() => import("../pages/Perfil"));
const Calendario = lazy(() => import("../pages/Calendario"));
const Estadisticas = lazy(() =>
  import("../pages/Estadisticas").then(({ Estadisticas }) => ({
    default: Estadisticas,
  })),
);
const DetalleCategoriaPage = lazy(() =>
  import("../pages/DetalleCategoriaPage").then(({ DetalleCategoriaPage }) => ({
    default: DetalleCategoriaPage,
  })),
);
const Grupos = lazy(() => import("../pages/Grupos"));
const TareasGrupoPage = lazy(() => import("../pages/TareasGrupoPage"));
const DetalleTareaGrupoPage = lazy(() => import("../pages/DetalleTareaGrupoPage"));
const GrupoIntegrantesPage = lazy(() => import("../pages/GrupoIntegrantesPage"));
const Lider = lazy(() => import("../pages/Lider"));
const Admin = lazy(() => import("../pages/Admin"));

function AppRouter() {
  return (
    <RouteContent>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<Inicio />} />
        <Route path="/iniciarSesion" element={<IniciarSesion />} />
        <Route path="/olvide-contrasena" element={<OlvideContrasena />} />
        <Route path="/restablecer-contrasena" element={<RestablecerContrasena />} />
        <Route path="/registrarse" element={<Registrarse />} />
        <Route path="/politica-privacidad" element={<LegalInformation type="privacy" />} />
        <Route path="/politica-cookies" element={<LegalInformation type="cookies" />} />

        {/* Rutas protegidas generales */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/panel" element={<Panel />} />
            <Route path="/tareas" element={<Tareas />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/calendario" element={<Calendario />} />
            <Route path="/estadisticas" element={<Estadisticas />} />
            <Route path="/estadisticas/categoria/:idCategoria" element={<DetalleCategoriaPage />} />
            <Route path="/grupos" element={<Grupos />} />
            <Route path="/grupos/:idGrupo/tareas" element={<TareasGrupoPage />} />
            <Route
              path="/grupos/:idGrupo/tareas/:idTarea"
              element={<DetalleTareaGrupoPage />}
            />
            <Route path="/grupos/:idGrupo" element={<GrupoIntegrantesPage />} />
            <Route path="/grupos/:idGrupo/lider" element={<Lider />} />
          </Route>
        </Route>

        {/* Ruta protegida exclusiva para administradores */}
        <Route element={<RutaAdmin />}>
          <Route path="/admin" element={<Admin />} />
        </Route>

        {/* Redirección por defecto si la ruta no existe */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </RouteContent>
  );
}

export default AppRouter;
