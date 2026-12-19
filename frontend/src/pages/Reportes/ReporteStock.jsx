import FormularioMarco from "../../common/components/FormularioMarco.jsx";
import Button from "../../common/components/Button.jsx";
import useReporteStock from "./hooks/useReporteStock.js";
import generarPdfStockInsumo from "./utils/generarPdfStockInsumo.js";

export default function ReporteStock() {
  const { data } = useReporteStock();

  return (
    <FormularioMarco titulo="Informe de Stock">
      <div className="flex justify-end mb-4">
        <Button
          variant="primary"
          onClick={() => generarPdfStockInsumo(data)}
          className="bg-blue-600 text-white"
        >
          Imprimir PDF
        </Button>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-200 text-left">
            <th className="p-2 border">Insumo</th>
            <th className="p-2 border">Compatible con</th>
            <th className="p-2 border">Stock actual</th>
          </tr>
        </thead>
        <tbody>
          {data.map((i) => (
            <tr key={i.insumoId} className="border-b">
              <td className="p-2 border">{i.insumo}</td>
              <td className="p-2 border">{i.compatibilidad}</td>
              <td className="p-2 border font-bold">{i.stock}</td>
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan="3" className="p-4 text-center text-gray-500">
                No hay insumos asociados a modelos habilitados.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </FormularioMarco>
  );
}
