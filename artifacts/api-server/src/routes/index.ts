import { Router, type IRouter } from "express";
import healthRouter from "./health";
import propuestasRouter from "./propuestas";

const router: IRouter = Router();

router.use(healthRouter);
router.use(propuestasRouter);

export default router;
