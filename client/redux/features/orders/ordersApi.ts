import { apiSlice } from "../api/apiSlice";

export const ordersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAllOrders: builder.query({
      query: (type) => ({
        url: `get-orders`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    createPayOSPayment: builder.mutation({
      query: ({ courseId, amount, description }) => ({
        url: "payment/create",
        method: "POST",
        body: {
          courseId,
          amount,
          description,
        },
        credentials: "include" as const,
      }),
    }),
    createOrder: builder.mutation({
      query: ({ courseId, payment_info }) => ({
        url: "create-order",
        body: {
          courseId,
          payment_info,
        },
        method: "POST",
        credentials: "include" as const,
      }),
    }),
    getPaymentStatus: builder.query({
      query: (orderCode) => ({
        url: `payment/status/${orderCode}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
  }),
});

export const { 
  useGetAllOrdersQuery, 
  useCreatePayOSPaymentMutation, 
  useCreateOrderMutation,
  useGetPaymentStatusQuery 
} = ordersApi;
