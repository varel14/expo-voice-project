import { Request, Response } from "express";
import { OrdersService } from "./orders.service";
import { asyncHandler } from "../../middleware/errorHandler";
import { logger } from "../../config/logger";

export class OrdersController {
  private ordersService = new OrdersService();

  create = asyncHandler(async (req: Request, res: Response) => {
    const order = await this.ordersService.create(req.body);
    logger.info(`Order created: ${order?.orderNumber}`);
    res.status(201).json({ success: true, data: order });
  });

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const { page = 1, limit = 20, storeId, customerId, status } = req.query as any;
    const result = await this.ordersService.getAll({
      page: Number(page),
      limit: Number(limit),
      storeId,
      customerId,
      status,
    });
    res.json({ success: true, data: result.items, meta: result.meta });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const order = await this.ordersService.getById(req.params.id);
    res.json({ success: true, data: order });
  });

  getByNumber = asyncHandler(async (req: Request, res: Response) => {
    const order = await this.ordersService.getByNumber(req.params.orderNumber);
    res.json({ success: true, data: order });
  });

  updateStatus = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;
    const order = await this.ordersService.updateStatus(id, status);
    logger.info(`Order ${id} status updated to ${status}`);
    res.json({ success: true, data: order });
  });

  cancelOrder = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const order = await this.ordersService.cancelOrder(id);
    logger.info(`Order ${id} cancelled`);
    res.json({ success: true, data: order });
  });

  createPayment = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { provider, amount } = req.body;
    const payment = await this.ordersService.createPayment(id, provider, amount);
    logger.info(`Payment created for order ${id}`);
    res.status(201).json({ success: true, data: payment });
  });
}
