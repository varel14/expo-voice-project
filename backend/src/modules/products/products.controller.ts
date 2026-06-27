import { Request, Response } from "express";
import { ProductsService } from "./products.service";
import { asyncHandler } from "../../middleware/errorHandler";
import { logger } from "../../config/logger";

export class ProductsController {
  private productsService = new ProductsService();

  // Categories
  createCategory = asyncHandler(async (req: Request, res: Response) => {
    const category = await this.productsService.createCategory(req.body);
    logger.info(`Category created: ${category.id}`);
    res.status(201).json({ success: true, data: category });
  });

  getCategories = asyncHandler(async (req: Request, res: Response) => {
    const { storeId } = req.params;
    const categories = await this.productsService.getCategories(storeId);
    res.json({ success: true, data: categories });
  });

  updateCategory = asyncHandler(async (req: Request, res: Response) => {
    const category = await this.productsService.updateCategory(req.params.id, req.body);
    res.json({ success: true, data: category });
  });

  deleteCategory = asyncHandler(async (req: Request, res: Response) => {
    await this.productsService.deleteCategory(req.params.id);
    res.status(204).send();
  });

  // Products
  create = asyncHandler(async (req: Request, res: Response) => {
    const product = await this.productsService.create(req.body);
    logger.info(`Product created: ${product.id}`);
    res.status(201).json({ success: true, data: product });
  });

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const { page = 1, limit = 20, storeId, categoryId, search, isAvailable } = req.query as any;
    const result = await this.productsService.getAll({
      page: Number(page),
      limit: Number(limit),
      storeId,
      categoryId,
      search,
      isAvailable: isAvailable !== undefined ? isAvailable === "true" : undefined,
    });
    res.json({ success: true, data: result.items, meta: result.meta });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const product = await this.productsService.getById(req.params.id);
    res.json({ success: true, data: product });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const product = await this.productsService.update(req.params.id, req.body);
    logger.info(`Product updated: ${product.id}`);
    res.json({ success: true, data: product });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await this.productsService.delete(req.params.id);
    logger.info(`Product deleted: ${req.params.id}`);
    res.status(204).send();
  });

  // Variants
  addVariant = asyncHandler(async (req: Request, res: Response) => {
    const variant = await this.productsService.addVariant(req.params.id, req.body);
    res.status(201).json({ success: true, data: variant });
  });

  removeVariant = asyncHandler(async (req: Request, res: Response) => {
    await this.productsService.removeVariant(req.params.variantId);
    res.status(204).send();
  });
}
