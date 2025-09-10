import express from "express";
import { authorizeRoles, isAutheticated } from "../middleware/auth";
import {
  createOrder,
  getAllOrders,
  createPayOSPayment,
  payOSWebhook,
  getPaymentStatus
} from "../controllers/order.controller";
const orderRouter = express.Router();

orderRouter.post("/create-order", isAutheticated, createOrder);

orderRouter.get(
  "/get-orders",
  isAutheticated,
  authorizeRoles("admin"),
  getAllOrders
);

// PayOS payment routes
orderRouter.post("/payment/create", isAutheticated, createPayOSPayment);
orderRouter.post("/payment/webhook", payOSWebhook);
orderRouter.get("/payment/status/:orderCode", getPaymentStatus);

export default orderRouter;
