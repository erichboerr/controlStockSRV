import FormularioMarco from "../../common/components/FormularioMarco.jsx";
import InputGeneric from "../../common/components/InputGeneric.jsx";
import Button from "../../common/components/Button.jsx";
import useListarImpresoraPorSerie from "./hooks/useListarImpresoraPorSerie.jsx";

export default function ListarImpresoraPorSerie() {
  const { numeroSerie, setNumeroSerie, impresora, buscado, cargando, buscar, handleCancelar } = useListarImpresoraPorSerie();
  const entregaVigente = impresora?.servicios?.find((registro) => !registro.fechaRetiro);

  return (
    <FormularioMarco titulo="Impresora por número de serie" descripcion="Ingrese el número de serie para consultar su ubicación y estado.">
      <form className="space-y-6" onSubmit={buscar}>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Número de serie</label>
          <InputGeneric value={numeroSerie} onChange={(event) => setNumeroSerie(event.target.value)} placeholder="Ingrese el número de serie" icono="bi-upc-scan" requerido />
        </div>
        <div className="flex justify-end">
          <Button type="submit" disabled={cargando || !numeroSerie.trim()}>{cargando ? "Buscando..." : "Buscar"}</Button>
        </div>

        {buscado && impresora && (
          <div className="p-4 border rounded-lg bg-gray-50 space-y-2" aria-live="polite">
            <div className="font-semibold text-gray-800"><i className="bi-printer mr-2 text-gray-600" />{impresora.impresora?.marca?.marca} {impresora.impresora?.modelo?.modelo}</div>
            <div className="text-sm text-gray-600">Serie: {impresora.numeroSerie}</div>
            {!impresora.flagHabilitado ? (
              <div className="text-sm font-medium text-red-700">Estado: dada de baja{impresora.fechaBaja ? ` (${new Date(impresora.fechaBaja).toLocaleDateString()})` : ""}</div>
            ) : entregaVigente ? (
              <div className="text-sm font-medium text-blue-700">Estado: entregada al servicio {entregaVigente.servicio?.servicio || ""}</div>
            ) : (
              <div className="text-sm font-medium text-green-700">Estado: activa y disponible; no está entregada a ningún servicio.</div>
            )}
          </div>
        )}
        {buscado && !impresora && <div className="text-gray-500 text-sm" role="status">No se encontró una impresora con ese número de serie.</div>}

        <div className="flex justify-end pt-4">
          <Button type="button" variant="secondary" onClick={handleCancelar}>Cerrar</Button>
        </div>
      </form>
    </FormularioMarco>
  );
}
