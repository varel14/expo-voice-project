import { Request, Response } from "express";
import { CustomersService } from "./customers.service";
import { asyncHandler } from "../../middleware/errorHandler";
import { logger } from "../../config/logger";

export class CustomersController {
  private customersService = new CustomersService();

  create = asyncHandler(async (req: Request, res: Response) => {
    const customer = await this.customersService.create(req.body);
    logger.info(`Customer created: ${customer.id}`);
    res.status(201).json({ success: true, data: customer });
  });

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const { page = 1, limit = 20, storeId, search } = req.query as any;
    const result = await this.customersService.getAll({
      page: Number(page),
      limit: Number(limit),
      storeId,
      search,
    });
    res.json({ success: true, data: result.items, meta: result.meta });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const customer = await this.customersService.getById(req.params.id);
    res.json({ success: true, data: customer });
  });

  getByPhone = asyncHandler(async (req: Request, res: Response) => {
    const { phone } = req.query as any;
    const customer = await this.customersService.getByPhone(phone);
    res.json({ success: true, data: customer });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const customer = await this.customersService.update(req.params.id, req.body);
    logger.info(`Customer updated: ${customer.id}`);
    res.json({ success: true, data: customer });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await this.customersService.delete(req.params.id);
    logger.info(`Customer deleted: ${req.params.id}`);
    res.status(204).send();
  });

  // Addresses
  addAddress = asyncHandler(async (req: Request, res: Response) => {
    const address = await this.customersService.addAddress(req.params.id, req.body);
    res.status(201).json({ success: true, data: address });
  });

  getAddresses = asyncHandler(async (req: Request, res: Response) => {
    const addresses = await this.customersService.getAddresses(req.params.id);
    res.json({ success: true, data: addresses });
  });

  updateAddress = asyncHandler(async (req: Request, res: Response) => {
    const address = await this.customersService.updateAddress(
      req.params.addressId,
      req.body
    );
    res.json({ success: true, data: address });
  });

  deleteAddress = asyncHandler(async (req: Request, res: Response) => {
    await this.customersService.deleteAddress(req.params.addressId);
    res.status(204).send();
  });
}
