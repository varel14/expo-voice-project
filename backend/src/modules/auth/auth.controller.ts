import { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { asyncHandler } from "../../middleware/errorHandler";
import { logger } from "../../config/logger";

export class AuthController {
  private authService = new AuthService();

  register = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.authService.register(req.body);
    const logMsg = result.customer ? `Customer registered: ${result.user.email}` : `User registered: ${result.user.email}`;
    logger.info(logMsg);
    res.status(201).json({ success: true, data: result });
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.authService.login(req.body);
    const logMsg = result.customer ? `Customer logged in: ${result.user.email}` : `User logged in: ${result.user.email}`;
    logger.info(logMsg);
    res.json({ success: true, data: result });
  });

  getMe = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.authService.getMe(req.user!.id);
    let customer = null;
    if (user.role === "CUSTOMER") {
      const customerData = await this.authService.getCustomerProfile(req.user!.id);
      customer = customerData;
    }
    res.json({ success: true, data: { user, customer } });
  });

  changePassword = asyncHandler(async (req: Request, res: Response) => {
    await this.authService.changePassword(req.user!.id, req.body);
    res.json({ success: true, data: { message: "Password changed successfully" } });
  });
}
