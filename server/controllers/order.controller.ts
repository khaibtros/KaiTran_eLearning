import { NextFunction, Request, Response } from "express";
import { CatchAsyncError } from "../middleware/catchAsyncErrors";
import ErrorHandler from "../utils/ErrorHandler";
import { IOrder, PayOSPaymentInfo } from "../models/order.Model";
import userModel from "../models/user.model";
import CourseModel, { ICourse } from "../models/course.model";
import path from "path";
import ejs from "ejs";
import sendMail from "../utils/sendMail";
import NotificationModel from "../models/notification.Model";
import { getAllOrdersService, newOrder } from "../services/order.service";
import { redis } from "../utils/redis";
import { createPaymentLink, generateOrderCode, verifyWebhookSignature, PayOSWebhookData } from "../utils/payos";
import OrderModel from "../models/order.Model";
require("dotenv").config();

// create order
export const createOrder = CatchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { courseId, payment_info } = req.body as IOrder;

      const user = await userModel.findById(req.user?._id);

      const courseExistInUser = user?.courses.some(
        (course: any) => course._id.toString() === courseId
      );

      if (courseExistInUser) {
        return next(
          new ErrorHandler("You have already purchased this course", 400)
        );
      }

      const course: ICourse | null = await CourseModel.findById(courseId);

      if (!course) {
        return next(new ErrorHandler("Course not found", 404));
      }

      // Check if payment was successful
      if (payment_info && payment_info.status === "PAID") {
        const data: any = {
          courseId: course._id,
          userId: user?._id,
          payment_info,
        };

        const mailData = {
          order: {
            _id: course._id.toString().slice(0, 6),
            name: course.name,
            price: course.price,
            date: new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            }),
          },
        };

        try {
          if (user) {
            await sendMail({
              email: user.email,
              subject: "Order Confirmation",
              template: "order-confirmation.ejs",
              data: mailData,
            });
          }
        } catch (error: any) {
          return next(new ErrorHandler(error.message, 500));
        }

        user?.courses.push({ courseId: course?._id.toString() });

        await redis.set(req.user?._id as string, JSON.stringify(user));

        await user?.save();

        await NotificationModel.create({
          user: user?._id,
          title: "New Order",
          message: `You have a new order from ${course?.name}`,
        });

        course.purchased = course.purchased + 1;

        await course.save();

        newOrder(data, res, next);
      } else {
        return next(new ErrorHandler("Payment not completed!", 400));
      }
    } catch (error: any) {
      return next(new ErrorHandler(error.message, 500));
    }
  }
);

// get All orders --- only for admin
export const getAllOrders = CatchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      getAllOrdersService(res);
    } catch (error: any) {
      return next(new ErrorHandler(error.message, 500));
    }
  }
);

// create PayOS payment link
export const createPayOSPayment = CatchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { courseId, amount, description } = req.body;
      const userId = req.user?._id;

      if (!courseId || !amount) {
        return next(new ErrorHandler("Course ID and amount are required", 400));
      }

      const course = await CourseModel.findById(courseId);
      if (!course) {
        return next(new ErrorHandler("Course not found", 404));
      }

      const orderCode = generateOrderCode();
      const returnUrl = `${process.env.CLIENT_URL}/course-access/${courseId}?payment=success`;
      const cancelUrl = `${process.env.CLIENT_URL}/course/${courseId}?payment=cancelled`;

      const paymentData = {
        orderCode,
        amount: amount * 100, // Convert to cents (PayOS expects amount in smallest currency unit)
        description: description || `Payment for ${course.name}`,
        items: [
          {
            name: course.name,
            quantity: 1,
            price: amount * 100,
          },
        ],
        returnUrl,
        cancelUrl,
      };

      const paymentLinkResponse = await createPaymentLink(paymentData);

      // Save order to database
      const orderData = {
        courseId,
        userId,
        orderCode,
        amount: amount * 100,
        currency: "VND",
        status: "PENDING",
        payment_info: {
          orderCode,
          amount: amount * 100,
          description: paymentData.description,
          paymentLinkId: paymentLinkResponse.data.paymentLinkId,
          status: "PENDING",
          returnUrl,
          cancelUrl,
        },
      };

      await OrderModel.create(orderData);

      res.status(201).json({
        success: true,
        paymentUrl: paymentLinkResponse.data.checkoutUrl,
        orderCode,
      });
    } catch (error: any) {
      return next(new ErrorHandler(error.message, 500));
    }
  }
);

// PayOS webhook handler
export const payOSWebhook = CatchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const webhookData: PayOSWebhookData = req.body;

      // Verify webhook signature
      if (!verifyWebhookSignature(webhookData)) {
        return next(new ErrorHandler("Invalid webhook signature", 400));
      }

      const { orderCode, amount, code, desc } = webhookData.data;

      // Find the order
      const order = await OrderModel.findOne({ orderCode });
      if (!order) {
        return next(new ErrorHandler("Order not found", 404));
      }

      // Update order status based on payment result
      if (code === "00") {
        // Payment successful
        order.status = "PAID";
        order.payment_info.status = "PAID";
        order.payment_info.webhookData = webhookData.data;
        await order.save();

        // Trigger order completion process
        const user = await userModel.findById(order.userId);
        const course = await CourseModel.findById(order.courseId);

        if (user && course) {
          // Add course to user's courses
          user.courses.push({ courseId: course._id.toString() });
          await user.save();

          // Update course purchase count
          course.purchased = course.purchased + 1;
          await course.save();

          // Send notification
          await NotificationModel.create({
            user: user._id,
            title: "Payment Successful",
            message: `Your payment for ${course.name} has been completed successfully`,
          });

          // Send confirmation email
          const mailData = {
            order: {
              _id: course._id.toString().slice(0, 6),
              name: course.name,
              price: course.price,
              date: new Date().toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              }),
            },
          };

          try {
            await sendMail({
              email: user.email,
              subject: "Order Confirmation",
              template: "order-confirmation.ejs",
              data: mailData,
            });
          } catch (error: any) {
            console.error("Error sending confirmation email:", error);
          }
        }
      } else {
        // Payment failed
        order.status = "CANCELLED";
        order.payment_info.status = "CANCELLED";
        await order.save();
      }

      res.status(200).json({ success: true });
    } catch (error: any) {
      return next(new ErrorHandler(error.message, 500));
    }
  }
);

// get payment status
export const getPaymentStatus = CatchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { orderCode } = req.params;

      const order = await OrderModel.findOne({ orderCode });
      if (!order) {
        return next(new ErrorHandler("Order not found", 404));
      }

      res.status(200).json({
        success: true,
        order: {
          orderCode: order.orderCode,
          status: order.status,
          amount: order.amount,
          courseId: order.courseId,
        },
      });
    } catch (error: any) {
      return next(new ErrorHandler(error.message, 500));
    }
  }
);
