import { Request, Response } from "express";
import { StoresService } from "./stores.service";
import { asyncHandler } from "../../middleware/errorHandler";
import { logger } from "../../config/logger";

export class StoresController {
  private storesService = new StoresService();

  create = asyncHandler(async (req: Request, res: Response) => {
    const store = await this.storesService.create(req.body);
    logger.info(`Store created: ${store.id}`);
    res.status(201).json({ success: true, data: store });
  });

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const { page = 1, limit = 20, status } = req.query as any;
    const result = await this.storesService.getAll({
      page: Number(page),
      limit: Number(limit),
      status,
    });
    res.json({ success: true, data: result.items, meta: result.meta });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const store = await this.storesService.getById(req.params.id);
    res.json({ success: true, data: store });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const store = await this.storesService.update(req.params.id, req.body);
    logger.info(`Store updated: ${store.id}`);
    res.json({ success: true, data: store });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await this.storesService.delete(req.params.id);
    logger.info(`Store deleted: ${req.params.id}`);
    res.status(204).send();
  });

  // Store Users
  addUser = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.storesService.addUser(req.params.id, req.body);
    logger.info(`User ${req.body.userId} added to store ${req.params.id}`);
    res.status(201).json({ success: true, data: result });
  });

  removeUser = asyncHandler(async (req: Request, res: Response) => {
    await this.storesService.removeUser(req.params.id, req.params.userId);
    logger.info(`User ${req.params.userId} removed from store ${req.params.id}`);
    res.status(204).send();
  });

  getStoreUsers = asyncHandler(async (req: Request, res: Response) => {
    const users = await this.storesService.getStoreUsers(req.params.id);
    res.json({ success: true, data: users });
  });
}
