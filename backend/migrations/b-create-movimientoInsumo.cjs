"use strict";
const { Sequelize } = require("sequelize");

/**
 * Migración: tabla movimiento_insumo (ingresos y egresos de insumos).
 *
 * Cambio respecto a la versión anterior: SOLO el `down`. El `up` y el
 * esquema resultante quedan idénticos, así que no afecta a bases ya migradas.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
  // ───────────────────────── UP: crea la tabla ─────────────────────────
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("movimiento_insumo", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },

      // En Postgres este ENUM crea un tipo propio:
      // "enum_movimiento_insumo_tipo". Ese tipo vive aparte de la tabla.
      tipo: {
        type: Sequelize.ENUM("ingreso", "egreso"),
        allowNull: false,
      },
      cantidad: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      fecha: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      // FK al insumo: si se borra el insumo, se borran sus movimientos.
      insumoId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "insumos", key: "id" },
        onDelete: "CASCADE",
      },

      // FK al proveedor (solo ingresos): si se borra, queda en NULL.
      proveedorId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "proveedores", key: "id" },
        onDelete: "SET NULL",
      },
      remito: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      // FK al servicio (solo egresos): si se borra, queda en NULL.
      servicioId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "servicios", key: "id" },
        onDelete: "SET NULL",
      },

      flagHabilitado: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },

      // Timestamps y borrado lógico (paranoid).
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });
  },

  // ──────────────────────── DOWN: revierte todo ────────────────────────
  async down(queryInterface, Sequelize) {
    // 1) Borra la tabla.
    await queryInterface.dropTable("movimiento_insumo");

    // 2) Borra el tipo ENUM. dropTable NO lo elimina en Postgres cuando se
    //    corre desde sequelize-cli (no hay modelos registrados). Sin este
    //    paso, el siguiente `migrate` falla con:
    //    type "enum_movimiento_insumo_tipo" already exists
    //    IF EXISTS lo vuelve idempotente.
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_movimiento_insumo_tipo";'
    );
  },
};