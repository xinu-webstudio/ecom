import { Icon } from '@iconify/react';
import { IPurchase } from '@/(___types)/_type-purchase';
import { DateFormatter } from '@/utils/DateFormatter';
import { Table } from '@/components/shared';
import { useState, useEffect, useMemo } from 'react';
import {
  useCreatePurchaseReturn,
  useGetPurchaseReturnableQuantities,
} from '@/server-action/api/purchaseReturn';
import { toast } from 'react-toastify';

interface PurchaseDetailsProps {
  data?: IPurchase;
  onClose: () => void;
  onRefresh?: () => void;
}

export const _PurchaseDetail = ({
  data,
  onClose,
  onRefresh,
}: PurchaseDetailsProps) => {
  const supplierName = data?.supplier?.name;
  const [returnedClick, setReturnedClick] = useState(false);
  const [inputValues, setInputValues] = useState<{
    [key: string]: {
      quantityToReturn: string;
      reason: string;
      refundAmount: number;
    };
  }>({});

  // Fetch returnable quantities
  const { data: returnableData, isLoading: isLoadingReturnable } =
    useGetPurchaseReturnableQuantities(data?._id || '');

  const productMap = new Map();

  // Create a map of returnable quantities for easy lookup
  const returnableQuantitiesMap = useMemo(() => {
    const map = new Map();
    const returnableProducts = (returnableData as any)
      ?.getPurchaseReturnableQuantities?.products;
    if (returnableProducts) {
      returnableProducts.forEach((product: any) => {
        // Map for general product quantities
        map.set(`product-${product.productId}-normal`, {
          originalQuantity: product.originalQuantity,
          totalReturned: product.totalReturned,
          remainingReturnable: product.remainingReturnable,
        });

        // Map for attribute-specific quantities
        product.attributes?.forEach((attr: any) => {
          const attrKey = `product-${product.productId}-attr-${attr.name}`;
          map.set(attrKey, {
            originalQuantity: attr.originalQuantity,
            totalReturned: attr.totalReturned,
            remainingReturnable: attr.remainingReturnable,
          });
        });
      });
    }
    return map;
  }, [returnableData]);

  const generateRowId = (
    product: any,
    attributeName?: string,
    index?: number
  ) => {
    const productId =
      typeof product?.product === 'object'
        ? product?.product?._id
        : product?.product;

    if (attributeName) {
      return `product-${productId}-attr-${attributeName}-${index}`;
    } else {
      return `product-${productId}-normal`;
    }
  };

  const generateMapKey = (productId: string, attributeName?: string) => {
    if (attributeName) {
      return `product-${productId}-attr-${attributeName}`;
    } else {
      return `product-${productId}-normal`;
    }
  };

  const tableData =
    data?.products?.flatMap((product: any, productIndex: number) => {
      const productName =
        typeof product?.product === 'object'
          ? product?.product?.name
          : product?.product;
      const basePrice = product?.price;
      const productId =
        typeof product?.product === 'object'
          ? product?.product?._id
          : product?.product;

      if (product.attributes && product.attributes.length > 0) {
        return product.attributes.map((attr: any, attrIndex: number) => {
          const rowId = generateRowId(product, attr.name, attrIndex);
          const mapKey = generateMapKey(productId, attr.name);
          const returnableInfo = returnableQuantitiesMap.get(mapKey) || {
            originalQuantity: attr.quantity,
            totalReturned: 0,
            remainingReturnable: attr.quantity,
          };

          productMap.set(rowId, {
            productId,
            productIndex,
            attributeIndex: attrIndex,
            attributeName: attr.name,
            maxQuantity: returnableInfo.remainingReturnable, // Use remaining returnable instead of original
            originalQuantity: returnableInfo.originalQuantity,
            totalReturned: returnableInfo.totalReturned,
          });
          return {
            supplierName:
              productIndex === 0 && attrIndex === 0 ? supplierName : '',
            productName: attrIndex === 0 ? productName : '',
            attribute: attr?.name,
            quantity: attr?.quantity,
            price: attr.price,
            value: attr.value ?? '',
            _id: rowId,
            productId: productId,
            originalQuantity: returnableInfo.originalQuantity,
            totalReturned: returnableInfo.totalReturned,
            remainingReturnable: returnableInfo.remainingReturnable,
          };
        });
      }

      const rowId = generateRowId(product);
      const mapKey = generateMapKey(productId);
      const returnableInfo = returnableQuantitiesMap.get(mapKey) || {
        originalQuantity: product.quantity,
        totalReturned: 0,
        remainingReturnable: product.quantity,
      };

      productMap.set(rowId, {
        productId,
        productIndex,
        attributeIndex: -1,
        maxQuantity: returnableInfo.remainingReturnable, // Use remaining returnable instead of original
        originalQuantity: returnableInfo.originalQuantity,
        totalReturned: returnableInfo.totalReturned,
      });
      return [
        {
          supplierName: productIndex === 0 ? supplierName : '',
          productName,
          attribute: 'Normal',
          quantity: product.quantity,
          price: basePrice,
          _id: rowId,
          productId: productId,
          refundAmount: 0,
          originalQuantity: returnableInfo.originalQuantity,
          totalReturned: returnableInfo.totalReturned,
          remainingReturnable: returnableInfo.remainingReturnable,
        },
      ];
    }) || [];

  const initColumn = [
    { key: 'supplierName', header: 'Supplier Name' },
    { key: 'productName', header: 'Item Name' },
    { key: 'attribute', header: 'Attribute' },
    { key: 'quantity', header: 'Original QTY' },
    { key: 'totalReturned', header: 'Returned' },
    { key: 'remainingReturnable', header: 'Available to Return' },
    { key: 'price', header: 'Cost Price' },
  ];

  const [column, setColumn] = useState(initColumn);

  const formattedDate = DateFormatter(data?.createdAt);

  const handleInputChange = (rowId: string, field: string, value: string) => {
    // Validate quantity input
    if (field === 'quantityToReturn') {
      const numValue = Number(value);
      const productInfo = productMap.get(rowId);
      const maxReturnable = productInfo?.maxQuantity || 0;

      if (numValue > maxReturnable) {
        toast.error(
          `Cannot return more than ${maxReturnable} units. ${productInfo?.totalReturned || 0} units already returned.`
        );
        return;
      }

      if (numValue < 0) {
        toast.error('Return quantity cannot be negative.');
        return;
      }
    }

    // Use functional updates to ensure we're working with the latest state
    setInputValues((prevValues) => {
      // Create a completely new object to ensure React detects the change
      const newValues = { ...prevValues };

      if (!newValues[rowId]) {
        newValues[rowId] = {
          quantityToReturn: '',
          reason: '',
          refundAmount: 0,
        };
      }

      // Create a new object for this row to ensure React detects the change
      newValues[rowId] = {
        ...newValues[rowId],
        [field]: value,
      };

      console.log('New state will be:', newValues);
      return newValues;
    });
  };

  // Calculate summary statistics
  const returnSummary = useMemo(() => {
    const totalItems = tableData.length;
    const fullyReturnedItems = tableData.filter(
      (row) => row.remainingReturnable === 0
    ).length;
    const partiallyReturnedItems = tableData.filter(
      (row) => row.totalReturned > 0 && row.remainingReturnable > 0
    ).length;
    const availableToReturnItems = tableData.filter(
      (row) => row.remainingReturnable > 0
    ).length;

    return {
      totalItems,
      fullyReturnedItems,
      partiallyReturnedItems,
      availableToReturnItems,
    };
  }, [tableData]);

  // Directly render the return table instead of using the Table component
  const renderReturnTable = () => {
    return (
      <div className="space-y-4">
        {/* Return Summary */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-blue-800 mb-3">
            Return Summary
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-700">
                {returnSummary.totalItems}
              </div>
              <div className="text-sm text-gray-600">Total Items</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {returnSummary.availableToReturnItems}
              </div>
              <div className="text-sm text-gray-600">Available to Return</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {returnSummary.partiallyReturnedItems}
              </div>
              <div className="text-sm text-gray-600">Partially Returned</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {returnSummary.fullyReturnedItems}
              </div>
              <div className="text-sm text-gray-600">Fully Returned</div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {initColumn.map((col) => (
                  <th
                    key={col.key}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {col.header}
                  </th>
                ))}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ">
                  Quantity to Return
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Refund Amount
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {tableData.map((row: any, index) => (
                <tr
                  key={row._id || index}
                  className={row.remainingReturnable === 0 ? 'bg-gray-50' : ''}
                >
                  {initColumn.map((col) => (
                    <td key={col.key} className="px-1 py-4 whitespace-nowrap">
                      {col.key === 'totalReturned' ? (
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            row.totalReturned > 0
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {row.totalReturned || 0}
                        </span>
                      ) : col.key === 'remainingReturnable' ? (
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            row.remainingReturnable === 0
                              ? 'bg-red-100 text-red-800'
                              : row.remainingReturnable <
                                  (row.originalQuantity || 0) * 0.5
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {row.remainingReturnable || 0}
                        </span>
                      ) : (
                        row[col.key]
                      )}
                    </td>
                  ))}
                  <td className="px-1 w-4 py-4">
                    <div className="flex flex-col">
                      <input
                        type="number"
                        className={`border rounded p-2 w-full ${
                          row.remainingReturnable === 0
                            ? 'bg-gray-100 cursor-not-allowed'
                            : 'border-gray-300 focus:border-blue-500'
                        }`}
                        min={0}
                        required
                        max={row.remainingReturnable || 0}
                        disabled={row.remainingReturnable === 0}
                        placeholder={
                          row.remainingReturnable === 0 ? 'Fully returned' : '0'
                        }
                        value={inputValues[row._id]?.quantityToReturn || ''}
                        onChange={(e) => {
                          const value = e.target.value;
                          handleInputChange(row._id, 'quantityToReturn', value);

                          if (value && !isNaN(Number(value))) {
                            const quantityToReturn = Number(value);
                            const refundAmount = quantityToReturn * row.price;
                            handleInputChange(
                              row._id,
                              'refundAmount',
                              refundAmount.toString()
                            );
                          }
                        }}
                      />
                      {row.remainingReturnable > 0 && (
                        <span className="text-xs text-gray-500 mt-1">
                          Max: {row.remainingReturnable}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-1 py-4 whitespace-nowrap w-44">
                    <input
                      type="text"
                      className="border rounded py-1 w-full"
                      value={inputValues[row._id]?.reason || ''}
                      onChange={(e) =>
                        handleInputChange(row._id, 'reason', e.target.value)
                      }
                    />
                  </td>

                  <td className="px-1 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      required
                      min={0}
                      className="border rounded py-2 w-32"
                      value={inputValues[row._id]?.refundAmount || ''}
                      onChange={(e) =>
                        handleInputChange(
                          row._id,
                          'refundAmount',
                          e.target.value
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">
            Status Legend:
          </h4>
          <div className="flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-full bg-green-100 text-green-800">
                Available
              </span>
              <span className="text-gray-600">Can be returned</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-full bg-orange-100 text-orange-800">
                Limited
              </span>
              <span className="text-gray-600">Less than 50% available</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-full bg-yellow-100 text-yellow-800">
                Partial
              </span>
              <span className="text-gray-600">Some already returned</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-full bg-red-100 text-red-800">
                Full
              </span>
              <span className="text-gray-600">Fully returned</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const { mutateAsync: createPurchaseReturn } = useCreatePurchaseReturn();

  const handleProcessReturn = async () => {
    if (!data || !data._id || !data.supplier) {
      toast.error('Purchase data is missing required fields.');
      return;
    }

    if (isLoadingReturnable) {
      toast.error('Please wait for return data to load.');
      return;
    }

    // Validate and calculate returns
    const validReturns = tableData
      .map((row: any) => {
        const quantityToReturn = Number(
          inputValues[row._id]?.quantityToReturn || 0
        );

        if (quantityToReturn <= 0) {
          return null; // Skip items with no return quantity
        }

        // Double-check validation against remaining returnable quantity
        if (quantityToReturn > (row.remainingReturnable || 0)) {
          toast.error(
            `Cannot return ${quantityToReturn} units of ${row.productName || 'product'}. Only ${row.remainingReturnable || 0} units available to return.`
          );
          return null;
        }

        const refundAmount = Number(inputValues[row._id]?.refundAmount || 0);
        const reason = inputValues[row._id]?.reason || '';

        if (!reason.trim()) {
          toast.error(
            `Please provide a reason for returning ${row.productName || 'product'}.`
          );
          return null;
        }

        return {
          product: row.productId,
          price: row.price,
          attributes:
            row.attribute !== 'Normal'
              ? [
                  {
                    name: row.attribute,
                    quantity: quantityToReturn,
                    reason: reason,
                    price: row.price,
                    value: row.value || '',
                    refundAmount: refundAmount,
                  },
                ]
              : undefined,
          quantity: row.attribute === 'Normal' ? quantityToReturn : 0,
          refundAmount: refundAmount,
          reason: reason,
        };
      })
      .filter((item) => item !== null); // Remove null items

    if (validReturns.length === 0) {
      toast.error(
        'Please enter valid quantities and reasons for items to return.'
      );
      return;
    }

    // Calculate total refund amount

    // Final payload
    const payload = {
      supplier: data.supplier._id,
      originalPurchase: data._id,
      products: validReturns,
      totalRefundAmount: validReturns.reduce(
        (acc, item) => acc + item.refundAmount,
        0
      ),
      returnDate: new Date().toISOString().split('T')[0],
    };

    console.log('Final API Payload:', payload); // Debugging

    try {
      const response = await createPurchaseReturn(payload);
      console.log('API Response:', response);
      toast.success('Purchase return processed successfully!');
    } catch (error) {
      console.error('API Error:', error);
    }

    onClose();

    // Reset state after processing
    setReturnedClick(false);
    setColumn(initColumn);
    setInputValues({});
    if (onRefresh) onRefresh();
  };

  return (
    <div className="p-4 flex flex-col gap-8">
      <div className="flex flex-row justify-between p-4 items-end border-b-2">
        <h1 className="text-2xl flex gap-2 items-end">
          <Icon
            icon="mingcute:headphone-fill"
            className="text-black w-6 h-6 md:w-7 md:h-7"
          />
          Purchase Detail
        </h1>
        <div className="flex">
          <Icon
            className="absolute top-4 right-4 cursor-pointer"
            icon="basil:cross-outline"
            width="40"
            height="40"
            onClick={onClose}
          />
        </div>
      </div>

      <div className="flex place-items-center justify-between w-full">
        <section className="flex place-items-center gap-1">
          <span>Bill Number:</span>
          <span>{data?.billNo ?? 'None'}</span>
        </section>
        <section className="flex place-items-center gap-1">
          <span>Date:</span>
          <span>{formattedDate?.toDateString() ?? ''}</span>
        </section>
      </div>

      <section className="flex justify-end place-items-center gap-2">
        {isLoadingReturnable && (
          <span className="text-sm text-gray-500">Loading return data...</span>
        )}
        {!returnedClick ? (
          <button
            className={`p-2 rounded-md text-white ${
              isLoadingReturnable
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-red hover:bg-red-600'
            }`}
            disabled={isLoadingReturnable}
            onClick={() => {
              if (!isLoadingReturnable) {
                setReturnedClick(true);
              }
            }}
          >
            {isLoadingReturnable ? 'Loading...' : 'Return Purchase'}
          </button>
        ) : (
          <button
            className="bg-green-600 text-white p-2 rounded-md hover:bg-green-700"
            onClick={() => {
              setReturnedClick(false);
              setInputValues({});
            }}
          >
            Cancel
          </button>
        )}
      </section>

      {!returnedClick ? (
        <Table
          data={tableData}
          columns={initColumn}
          showSelectAll={false}
          showAction={false}
        />
      ) : (
        renderReturnTable()
      )}

      {returnedClick && (
        <div className="space-y-4">
          <button
            className="bg-blue-600 mt-2 p-2 rounded-md text-white w-full md:w-[15%]"
            onClick={handleProcessReturn}
          >
            Process
          </button>
        </div>
      )}
    </div>
  );
};
