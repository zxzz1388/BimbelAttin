import { Router, type IRouter } from "express";
import healthRouter from "./health";
import statsRouter from "./stats";
import authRouter from "./auth";
import branchesRouter from "./branches";
import registrationsRouter from "./registrations";
import videosRouter from "./videos";
import photosRouter from "./photos";
import graduatesRouter from "./graduates";
import discountsRouter from "./discounts";
import tryoutsRouter from "./tryouts";
import appsRouter from "./apps";
import storageRouter from "./storage";
import paymentsRouter from "./payments";
import programsRouter from "./programs";
import configRouter from "./config";

const router: IRouter = Router();

router.use(healthRouter);
router.use(statsRouter);
router.use(authRouter);
router.use(branchesRouter);
router.use(registrationsRouter);
router.use(videosRouter);
router.use(photosRouter);
router.use(graduatesRouter);
router.use(discountsRouter);
router.use(tryoutsRouter);
router.use(appsRouter);
router.use(storageRouter);
router.use(paymentsRouter);
router.use(programsRouter);
router.use(configRouter);

export default router;
