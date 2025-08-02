import { useForm } from '@tanstack/react-form';
import { useEffect, useState } from 'react';
import { useProductById, useUpdateProduct } from '@/server-action/api/product';
import { Icon } from '@iconify/react/dist/iconify.js';
import { IProductAttribute } from '@/(___types)/_type-product-details';

interface StockDetailsProps {
  stockId: string;
  onClose: () => void;
}

const StockDetails: React.FC<StockDetailsProps> = ({ stockId, onClose }) => {
  const { data: stockOverviewData, refetch } = useProductById(stockId);
  console.log(stockOverviewData, 'stock');

  const { mutateAsync: updateStock } = useUpdateProduct();

  const [isEdited, setIsEdited] = useState(false); // Track edits

  // Check if product has multiple attributes with stock
  const hasMultipleAttributes =
    stockOverviewData?.attributes && stockOverviewData.attributes.length > 1;
  const attributesWithStock =
    stockOverviewData?.attributes?.filter(
      (attr) =>
        attr.totalStock !== undefined || attr.remainingStock !== undefined
    ) || [];

  // Default values for inventory (Editable: `remainingStock`, `usedStock`)
  const initialStockData = {
    unit: stockOverviewData?.inventoryDetails?.unit || 'pcs',
    reorderPoint: stockOverviewData?.inventoryDetails?.reorderPoint || 0,
    remainingStock: stockOverviewData?.inventoryDetails?.remainingStock || 0,
    totalStock: stockOverviewData?.inventoryDetails?.totalStock || 0,
    usedStock: stockOverviewData?.inventoryDetails?.usedStock || 0,
  };

  // Initialize attributes data for form
  const initialAttributesData = attributesWithStock.map((attr, index) => ({
    id: index,
    name: attr.name,
    value: attr.value,
    unit: attr.unit || 'pcs',
    reorderPoint: attr.reorderPoint || 0,
    remainingStock: attr.remainingStock || 0,
    totalStock: attr.totalStock || 0,
    usedStock: attr.usedStock || 0,
    color: attr.color,
    price: attr.price || 0,
  }));

  // Use the form hook
  const form = useForm({
    defaultValues: {
      mainInventory: initialStockData,
      attributes: initialAttributesData,
    },
    onSubmit: async ({ value }) => {
      const formData = new FormData();

      // Handle main inventory updates
      let totalStock = initialStockData.totalStock;
      if (
        value.mainInventory.remainingStock > initialStockData.remainingStock
      ) {
        const remainingStockDiff =
          value.mainInventory.remainingStock - initialStockData.remainingStock;
        totalStock = initialStockData.totalStock + remainingStockDiff;
      }

      // Send main inventory details
      formData.append('inventoryDetails[unit]', initialStockData.unit);
      formData.append(
        'inventoryDetails[reorderPoint]',
        initialStockData.reorderPoint.toString()
      );
      formData.append(
        'inventoryDetails[remainingStock]',
        value.mainInventory.remainingStock.toString()
      );
      formData.append('inventoryDetails[totalStock]', totalStock.toString());
      formData.append(
        'inventoryDetails[usedStock]',
        value.mainInventory.usedStock.toString()
      );

      // Handle attributes updates if they exist
      if (attributesWithStock.length > 0) {
        value.attributes.forEach((attr, index) => {
          const originalAttr = attributesWithStock[index];
          let attrTotalStock = originalAttr.totalStock || 0;

          if (attr.remainingStock > (originalAttr.remainingStock || 0)) {
            const remainingStockDiff =
              attr.remainingStock - (originalAttr.remainingStock || 0);
            attrTotalStock =
              (originalAttr.totalStock || 0) + remainingStockDiff;
          }

          formData.append(`attributes[${index}][name]`, attr.name);
          formData.append(`attributes[${index}][value]`, attr.value.toString());
          formData.append(`attributes[${index}][unit]`, attr.unit);
          formData.append(
            `attributes[${index}][reorderPoint]`,
            attr.reorderPoint.toString()
          );
          formData.append(
            `attributes[${index}][remainingStock]`,
            attr.remainingStock.toString()
          );
          formData.append(
            `attributes[${index}][totalStock]`,
            attrTotalStock.toString()
          );
          formData.append(
            `attributes[${index}][usedStock]`,
            attr.usedStock.toString()
          );
          if (attr.color)
            formData.append(`attributes[${index}][color]`, attr.color);
          if (attr.price)
            formData.append(
              `attributes[${index}][price]`,
              attr.price.toString()
            );
        });
      }

      try {
        const res = await updateStock({ id: stockId, productData: formData });

        if (res?.status === 200) {
          onClose();
        }

        await refetch();
        setIsEdited(false); // Reset edit tracking
      } catch (error) {
        console.error('Error updating stock:', error);
      }
    },
  });

  useEffect(() => {
    form.reset({
      mainInventory: initialStockData,
      attributes: initialAttributesData,
    });
    setIsEdited(false); // Reset button visibility on data change
  }, [stockOverviewData]);

  return (
    <div className="p-4 bg-white rounded shadow-md">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Stock Details</h2>
        <button onClick={onClose} className="text-red-500">
          <Icon icon="mdi:close" width="20" height="20" className="text-red" />
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <table className="w-full mt-4 border border-gray-300">
          <thead>
            <tr className="bg-gray-200">
              <th className="border p-2">Product</th>
              <th className="border p-2">Unit</th>
              <th className="border p-2 whitespace-nowrap">Reorder Point</th>
              <th className="border p-2 whitespace-nowrap">Remaining Stock</th>
              <th className="border p-2 whitespace-nowrap">Total Stock</th>
              <th className="border p-2 whitespace-nowrap">Used Stock</th>
            </tr>
          </thead>
          <tbody>
            <tr className="text-center text-sm">
              <td className="border p-2">{stockOverviewData?.name || 'N/A'}</td>
              <td className="border p-2">{initialStockData.unit}</td>
              <td className="border p-2">{initialStockData.reorderPoint}</td>

              {/* Editable Remaining Stock */}
              <form.Field name="mainInventory.remainingStock">
                {(field) => (
                  <td className="border">
                    <input
                      type="number"
                      className="border-0 outline-none p-1 w-full text-center"
                      value={field.state.value}
                      onChange={(e) => {
                        field.handleChange(Number(e.target.value));
                        setIsEdited(true);
                      }}
                    />
                  </td>
                )}
              </form.Field>

              <td className="border p-2">{initialStockData.totalStock}</td>

              {/* Editable Used Stock */}
              <form.Field name="mainInventory.usedStock">
                {(field) => (
                  <td className="border p-2">
                    <input
                      type="number"
                      className="border-0 outline-none p-1 w-full text-center"
                      value={field.state.value}
                      onChange={(e) => {
                        field.handleChange(Number(e.target.value));
                        setIsEdited(true);
                      }}
                    />
                  </td>
                )}
              </form.Field>
            </tr>
          </tbody>
        </table>

        {/* Attributes Table - Show only if there are multiple attributes with stock */}
        {hasMultipleAttributes && attributesWithStock.length > 0 && (
          <div className="mt-6">
            <h3 className="text-md font-semibold mb-3">
              Attribute Stock Details
            </h3>
            <table className="w-full border border-gray-300">
              <thead>
                <tr className="bg-gray-200">
                  <th className="border p-2">Attribute</th>
                  <th className="border p-2">Value</th>
                  <th className="border p-2">Unit</th>
                  <th className="border p-2 whitespace-nowrap">
                    Reorder Point
                  </th>
                  <th className="border p-2 whitespace-nowrap">
                    Remaining Stock
                  </th>
                  <th className="border p-2 whitespace-nowrap">Total Stock</th>
                  <th className="border p-2 whitespace-nowrap">Used Stock</th>
                  {attributesWithStock.some((attr) => attr.color) && (
                    <th className="border p-2">Color</th>
                  )}
                  {attributesWithStock.some((attr) => attr.price) && (
                    <th className="border p-2">Price (RS.)</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {attributesWithStock.map((attr, index) => (
                  <tr key={index} className="text-center text-sm">
                    <td className="border p-2">{attr.name}</td>
                    <td className="border p-2">{attr.value}</td>
                    <td className="border p-2">{attr.unit || 'pcs'}</td>
                    <td className="border p-2">{attr.reorderPoint || 0}</td>

                    {/* Editable Remaining Stock for Attribute */}
                    <form.Field
                      name={`attributes[${index}].remainingStock` as any}
                    >
                      {(field) => (
                        <td className="border">
                          <input
                            type="number"
                            className="border-0 outline-none p-1 w-full text-center"
                            value={field.state.value as number}
                            onChange={(e) => {
                              field.handleChange(Number(e.target.value));
                              setIsEdited(true);
                            }}
                          />
                        </td>
                      )}
                    </form.Field>

                    <td className="border p-2">{attr.totalStock || 0}</td>

                    {/* Editable Used Stock for Attribute */}
                    <form.Field name={`attributes[${index}].usedStock` as any}>
                      {(field) => (
                        <td className="border">
                          <input
                            type="number"
                            className="border-0 outline-none p-1 w-full text-center"
                            value={field.state.value as number}
                            onChange={(e) => {
                              field.handleChange(Number(e.target.value));
                              setIsEdited(true);
                            }}
                          />
                        </td>
                      )}
                    </form.Field>

                    {/* Color column if any attribute has color */}
                    {attributesWithStock.some((attr) => attr.color) && (
                      <td className="border p-2">
                        {attr.color && (
                          <div className="flex items-center justify-center gap-2">
                            <div
                              className="w-4 h-4 rounded border"
                              style={{ backgroundColor: attr.color }}
                            />
                            <span className="text-xs">{attr.color}</span>
                          </div>
                        )}
                      </td>
                    )}

                    {/* Price column if any attribute has price */}
                    {attributesWithStock.some((attr) => attr.price) && (
                      <td className="border p-2">
                        {attr.price ? `${attr.price}` : '-'}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-3">
          {isEdited && (
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              Update
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default StockDetails;
