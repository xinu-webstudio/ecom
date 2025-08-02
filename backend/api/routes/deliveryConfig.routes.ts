import createModelRoute from "../utilities/createModelRoute";
import {Router} from "express";
import {distanceRate, flatRate, freeDelivery, minimumThreshold} from "../models/delivery.model";
const router = Router();
const baseRoute ='/deliveryConfig';
const flatRateRoutes = createModelRoute(`${baseRoute}/flatRate`,flatRate)
const distanceRateRoutes = createModelRoute(`${baseRoute}/distanceRate`,distanceRate)
const minimumThresholdRoutes = createModelRoute(`${baseRoute}/minThreshold`,minimumThreshold)
const freeDeliveryRoutes = createModelRoute(`${baseRoute}/deliveryRate`,freeDelivery)
router.use(flatRateRoutes);
router.use(distanceRateRoutes);
router.use(minimumThresholdRoutes);
router.use(freeDeliveryRoutes);
export default router;