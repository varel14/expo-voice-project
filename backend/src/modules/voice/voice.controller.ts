import { Request, Response } from "express";
import { VoiceService } from "./voice.service";
import { asyncHandler } from "../../middleware/errorHandler";
import { logger } from "../../config/logger";

export class VoiceController {
  private voiceService = new VoiceService();

  startSession = asyncHandler(async (req: Request, res: Response) => {
    const { storeId, customerId } = req.body;
    const session = await this.voiceService.startSession({ storeId, customerId });
    logger.info(`Voice session started: ${session.id}`);
    res.status(201).json({ success: true, data: session });
  });

  getSession = asyncHandler(async (req: Request, res: Response) => {
    const session = await this.voiceService.getSession(req.params.id);
    res.json({ success: true, data: session });
  });

  endSession = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, finalOrderId } = req.body;
    const session = await this.voiceService.endSession(id, { status, finalOrderId });
    logger.info(`Voice session ended: ${id} (${status})`);
    res.json({ success: true, data: session });
  });

  addMessage = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { sender, content } = req.body;
    const message = await this.voiceService.addMessage(id, { sender, content });
    res.status(201).json({ success: true, data: message });
  });

  addEvent = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { eventType, payload } = req.body;
    const event = await this.voiceService.addEvent(id, { eventType, payload });
    res.status(201).json({ success: true, data: event });
  });

  getActiveSessions = asyncHandler(async (req: Request, res: Response) => {
    const { storeId } = req.query as any;
    const sessions = await this.voiceService.getActiveSessions(storeId);
    res.json({ success: true, data: sessions });
  });

  updateSessionCustomer = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { customerId } = req.body;
    const session = await this.voiceService.updateSessionCustomer(id, customerId);
    res.json({ success: true, data: session });
  });
}
