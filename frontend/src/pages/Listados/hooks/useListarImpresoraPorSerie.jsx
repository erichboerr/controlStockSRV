import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../../common/config/axiosInstance.js";
import { impresoraFisicaUrl } from "../../../config/env.js";
import { useToast } from "../../../common/hooks/useToast.js";

export default function useListarImpresoraPorSerie() {
  const [numeroSerie, setNumeroSerie] = useState("");
  const [impresora, setImpresora] = useState(null);
  const [buscado, setBuscado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const buscar = async (event) => {
    event.preventDefault();
    const serie = numeroSerie.trim();
    if (!serie) return;

    setCargando(true);
    setBuscado(false);
    setImpresora(null);
    try {
      const res = await axios.get(`${impresoraFisicaUrl}/serie/${encodeURIComponent(serie)}`);
      setImpresora(res.data);
    } catch (error) {
      if (error.response?.status !== 404) {
        addToast("❌ Error al buscar la impresora", "danger");
      }
    } finally {
      setBuscado(true);
      setCargando(false);
    }
  };

  const handleCancelar = () => navigate("/");

  return { numeroSerie, setNumeroSerie, impresora, buscado, cargando, buscar, handleCancelar };
}
