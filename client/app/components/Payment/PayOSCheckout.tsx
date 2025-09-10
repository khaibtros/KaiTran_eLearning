"use client";
import { styles } from "@/app/styles/style";
import { useCreatePayOSPaymentMutation, useGetPaymentStatusQuery } from "@/redux/features/orders/ordersApi";
import { redirect } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import socketIO from "socket.io-client";
import { FaSpinner } from "react-icons/fa";

const ENDPOINT = process.env.NEXT_PUBLIC_SOCKET_SERVER_URI || "";
const socketId = socketIO(ENDPOINT, { transports: ["websocket"] });

type Props = {
  setOpen: any;
  data: any;
  user: any;
  refetch: any;
};

const PayOSCheckout = ({ data, user, refetch, setOpen }: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  const [orderCode, setOrderCode] = useState<number | null>(null);
  
  const [createPayOSPayment, { error: paymentError }] = useCreatePayOSPaymentMutation();
  const { data: paymentStatus } = useGetPaymentStatusQuery(orderCode!, {
    skip: !orderCode,
    pollingInterval: 3000, // Poll every 3 seconds
  });

  const handlePayment = async () => {
    if (!data || !user) {
      toast.error("Missing required data");
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await createPayOSPayment({
        courseId: data._id,
        amount: data.price,
        description: `Payment for ${data.name}`,
      }).unwrap();

      if (result.success && result.paymentUrl) {
        setOrderCode(result.orderCode);
        
        // Redirect to PayOS payment page
        window.open(result.paymentUrl, '_blank');
        
        toast.success("Redirecting to payment page...");
      } else {
        toast.error("Failed to create payment link");
      }
    } catch (error: any) {
      console.error("Payment creation error:", error);
      toast.error(error?.data?.message || "Failed to create payment");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle payment status updates
  useEffect(() => {
    if (paymentStatus?.success && paymentStatus.order) {
      const { status } = paymentStatus.order;
      
      if (status === "PAID") {
        toast.success("Payment successful!");
        refetch();
        socketId.emit("notification", {
          title: "New Order",
          message: `You have a new order from ${data.name}`,
          userId: user._id,
        });
        setOpen(false);
        redirect(`/course-access/${data._id}`);
      } else if (status === "CANCELLED") {
        toast.error("Payment was cancelled");
        setOpen(false);
      } else if (status === "EXPIRED") {
        toast.error("Payment link has expired");
        setOpen(false);
      }
    }
  }, [paymentStatus, data, user, refetch, setOpen]);

  // Handle payment errors
  useEffect(() => {
    if (paymentError) {
      if ("data" in paymentError) {
        const errorMessage = paymentError as any;
        toast.error(errorMessage.data.message);
      }
      setIsLoading(false);
    }
  }, [paymentError]);

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Complete Your Purchase
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          You will be redirected to PayOS secure payment page to complete your purchase.
        </p>
      </div>

      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-700 dark:text-gray-300">Course:</span>
          <span className="font-semibold text-gray-900 dark:text-white">{data.name}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-700 dark:text-gray-300">Price:</span>
          <span className="font-bold text-lg text-green-600 dark:text-green-400">
            {data.price === 0 ? "Free" : `${data.price}$`}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <button
          onClick={handlePayment}
          disabled={isLoading}
          className={`${styles.button} w-full !h-[50px] text-lg font-semibold ${
            isLoading ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <FaSpinner className="animate-spin mr-2" />
              Creating Payment...
            </div>
          ) : (
            "Pay with PayOS"
          )}
        </button>

        {orderCode && (
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Order Code: {orderCode}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              Please complete payment in the new window. This page will update automatically.
            </p>
          </div>
        )}

        <div className="text-center">
          <button
            onClick={() => setOpen(false)}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-sm"
          >
            Cancel
          </button>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
          Payment Methods Supported:
        </h3>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <li>• Credit/Debit Cards (Visa, Mastercard)</li>
          <li>• Bank Transfer (Vietnam banks)</li>
          <li>• E-wallets (MoMo, ZaloPay, etc.)</li>
          <li>• ATM cards</li>
        </ul>
      </div>
    </div>
  );
};

export default PayOSCheckout;
