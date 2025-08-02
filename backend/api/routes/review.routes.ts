import createModelRoutes from "../utilities/createModelRoute"
import {Review} from "../models/review.model";
import {isAuthenticated} from "../middlewares/auth.middleware";
const reviewRouter= createModelRoutes("/review",Review,{
    create:[isAuthenticated],
    update:[isAuthenticated],
    delete:[isAuthenticated]
})
export default reviewRouter;