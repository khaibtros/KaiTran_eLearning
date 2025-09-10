import mongoose, {Document,Model,Schema} from "mongoose";

export interface PayOSPaymentInfo {
    orderCode: number;
    amount: number;
    description: string;
    paymentLinkId: string;
    status: 'PENDING' | 'PAID' | 'CANCELLED' | 'EXPIRED';
    returnUrl: string;
    cancelUrl: string;
    webhookData?: any;
}

export interface IOrder extends Document{
    courseId: string;
    userId?: string;
    payment_info: PayOSPaymentInfo;
    orderCode: number;
    status: 'PENDING' | 'PAID' | 'CANCELLED' | 'EXPIRED';
    amount: number;
    currency: string;
}

const orderSchema = new Schema<IOrder>({
    courseId: {
     type: String,
     required: true
    },
    userId:{
        type: String,
        required: true
    },
    payment_info:{
        type: Object,
        required: true
    },
    orderCode: {
        type: Number,
        required: true,
        unique: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'PAID', 'CANCELLED', 'EXPIRED'],
        default: 'PENDING'
    },
    amount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'VND'
    }
},{timestamps: true});

const OrderModel: Model<IOrder> = mongoose.model('Order',orderSchema);

export default OrderModel;