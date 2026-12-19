import { createError } from "../utils/createError.js";
import { Sequelize } from "sequelize";
import Insumo from "../models/Insumo.js";
import MovimientoInsumo from "../models/MovimientoInsumo.js";
import Servicio from "../models/Servicio.js";
import Proveedor from "../models/Proveedor.js";
import Modelo from "../models/Modelo.js";
import Marca from "../models/Marca.js";

export async function obtenerStock() {
  try {
    const modelos = await Modelo.findAll({
      attributes: ["id", "modelo", "marcaId"],
      where: { flagHabilitado: true },
      include: [
        { model: Marca, as: "marca", attributes: ["id", "marca"], required: true },
        {
          model: Insumo,
          as: "insumos",
          attributes: ["id", "insumo"],
          through: { attributes: [] },
          where: { flagHabilitado: true },
          required: true,
        },
      ],
    });

    const stocks = await MovimientoInsumo.findAll({
      attributes: [
        "insumoId",
        [
          Sequelize.literal(
            'COALESCE(SUM(CASE WHEN "proveedorId" IS NOT NULL THEN "cantidad" WHEN "servicioId" IS NOT NULL THEN -"cantidad" ELSE 0 END), 0)'
          ),
          "stock",
        ],
      ],
      group: ["insumoId"],
      raw: true,
    });
    const stockPorInsumo = new Map(
      stocks.map((movimiento) => [movimiento.insumoId, Number(movimiento.stock)])
    );

    const filasPorInsumo = new Map();
    modelos.forEach((modelo) => {
      modelo.insumos.forEach((insumo) => {
        let fila = filasPorInsumo.get(insumo.id);
        if (!fila) {
          fila = {
            insumoId: insumo.id,
            insumo: insumo.insumo,
            compatibilidadPorMarca: new Map(),
            stock: stockPorInsumo.get(insumo.id) ?? 0,
          };
          filasPorInsumo.set(insumo.id, fila);
        }

        const modelosDeMarca = fila.compatibilidadPorMarca.get(modelo.marca.marca) || [];
        modelosDeMarca.push(modelo.modelo);
        fila.compatibilidadPorMarca.set(modelo.marca.marca, modelosDeMarca);
      });
    });

    return [...filasPorInsumo.values()]
      .map((fila) => ({
        insumoId: fila.insumoId,
        insumo: fila.insumo,
        compatibilidad: [...fila.compatibilidadPorMarca.entries()]
          .sort(([marcaA], [marcaB]) =>
            marcaA.localeCompare(marcaB, "es", { sensitivity: "base" })
          )
          .map(([marca, modelosDeMarca]) => {
            const modelosUnicos = [...new Set(modelosDeMarca)].sort((a, b) =>
              a.localeCompare(b, "es", { sensitivity: "base" })
            );
            return `${marca}: ${modelosUnicos.join(", ")}`;
          })
          .join("; "),
        stock: fila.stock,
      }))
      .sort((a, b) =>
        a.insumo.localeCompare(b.insumo, "es", { sensitivity: "base" })
      );
  } catch (err) {
    throw createError("Error al obtener stock", 500, "DB_ERROR");
  }
}

export async function RepoMovInsumosServicioService({ desde, hasta, servicio }) {
  if (!desde || !hasta || !servicio) {
    throw createError("Parámetros obligatorios faltantes", 400, "MISSING_PARAMS");
  }

  return await MovimientoInsumo.findAll({
    where: {
      servicioId: servicio,
      fecha: {
        [Sequelize.Op.between]: [
          new Date(`${desde}T00:00:00-03:00`),
          new Date(`${hasta}T23:59:59-03:00`),
        ],
      },
      flagHabilitado: true,
    },
    include: [
      { model: Insumo, as: "insumo", attributes: ["insumo"] },
      { model: Servicio, as: "servicio", attributes: ["servicio"] },
    ],
    order: [["fecha", "ASC"]],
  });
}

export async function RepoMovimientosInsumosService({ desde, hasta, insumo }) {
  if (!desde || !hasta || !insumo) {
    throw createError("Parámetros obligatorios faltantes", 400, "MISSING_PARAMS");
  }

  return await MovimientoInsumo.findAll({
    where: {
      insumoId: insumo,
      fecha: {
        [Sequelize.Op.between]: [
          new Date(`${desde}T00:00:00-03:00`),
          new Date(`${hasta}T23:59:59-03:00`),
        ],
      },
      flagHabilitado: true,
    },
    include: [
      { model: Insumo, as: "insumo", attributes: ["insumo"] },
      { model: Servicio, as: "servicio", attributes: ["servicio"] },
      { model: Proveedor, as: "proveedorInsumos", attributes: ["proveedor"] },
    ],
    order: [["fecha", "ASC"]],
  });
}

export async function RepoIngresosPorInsumoService({ desde, hasta, insumo }) {
  if (!desde || !hasta || !insumo) {
    throw createError("Parámetros obligatorios faltantes", 400, "MISSING_PARAMS");
  }

  return await MovimientoInsumo.findAll({
    where: {
      insumoId: insumo,
      tipo: "ingreso",
      fecha: {
        [Sequelize.Op.between]: [
          new Date(`${desde}T00:00:00-03:00`),
          new Date(`${hasta}T23:59:59-03:00`),
        ],
      },
      flagHabilitado: true,
    },
    include: [
      { model: Insumo, as: "insumo", attributes: ["insumo"] },
      { model: Proveedor, as: "proveedorInsumos", attributes: ["proveedor"] },
    ],
    order: [["fecha", "ASC"]],
  });
}

export async function RepoIngresosPorProveedorService({ desde, hasta, proveedor }) {
  if (!desde || !hasta || !proveedor) {
    throw createError("Parámetros obligatorios faltantes", 400, "MISSING_PARAMS");
  }

  return await MovimientoInsumo.findAll({
    where: {
      proveedorId: proveedor,
      tipo: "ingreso",
      fecha: {
        [Sequelize.Op.between]: [
          new Date(`${desde}T00:00:00-03:00`),
          new Date(`${hasta}T23:59:59-03:00`),
        ],
      },
      flagHabilitado: true,
    },
    include: [
      { model: Insumo, as: "insumo", attributes: ["insumo"] },
      { model: Proveedor, as: "proveedorInsumos", attributes: ["proveedor"] },
    ],
    order: [["fecha", "ASC"]],
  });
}
