import { IOrder } from '@/(___types)';
import { DateFormatter } from '@/utils/DateFormatter';
import { Icon } from '@iconify/react/dist/iconify.js';
import React from 'react';

export const PrintableOrderReceipt = React.forwardRef<
  HTMLDivElement,
  { order: IOrder }
>(({ order }, ref) => {
  const formatTime = DateFormatter(order?.orderTimeline?.orderCreated);

  return (
    <div ref={ref} className="bg-white p-8 max-w-4xl mx-auto">
      {/* Company Header */}
      <div className="flex justify-between items-center mb-8 border-b pb-4">
        <div className="flex items-center gap-2">
          <div className="h-12 w-12 bg-primary rounded-full flex items-center justify-center">
            <Icon icon="bx:file" className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Bhansamart</h1>
            <p className="text-sm text-muted-foreground">Order Receipt</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold">
            Invoice # O-
            {order?._id?.slice(order?._id?.length - 5, order?._id?.length)}
          </h2>
          <p className="text-sm text-muted-foreground">
            Date: {formatTime?.toString() ?? ''}
          </p>
        </div>
      </div>

      {/* Customer Information */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="font-semibold mb-2">Bill To:</h3>
          <p className="text-sm">{order?.billingAddress?.fullname}</p>
          <p className="text-sm">{order?.billingAddress?.address}</p>
          <p className="text-sm">{order?.billingAddress?.landmark}</p>
          <p className="text-sm">{order?.billingAddress?.phone}</p>
          <p className="text-sm">{order?.billingAddress?.email}</p>
        </div>
        <div>
          <h3 className="font-semibold mb-2">Ship To:</h3>
          <p className="text-sm">{order?.shippingAddress?.fullname}</p>
          <p className="text-sm">{order?.shippingAddress?.address}</p>
          <p className="text-sm">{order?.shippingAddress?.landmark}</p>
          <p className="text-sm">{order?.shippingAddress?.phone}</p>
          <p className="text-sm">{order?.shippingAddress?.email}</p>
        </div>
      </div>

      {/* Order Status */}
      <div className="flex gap-4 mb-8">
        <div className="flex-1 border rounded-md p-4">
          <p className="text-sm text-muted-foreground">Order Status</p>
          <p className="font-semibold">{order?.orderStatus}</p>
        </div>
        <div className="flex-1 border rounded-md p-4">
          <p className="text-sm text-muted-foreground">Payment Status</p>
          <p className="font-semibold">{order?.paymentStatus ?? 'pending'}</p>
        </div>
        <div className="flex-1 border rounded-md p-4">
          <p className="text-sm text-muted-foreground">Payment Method</p>
          <p className="font-semibold">
            {order?.transactionDetails?.paymentMethod ?? 'cash on delivery'}
          </p>
        </div>
      </div>

      {/* Order Items */}
      <h3 className="font-semibold mb-4">Order Items</h3>
      <table className="w-full mb-8">
        <thead className="border-b">
          <tr>
            <th className="text-left py-2">Item</th>
            <th className="text-center py-2">Quantity</th>
            <th className="text-center py-2">Price</th>
            <th className="text-right py-2">Total</th>
          </tr>
        </thead>
        <tbody>
          {order?.orderedProducts?.map((item, index) => (
            <tr key={index} className="border-b">
              <td className="py-3">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="font-medium">{item?.product?.name}</p>
                    {/* <p className="text-xs text-muted-foreground">
                      {item?.attributes}
                    </p> */}
                  </div>
                </div>
              </td>
              <td className="text-center">{item?.quantity}</td>
              <td className="text-center">Rs. {item?.product?.sellingPrice}</td>
              <td className="text-right">
                Rs. {item?.quantity * item?.product?.sellingPrice}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Bill Summary */}
      <div className="flex justify-end mb-8">
        <div className="w-64">
          <div className="flex justify-between py-1">
            <span className="text-muted-foreground">Subtotal</span>
            <span>Rs. {order?.billDetails?.subTotalItemPrice}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-muted-foreground">Shipping</span>
            <span>Rs. {order?.billDetails?.shippingCost}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-muted-foreground">Discount</span>
            <span>Rs. {order?.billDetails?.discount}</span>
          </div>
          <div className="my-2 w-1 bg-gray-500" />
          <div className="flex justify-between py-1 font-bold">
            <span>Total</span>
            <span>Rs. {order?.billDetails?.totalBill}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center border-t pt-4 mt-8">
        <p className="text-sm">30 Mintues Delivery Services</p>
        <p className="text-sm mt-4">Thank you for your order!</p>
        <p className="text-xs text-muted-foreground mt-1">
          If you have any questions, please contact our customer support at
          martbhansa@gmail.com
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          © {new Date().getFullYear()} Bhansamart
        </p>
      </div>
    </div>
  );
});
