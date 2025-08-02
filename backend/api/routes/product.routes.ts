import { isAdmin, isAuthenticated } from './../middlewares/auth.middleware';
import createModelRoutes from '../utilities/createModelRoute';
import { Product } from '../models/product.model';
import { upload } from '../utilities/multer';
import { processFilesMiddleware } from '../utilities/fileHandler';
import { Request, Response } from 'express';

const router = createModelRoutes('/product', Product, {
  delete: [isAuthenticated, isAdmin],
  getAll: [],
  create: [
    isAuthenticated,
    // isAdmin,
    upload.any(),
    processFilesMiddleware,
  ],
  update: [
    isAuthenticated,
    // isAdmin,
    upload.any(),
    processFilesMiddleware,
  ],
});

router.get('/soft-reset', async (req: Request, res: Response) => {
  let totalCount = 0;
  const minute = new Date().getMinutes();
  const hours = new Date().getHours();
  const seconds = new Date().getSeconds();
  const time = hours + ':' + minute + ':' + seconds;
  console.log(time, 'Starting time');
  const products = await Product.find({});
  // console.log(products);

  for (const product of products) {
    const productInventoryDetails = product?.inventoryDetails;

    if (product?.attributes?.length === 1 && productInventoryDetails) {
      if (
        (productInventoryDetails.remainingStock !== 0 &&
          product.attributes[0].remainingStock === 0) ||
        (productInventoryDetails.remainingStock !== 0 &&
          product.attributes[0].remainingStock === 0) ||
        (productInventoryDetails.usedStock !== 0 &&
          product.attributes[0].usedStock === 0)
      ) {
        product.attributes[0].remainingStock =
          productInventoryDetails.remainingStock;
        product.attributes[0].totalStock = productInventoryDetails.totalStock;
        product.attributes[0].usedStock = productInventoryDetails.usedStock;
        await product.save();
        totalCount++;
      }
    }
  }

  const min = new Date().getMinutes();
  const hrs = new Date().getHours();
  const secs = new Date().getSeconds();
  const finished = hrs + ':' + min + ':' + secs;

  console.log(finished, 'ending time');

  res.json({
    message: 'Soft reset completed',
    products: products,
    totalProudctsUpdated: totalCount,
    totalProducts: products.length,
  });
});
export default router;
