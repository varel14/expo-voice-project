import { Request, Response } from "express";
import { InventoryService } from "./inventory.service";
import { asyncHandler } from "../../middleware/errorHandler";
import { logger } from "../../config/logger";

export class InventoryController {
  private inventoryService = new InventoryService();

  getByProductId = asyncHandler(async (req: Request, res: Response) => {
    const inventory = await this.inventoryService.getByProductId(req.params.productId);
    res.json({ success: true, data: inventory });
  });

  updateStock = asyncHandler(async (req: Request, res: Response) => {
    const inventory = await this.inventoryService.updateStock(
      req.params.productId,
      req.body
    );
    logger.info(`Stock updated for product: ${req.params.productId}`);
    res.json({ success: true, data: inventory });
  });

  adjustStock = asyncHandler(async (req: Request, res: Response) => {
    const inventory = await this.inventoryService.adjustStock(
      req.params.productId,
      req.body
    );
    logger.info(`Stock adjusted for product: ${req.params.productId}`);
    res.json({ success: true, data: inventory });
  });

  getLowStock = asyncHandler(async (req: Request, res: Response) => {
    const { storeId } = req.query as any;
    const items = await this.inventoryService.getLowStock(storeId);
    res.json({ success: true, data: items });
  });

  getStoreInventory = asyncHandler(async (req: Request, res: Response) => {
    const { page = 1, limit = 20 } = req.query as any;
    const result = await this.inventoryService.getStoreInventory(
      req.params.storeId,
      Number(page),
      Number(limit)
    );
    res.json({ success: true, data: result.items, meta: result.meta });
  });
}
