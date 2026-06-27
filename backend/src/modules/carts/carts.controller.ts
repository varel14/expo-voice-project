import { Request, Response } from "express";
import { CartsService } from "./carts.service";
import { asyncHandler } from "../../middleware/errorHandler";
import { logger } from "../../config/logger";

export class CartsController {
  private cartsService = new CartsService();

  create = asyncHandler(async (req: Request, res: Response) => {
    const { customerId, voiceSessionId } = req.body;
    const cart = await this.cartsService.create(customerId, voiceSessionId);
    logger.info(`Cart created: ${cart.id}`);
    res.status(201).json({ success: true, data: cart });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const cart = await this.cartsService.getById(req.params.id);
    res.json({ success: true, data: cart });
  });

  getActiveByCustomer = asyncHandler(async (req: Request, res: Response) => {
    const { customerId } = req.params;
    const cart = await this.cartsService.getActiveByCustomer(customerId);
    res.json({ success: true, data: cart });
  });

  addItem = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const item = await this.cartsService.addItem(id, req.body);
    logger.info(`Item added to cart ${id}: ${item.id}`);
    res.status(201).json({ success: true, data: item });
  });

  updateItem = asyncHandler(async (req: Request, res: Response) => {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const item = await this.cartsService.updateItem(itemId, quantity);
    logger.info(`Cart item updated: ${itemId}`);
    res.json({ success: true, data: item });
  });

  removeItem = asyncHandler(async (req: Request, res: Response) => {
    const { itemId } = req.params;
    await this.cartsService.removeItem(itemId);
    logger.info(`Cart item removed: ${itemId}`);
    res.status(204).send();
  });

  getCartTotal = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const total = await this.cartsService.getCartTotal(id);
    res.json({ success: true, data: { total } });
  });
}
