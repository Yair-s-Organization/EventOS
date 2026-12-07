import { useMemo, useState } from "react";
import { Button } from "../../components/atoms/Button/Button";
import { Modal } from "../../components/molecules/Modal";
import { useBitacoraGeneral } from "../admin/hooks/useBitacoraGeneral";
import { usePagination } from "../../hooks/usePagination";
import { PageContainer } from "../../components/templates/PageContainer";
import { PageHeader } from "../../components/organisms/PageHeader/PageHeader";
import { SearchField } from "../../components/molecules/SearchField";
import { FilterDropdown, type FilterOption } from "../../components/molecules/FilterDropdown";
import { DateRangeFields } from "../../components/molecules/DateRangeFields";
import { ClearFiltersButton } from "../../components/molecules/ClearFiltersButton";
import { Pagination } from "../../components/molecules/Pagination";
import { obtenerAhoraCdmx } from "../../utils/fechaHorario";

type DateFilter = "todas" | "hoy" | "ultimos_7" | "mes_actual" | "personalizado";

const estadoOptions: FilterOption[] = [
  { value: "Aceptado", label: "Aceptado" },
  { value: "En Proceso", label: "En Proceso" },
  { value: "Rechazado", label: "Rechazado" },
  { value: "Cancelado", label: "Cancelado" },
  { value: "Finalizado", label: "Finalizado" },
];

const dateOptions: FilterOption[] = [
  { value: "hoy", label: "Hoy" },
  { value: "ultimos_7", label: "Últimos 7 días" },
  { value: "mes_actual", label: "Este mes" },
  { value: "personalizado", label: "Rango personalizado" },
];

function restarDias(fechaIso: string, dias: number): string {
  const [y, m, d] = fechaIso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() - dias);
  return date.toISOString().slice(0, 10);
}

export function BitacoraGeneral() {
  const {
    bitacora,
    busqueda,
    setBusqueda,
    loading,
    modalExito,
    handleExportar,
    cerrarModalExito,
  } = useBitacoraGeneral();

  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroFecha, setFiltroFecha] = useState<DateFilter>("todas");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [horaDesde, setHoraDesde] = useState("");
  const [horaHasta, setHoraHasta] = useState("");

  const bitacoraFiltrada = useMemo(() => {
    const { fechaHoy } = obtenerAhoraCdmx();
    const inicioSemana = restarDias(fechaHoy, 7);
    const mesActual = fechaHoy.slice(0, 7);

    return bitacora.filter((item) => {
      if (filtroEstado && item.estado !== filtroEstado) {
        return false;
      }

      if (filtroFecha === "hoy" && item.fecha !== fechaHoy) {
        return false;
      }
      if (
        filtroFecha === "ultimos_7" &&
        (item.fecha < inicioSemana || item.fecha > fechaHoy)
      ) {
        return false;
      }
      if (filtroFecha === "mes_actual" && !item.fecha.startsWith(mesActual)) {
        return false;
      }
      if (filtroFecha === "personalizado") {
        if (fechaInicio && item.fecha < fechaInicio) return false;
        if (fechaFin && item.fecha > fechaFin) return false;
      }

      const horaItem = (item.hora || "").slice(0, 5);
      if (horaDesde && horaItem < horaDesde) {
        return false;
      }
      if (horaHasta && horaItem > horaHasta) {
        return false;
      }

      return true;
    });
  }, [bitacora, filtroEstado, filtroFecha, fechaInicio, fechaFin, horaDesde, horaHasta]);

  const hasFilters = Boolean(
    busqueda.trim() ||
      filtroEstado ||
      filtroFecha !== "todas" ||
      fechaInicio ||
      fechaFin ||
      horaDesde ||
      horaHasta,
  );

  const resetFilters = () => {
    setBusqueda("");
    setFiltroEstado("");
    setFiltroFecha("todas");
    setFechaInicio("");
    setFechaFin("");
    setHoraDesde("");
    setHoraHasta("");
  };

  const resetKey = `${busqueda}\0${filtroEstado}\0${filtroFecha}\0${fechaInicio}\0${fechaFin}\0${horaDesde}\0${horaHasta}`;

  const {
    currentPage: paginaActual,
    setCurrentPage: setPaginaActual,
    pageSize,
    totalItems,
    paginatedItems: bitacoraPaginada,
  } = usePagination(bitacoraFiltrada, 10, resetKey);

  return (
    <PageContainer>
      <div className="space-y-6 text-gray-800">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0 xl:max-w-sm xl:shrink-0">
            <PageHeader
              title="Bitácora de movimientos"
              description="Historial cronológico de cambios de estado y registros de eventos"
              back={{ to: "/menu-admin", label: "Volver al menú" }}
            />
          </div>

          <div className="w-full min-w-0 space-y-3 xl:max-w-3xl">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <SearchField
                value={busqueda}
                onChange={setBusqueda}
                placeholder="Buscar evento o usuario..."
                className="flex-1"
              />
              <Button
                text="Exportar"
                type="button"
                variant="primary"
                onClick={handleExportar}
                className="px-6 py-2.5 rounded-lg text-sm shadow transition-colors shrink-0"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="min-w-0">
                <FilterDropdown
                  label="Estado"
                  allLabel="Todos los estados"
                  value={filtroEstado}
                  options={estadoOptions}
                  onChange={setFiltroEstado}
                />
              </div>
              <div className="min-w-0">
                <FilterDropdown
                  label="Fecha"
                  allLabel="Todas las fechas"
                  allValue="todas"
                  value={filtroFecha}
                  options={dateOptions}
                  onChange={(value) => setFiltroFecha(value as DateFilter)}
                />
              </div>
              <label className="flex min-w-0 flex-col gap-1">
                <span className="text-xs font-semibold text-eventos-muted-text">
                  Hora desde
                </span>
                <input
                  type="time"
                  value={horaDesde}
                  onChange={(e) => setHoraDesde(e.target.value)}
                  className="min-h-10 w-full rounded-md border border-eventos-panel-border bg-eventos-surface px-3 py-2 text-sm text-eventos-ink focus:border-eventos-primary focus:outline-none"
                />
              </label>
              <label className="flex min-w-0 flex-col gap-1">
                <span className="text-xs font-semibold text-eventos-muted-text">
                  Hora hasta
                </span>
                <input
                  type="time"
                  value={horaHasta}
                  onChange={(e) => setHoraHasta(e.target.value)}
                  className="min-h-10 w-full rounded-md border border-eventos-panel-border bg-eventos-surface px-3 py-2 text-sm text-eventos-ink focus:border-eventos-primary focus:outline-none"
                />
              </label>
            </div>
          </div>
        </div>

        {filtroFecha === "personalizado" && (
          <DateRangeFields
            startDate={fechaInicio}
            endDate={fechaFin}
            onStartDateChange={setFechaInicio}
            onEndDateChange={setFechaFin}
          />
        )}

        {hasFilters && (
          <div className="flex justify-end">
            <ClearFiltersButton onClick={resetFilters} />
          </div>
        )}

        <div className="bg-white rounded-lg border border-gray-300 shadow-sm p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-300 text-gray-900 text-sm font-bold">
                <th className="py-3 px-4">Evento</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4">Usuario</th>
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4">Hora</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-gray-500">Cargando registros de bitácora...</td>
                </tr>
              ) : bitacoraFiltrada.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-gray-500">No se encontraron movimientos registrados.</td>
                </tr>
              ) : (
                bitacoraPaginada.map((item, index) => (
                  <tr key={item.idBitacoraEvento || index} className="border-b border-gray-200 hover:bg-gray-50 text-sm">
                    <td className="py-3 px-4">{item.evento}</td>
                    <td className="py-3 px-4">{item.estado}</td>
                    <td className="py-3 px-4">{item.usuario}</td>
                    <td className="py-3 px-4">{item.fecha}</td>
                    <td className="py-3 px-4">{item.hora}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!loading && totalItems > 0 && (
            <Pagination
              currentPage={paginaActual}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPaginaActual}
              itemLabel="movimientos"
            />
          )}
        </div>
        
        <div className="text-center">     
          <Modal mostrarModal={modalExito} cerrarModal={cerrarModalExito} titulo="Bitácora exportada correctamente" contenido="">
            <div className="flex justify-end pt-4">
              <Button text="Aceptar" type="button" variant="primary" onClick={cerrarModalExito} className="px-4 py-1.5 text-xs rounded-md shadow"/>
            </div>
          </Modal>
        </div>     
      </div>
    </PageContainer>
  );
}

export default BitacoraGeneral;