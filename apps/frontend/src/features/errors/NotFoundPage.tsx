import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router";
import { FileQuestion } from "lucide-react";
import { DashboardLayout } from "../../components/templates/DashboardLayout";
import { MainLayout } from "../../components/templates/MainLayout";
import { PageContainer } from "../../components/templates/PageContainer";
import { Button } from "../../components/atoms/Button/Button";
import {
  ApiError,
  apiRequest,
  registrarCierreSesionUnica,
  SESSION_REVALIDATION_EVENT,
} from "../../lib/apiClient";
import type { PerfilAutenticado } from "../../app/ProtectedRoutes";

type EstadoRuta =
  | { tipo: "verificando" }
  | { tipo: "publico" }
  | {
      tipo: "autenticado";
      perfil: PerfilAutenticado;
      token: string;
    };

const rolesPermitidos = new Set([
  "Administrador",
  "Subdirección",
  "Asistente",
  "Usuario Externo",
  "Usuario Interno",
]);

function esPerfilValido(valor: unknown): valor is PerfilAutenticado {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return false;
  }
  const perfil = valor as Record<string, unknown>;
  return (
    typeof perfil.idUsuario === "number" &&
    Number.isInteger(perfil.idUsuario) &&
    perfil.idUsuario > 0 &&
    typeof perfil.tipoCuenta === "string" &&
    rolesPermitidos.has(perfil.tipoCuenta)
  );
}

function obtenerRutaInicioPorRol(rol?: string): string {
  if (!rol) return "/cartelera";
  const norm = rol
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  if (norm.includes("administrador")) return "/menu-admin";
  if (norm.includes("subdireccion")) return "/subdireccion/menu-principal";
  return "/menu-asistente";
}

export function NotFoundRoute() {
  const token = localStorage.getItem("token");
  const [estado, setEstado] = useState<EstadoRuta>(() =>
    token ? { tipo: "verificando" } : { tipo: "publico" },
  );
  const [revalidacion, setRevalidacion] = useState(0);

  useEffect(() => {
    const solicitarRevalidacion = () => {
      setRevalidacion((actual) => actual + 1);
    };
    window.addEventListener(SESSION_REVALIDATION_EVENT, solicitarRevalidacion);
    return () => {
      window.removeEventListener(SESSION_REVALIDATION_EVENT, solicitarRevalidacion);
    };
  }, []);

  useEffect(() => {
    if (!token) {
      setEstado({ tipo: "publico" });
      return;
    }

    const controller = new AbortController();
    setEstado((actual) =>
      actual.tipo === "autenticado" && actual.token === token
        ? actual
        : { tipo: "verificando" },
    );

    const validarSesion = async () => {
      try {
        const respuesta = await apiRequest<unknown>("usuarios/perfil", {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!esPerfilValido(respuesta)) {
          throw new Error("Perfil inválido.");
        }
        if (controller.signal.aborted) return;
        setEstado({ tipo: "autenticado", perfil: respuesta, token });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 403)
        ) {
          registrarCierreSesionUnica(error.message);
          if (localStorage.getItem("token") === token) {
            localStorage.removeItem("token");
            localStorage.removeItem("usuario");
          }
        }
        setEstado({ tipo: "publico" });
      }
    };

    void validarSesion();
    return () => controller.abort();
  }, [token, revalidacion]);

  if (
    estado.tipo === "verificando" ||
    (estado.tipo === "autenticado" && estado.token !== token)
  ) {
    return (
      <div
        role="status"
        className="flex min-h-screen items-center justify-center p-6 text-center text-eventos-body-text"
      >
        Verificando sesión...
      </div>
    );
  }

  if (estado.tipo === "autenticado") {
    return <DashboardLayout perfilValidado={estado.perfil} />;
  }

  return <MainLayout />;
}

export function NotFoundPage() {
  const navigate = useNavigate();
  const perfilOutlet = useOutletContext<PerfilAutenticado | undefined>();

  let tipoCuenta = perfilOutlet?.tipoCuenta;
  if (!tipoCuenta && localStorage.getItem("token")) {
    try {
      const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
      if (typeof usuario?.tipoCuenta === "string") {
        tipoCuenta = usuario.tipoCuenta;
      }
    } catch {
      tipoCuenta = undefined;
    }
  }

  const rutaInicio = obtenerRutaInicioPorRol(tipoCuenta);
  const textoBoton = tipoCuenta ? "Volver al menú principal" : "Ir a la cartelera";

  return (
    <PageContainer>
      <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center gap-5 rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="rounded-full bg-eventos-primary-light p-4 text-eventos-primary">
          <FileQuestion className="h-12 w-12" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-eventos-primary">
            Error 404
          </p>
          <h1 className="text-2xl font-bold text-eventos-ink sm:text-3xl">
            Página no encontrada
          </h1>
          <p className="text-sm leading-relaxed text-eventos-muted-text sm:text-base">
            La ruta que intentaste abrir no existe o fue movida. Tu sesión
            actual permanece activa.
          </p>
        </div>
        <Button
          text={textoBoton}
          type="button"
          variant="primary"
          onClick={() => navigate(rutaInicio, { replace: true })}
          className="px-6 py-2.5"
        />
      </div>
    </PageContainer>
  );
}

export default NotFoundPage;
