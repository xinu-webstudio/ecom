import { Icon } from '@iconify/react/dist/iconify.js';
import { Text } from '../../../shared';
import { DateFormatter } from '@/utils/DateFormatter';

interface PurchaseReturnDetailProps {
  onClose: () => void;
  returnData: any;
}

export const _PurchaseReturnDetail = ({
  onClose,
  returnData,
}: PurchaseReturnDetailProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="w-full h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Icon icon="tabler:arrow-left" width="20" height="20" />
          </button>
          <div>
            <Text size="heading-lg-mid" className="font-semibold text-gray-900">
              Purchase Return Details
            </Text>
            <Text size="body-sm-default" className="text-gray-500">
              Return No: {returnData?.returnNo || 'N/A'}
            </Text>
          </div>
        </div>
        <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
          Returned
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Return Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <Text
              size="body-lg-default"
              className="font-semibold text-gray-900"
            >
              Return Information
            </Text>
            <div className="space-y-3">
              {/* <div className="flex justify-between">
                <Text size="body-sm-rare">Return No:</Text>
                <Text size="body-sm-default">
                  {returnData?.returnNo || 'N/A'}
                </Text>
              </div> */}
              <div className="flex justify-between">
                <Text size="body-sm-rare">Return Date:</Text>
                <Text size="body-sm-default">
                  {returnData?.returnDate
                    ? DateFormatter(returnData.returnDate)?.toDateString()
                    : DateFormatter(returnData?.createdAt)?.toDateString()}
                </Text>
              </div>
              <div className="flex justify-between">
                <Text size="body-sm-rare">Total Refund:</Text>
                <Text size="body-sm-default">
                  Rs. {returnData?.totalRefundAmount?.toFixed(2) || '0.00'}
                </Text>
              </div>
              {returnData?.notes && (
                <div>
                  <Text size="body-sm-rare">Notes:</Text>
                  <Text size="body-sm-default">{returnData.notes}</Text>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <Text size="body-lg-rare">Supplier Information</Text>
            <div className="space-y-3">
              <div className="flex justify-between">
                <Text size="body-sm-rare">Supplier Name:</Text>
                <Text size="body-sm-default">
                  {returnData?.supplier?.name || 'N/A'}
                </Text>
              </div>
              <div className="flex justify-between">
                <Text size="body-sm-rare">Original Bill No:</Text>
                <Text size="body-sm-default">
                  {returnData?.originalPurchase?.billNo || 'N/A'}
                </Text>
              </div>
              <div className="flex justify-between">
                <Text size="body-sm-rare">Original Amount:</Text>
                <Text size="body-sm-default">
                  Rs.{' '}
                  {returnData?.originalPurchase?.totalAmount?.toFixed(2) ||
                    '0.00'}
                </Text>
              </div>
              <div className="flex justify-between">
                <Text size="body-sm-rare">Original Date:</Text>
                <Text size="body-sm-default">
                  {returnData?.originalPurchase?.createdAt
                    ? DateFormatter(
                        returnData.originalPurchase.createdAt
                      )?.toDateString()
                    : 'N/A'}
                </Text>
              </div>
            </div>
          </div>
        </div>

        {/* Returned Products */}
        <div className="space-y-4">
          <Text size="body-lg-rare">Returned Products</Text>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <div className="grid grid-cols-4 gap-4 text-sm font-medium text-gray-700">
                <div>Product Name</div>
                <div>Quantity Returned</div>
                <div>Unit Price</div>
                <div>Total Amount</div>
              </div>
            </div>
            <div className="divide-y divide-gray-200">
              {returnData?.products?.map((product: any, index: number) => (
                <div key={index} className="px-4 py-3">
                  <div className="grid grid-cols-4 gap-4 text-sm">
                    <div className="font-medium text-gray-900">
                      {product?.product?.name || 'N/A'}
                    </div>
                    <div className="text-gray-600">
                      {product?.quantity || 0}
                    </div>
                    <div className="text-gray-600">
                      Rs. {product?.price?.toFixed(2) || '0.00'}
                    </div>
                    <div className="font-medium text-gray-900">
                      Rs.{' '}
                      {(
                        (product?.quantity || 0) * (product?.price || 0)
                      ).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex justify-between items-center">
            <Text size="body-lg-rare">Total Refund Amount</Text>
            <Text size="heading-lg-sm" className="font-bold text-red-600">
              Rs. {returnData?.totalRefundAmount?.toFixed(2) || '0.00'}
            </Text>
          </div>
        </div>
      </div>
    </div>
  );
};
