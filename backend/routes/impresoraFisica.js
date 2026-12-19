import { authMiddleware } from "../middlewares/authMiddleware.js";
import express from "express";
import {
  ListarImpresorasFisicas,
  IngresarImpresoraFisica,
  IngresarImpresorasFisicasBulk,
  ListarSeriesDisponibles,
  darDeBajaImpresora,
  actualizarSerieImpresora,
  buscarImpresoraPorSerie,
} from "../controllers/impresoraFisicaController.js";


const router = express.Router();

router.get( "/",authMiddleware, ListarImpresorasFisicas);
router.get( "/series",authMiddleware, ListarSeriesDisponibles);
router.get("/serie/:numeroSerie", authMiddleware, buscarImpresoraPorSerie);


router.post( "/", authMiddleware,IngresarImpresoraFisica);
router.post( "/bulk", authMiddleware, IngresarImpresorasFisicasBulk);

router.put( "/baja",authMiddleware, darDeBajaImpresora);
router.put( "/:id", authMiddleware,actualizarSerieImpresora);

export default router;
