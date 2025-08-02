import { isAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import { Coupon } from "../models/coupons.model";
import createModelRoutes from "../utilities/createModelRoute";
const router = createModelRoutes('/coupon',Coupon,{
    create:[isAuthenticated,isAdmin],
    update:[isAuthenticated,isAdmin],
    delete:[isAuthenticated,isAdmin]
})
export default router;