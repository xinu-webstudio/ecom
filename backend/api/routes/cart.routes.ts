import createModelRoutes from "../utilities/createModelRoute";
import CartModel from "../models/cart.model";
import {isAuthenticated} from "../middlewares/auth.middleware";
const router = createModelRoutes("/cart",CartModel,{
    create:[isAuthenticated],
    update:[isAuthenticated],
    delete:[isAuthenticated]
})
export default router;