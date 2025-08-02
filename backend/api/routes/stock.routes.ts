import { Request, Response, Router } from 'express';
import { Product } from '../models/product.model';
import { Category } from '../models/category.model';

const router = Router();

router.get('/stock-clear', async (req: Request, res: Response) => {
  try {
    const stock = await Product.find();
    for (const item of stock) {
      if (item.inventoryDetails) {
        item.inventoryDetails.totalStock = 0;
        item.inventoryDetails.remainingStock = 0;
        item.inventoryDetails.usedStock = 0;
      }
      await item.save();
    }
    res.status(200).send('Stock cleared');
  } catch (error) {
    res.send(error);
  }
});

router.patch('/restore-id', async (req: Request, res: Response) => {
  try {
    const originalSubCategoryId = '67bd1c3ca9ee8525921669e6';
    const categoryId = '6795ff2a1f53cdce8bdf0aca';

    const currentSubCategoryId = '684d95d178f1a39dc6be8177';
    const category = await Category.findById(categoryId);

    console.log(category, 'category');
    if (category) {
      const subCategory: any = category?.subCategories.find(
        (subCategory: any) => {
          return subCategory._id == currentSubCategoryId;
        }
      );

      if (subCategory) {
        subCategory._id = originalSubCategoryId;
        await category.save();
        console.log(subCategory, 'subCategory');
        res.status(200).json({
          msg: 'Sub category id restored',
          subCategory,
          category,
        });
      }
    }
  } catch (error) {
    res.send(error);
  }
});

export default router;
