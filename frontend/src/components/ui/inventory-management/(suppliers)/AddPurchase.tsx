import { Icon } from '@iconify/react/dist/iconify.js';
import { DropdownField, InputField, Loader, Text } from '../../../shared';
import { FieldApi, useForm } from '@tanstack/react-form';

import { useProductForPurchaseHistory } from '@/server-action/api/product';
import { ChangeEvent, useEffect, useState, useCallback } from 'react';
import { useGetSupplier } from '@/server-action/api/supplier';
import {
  useCreatePurchase,
  useUpdatePurchase,
} from '@/server-action/api/purchase';
import { IPurchase } from '@/(___types)/_type-purchase';
import { useOutsideClick } from '@/hooks/UseOutsideClick';
import ShowData from '@/components/shared/ShowData';
import { IProduct } from '@/(___types)';

const FieldError = ({ field }: { field: FieldApi<any, any> }) => {
  if (field.state.meta.errors.length > 0) {
    return (
      <div className="min-h-[20px]">
        <span className="text-red text-xs">{field.state.meta.errors[0]}</span>
      </div>
    );
  }
};

interface EditDataProps {
  editData?: IPurchase;
  setIsOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

const AddPurchase = ({ editData, setIsOpen }: EditDataProps) => {
  const [finalValue, setFinalValue] = useState(editData?.totalAmount ?? 0);
  const [paidPrice, setPaidPrice] = useState(editData?.paid ?? 0);

  const [discountType, setDiscountType] = useState(
    editData?.discountType ?? 'flat'
  );
  const [discount, setDiscount] = useState(editData?.discount ?? 0);
  // Fetch Products & Suppliers
  const { data: productData } = useProductForPurchaseHistory(1, 500);
  const { data: supplierData } = useGetSupplier();
  const { mutateAsync: createPurchase, isPending: createPending } =
    useCreatePurchase();
  const { mutateAsync: updatePurchase } = useUpdatePurchase();
  // Prepare Select Options
  const supplierOptions =
    supplierData?.getAllSuppliers?.map((sup) => ({
      value: sup?._id,
      name: sup?.name,
    })) || [];

  // Initial Values for Form
  const initValue = {
    products: editData?.products ?? [
      {
        quantity: 0,
        expiryDate: '',
        price: 0,
        paidAmount: 0,
        attributes: [],
        product: '',
        productId: '',
      },
    ],
    billNo: editData?.billNo ?? '',
    supplier: editData?.supplier?._id ?? '',
  };

  // Form Handler
  const form = useForm({
    defaultValues: initValue,
    // validators: {
    //   onChange: purchaseSchema as any,
    // },
    onSubmit: async ({ value }) => {
      const product = value.products.map((prod: any) => ({
        quantity: prod.quantity,
        expiryDate: prod.expiryDate,
        price: prod.price,
        paidAmount: prod.paidAmount,
        attributes: prod.attributes,
        product: prod.productId,
      }));

      const data = {
        supplier: value.supplier,
        products: product,
        billNo: value.billNo,
        discount: discount,
        discountType: discountType,
        totalAmount: finalValue,
        paid: paidPrice,
      };

      if (editData) {
        const res = await updatePurchase({
          purchaseData: data,
          id: editData._id,
        });
        if (res?.data?.success) setIsOpen?.(false);
      } else {
        const res = await createPurchase(data);
        if (res?.data?.success) setIsOpen?.(false);
      }
    },
  });

  useEffect(() => {
    form.reset();
  }, [editData]);

  // State to store calculated total
  const [calculatedTotal, setCalculatedTotal] = useState(0);

  // Function to calculate total
  const calculateTotal = useCallback(() => {
    let totalPrice = 0;

    form.state.values.products.forEach((product) => {
      if (product?.attributes?.length) {
        // For products with attributes (variations)
        product.attributes.forEach((attr) => {
          const price = Number(attr?.price || 0);
          const quantity = Number(attr?.quantity || 0);
          totalPrice += price * quantity;
        });
      } else {
        // For products without attributes (simple products)
        const price = Number(product?.price || 0);
        const quantity = Number(product?.quantity || 0);
        totalPrice += price * quantity;
      }
    });

    setCalculatedTotal(totalPrice);
  }, [form.state.values.products]);

  // Calculate total whenever products change
  useEffect(() => {
    calculateTotal();
  }, [calculateTotal]);

  // Also recalculate when form state changes (for real-time updates)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      calculateTotal();
    }, 100); // Small delay to ensure form state is updated

    return () => clearTimeout(timeoutId);
  }, [form.state.values, calculateTotal]);

  useEffect(() => {
    // Apply discount
    let totalWithDiscount = calculatedTotal;

    if (discount > 0) {
      if (discountType === 'flat') {
        totalWithDiscount -= discount;
      } else if (discountType === 'percent') {
        totalWithDiscount =
          totalWithDiscount - (totalWithDiscount * discount) / 100;
      }
    }

    setFinalValue(totalWithDiscount);
  }, [calculatedTotal, discount, discountType]);

  // Add New Product Entry
  const handleAddProduct = () => {
    form.setFieldValue('products', [
      ...form.state.values.products,
      {
        quantity: 0,
        expiryDate: '',
        price: 0,
        paidAmount: 0,
        attributes: [],
        product: '',
      },
    ]);
  };

  const [showDropDown, setShowDropDown] = useState(false);
  const [supplierDropDown, setSupplierDropDown] = useState(false);

  const supplierRef = useOutsideClick(() => setSupplierDropDown(false));

  const dropDownRef = useOutsideClick(() => setShowDropDown(false));

  const handleProductSelection = (selectedProduct: IProduct, index: number) => {
    form.setFieldValue(`products[${index}].product`, selectedProduct.name);
    form.setFieldValue(`products[${index}].productId`, selectedProduct._id);
    form.setFieldValue(
      `products[${index}].attributes`,
      selectedProduct.attributes.map((att) => ({
        name: att.name,
        price: 0,
        quantity: 0,
        paidAmount: 0,
        expiryDate: '',
        value: att.value ?? '1',
      }))
    );

    setShowDropDown(false);
  };

  const handleSupplierSelection = (selectedDetails: any) => {
    form.setFieldValue('supplier', selectedDetails.value);
  };

  const handleProductChange = (e: ChangeEvent<HTMLInputElement>, sub: any) => {
    setShowDropDown(true);
    sub.handleChange(e.target.value);
  };

  const handleSupplierChange = (
    e: ChangeEvent<HTMLInputElement>,
    field: any
  ) => {
    field.handleChange(e.target.value);
  };

  const handleRemoveProduct = (index: number) => {
    const updatedProducts = [...form.state.values.products];

    if (!updatedProducts[index]) {
      console.error('Invalid product type detected:', updatedProducts[index]);
      return;
    }

    updatedProducts.splice(index, 1);
    form.setFieldValue('products', updatedProducts);
  };

  if (createPending) {
    return <Loader titleName="Creating Purchase" />;
  }

  return (
    <div className="w-full h-full">
      {/* Header Section */}
      <section className="flex flex-row items-center gap-8 p-4 border-b-2">
        <Icon
          icon="tabler:arrow-left"
          width="24"
          height="24"
          onClick={() => setIsOpen?.(false)}
        />
        <h1 className="text-2xl">{editData ? 'Edit' : 'Add'} Purchase</h1>
      </section>

      {/* Purchase Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="w-full h-full flex flex-col gap-6 py-4 px-6"
      >
        <section className="flex flex-col gap-2 w-full h-fit">
          <Text size="body-md-lg" variant="fade-black">
            Purchase Details
          </Text>

          <div className="flex place-items-center gap-6 mt-4">
            {/* Bill Number Field */}
            <section className="flex-1">
              <form.Field name="billNo">
                {(field) => (
                  <section>
                    <InputField
                      label="Bill No."
                      placeholder="Enter bill number"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    <FieldError field={field} />
                  </section>
                )}
              </form.Field>
            </section>

            {/* Supplier Dropdown */}
            <section className="flex-1">
              <form.Field name="supplier">
                {(field) => {
                  return (
                    <section>
                      <InputField
                        label="Supplier"
                        value={
                          field?.state?.value
                            ? supplierOptions.find(
                                (sup) => sup.value === field.state.value
                              )?.name
                            : field.state.value
                        }
                        name="supplier"
                        placeholder="Select Supplier"
                        onClick={() => setSupplierDropDown(true)}
                        onChange={(e) => {
                          setSupplierDropDown(true);
                          handleSupplierChange(e, field);
                        }}
                        autoComplete="off"
                        data-form-type="other"
                      />
                      {/* <FieldError field={sub} /> */}
                      {supplierDropDown && (
                        <div className="absolute bg-white border shadow-md w-full mt-1 max-h-40 overflow-auto z-10">
                          <ShowData
                            data={supplierOptions}
                            ref={supplierRef}
                            departureDetail={field.state.value as any}
                            setOption={setSupplierDropDown}
                            handleSupplierSelection={handleSupplierSelection}
                          />
                        </div>
                      )}
                    </section>
                  );
                }}
              </form.Field>
            </section>
          </div>

          {/* Products Section */}
          <form.Field name="products">
            {(field) => (
              <>
                {field.state.value.map((_, index) => (
                  <div key={index} className="border p-4 mt-4">
                    {/* Product Dropdown */}
                    <form.Field name={`products[${index}].product`}>
                      {(sub) => (
                        <section>
                          <InputField
                            label="Product"
                            value={sub.state.value as any}
                            name="product"
                            placeholder="Select Product"
                            onClick={() => setShowDropDown(true)}
                            onChange={(e) => {
                              setShowDropDown(true);
                              handleProductChange(e, sub);
                            }}
                            autoComplete="off"
                            data-form-type="other"
                          />
                          {/* <FieldError field={sub} /> */}
                          {showDropDown && (
                            <div className="absolute bg-white border shadow-md w-full mt-1 max-h-40 overflow-auto z-10">
                              <ShowData
                                data={productData?.getAllProducts?.products}
                                ref={dropDownRef}
                                departureDetail={sub.state.value as any}
                                setOption={setShowDropDown}
                                index={index}
                                handleProductSelection={handleProductSelection}
                              />
                            </div>
                          )}
                        </section>
                      )}
                    </form.Field>

                    {Array.isArray(form?.state?.values?.products) &&
                    form?.state?.values?.products?.length ? (
                      <form.Field name={`products[${index}].attributes`}>
                        {(field) => (
                          <>
                            {field.state.value?.map((_, subIndex) => (
                              <div
                                key={index + subIndex}
                                className="border border-grey-100 flex flex-col gap-2 p-4 mt-4"
                              >
                                <p className="mb-1">{` Variation -  ${subIndex + 1}`}</p>

                                <section className="flex place-items-center gap-3">
                                  <form.Field
                                    name={`products[${index}].attributes[${subIndex}].name`}
                                  >
                                    {(sub) => (
                                      <InputField
                                        label="Attribute-Name"
                                        value={sub.state.value}
                                        readOnly={true}
                                      />
                                    )}
                                  </form.Field>

                                  <form.Field
                                    name={`products[${index}].attributes[${subIndex}].quantity`}
                                  >
                                    {(sub) => (
                                      <InputField
                                        label="Quantity"
                                        type="number"
                                        min={0}
                                        value={sub.state.value}
                                        onChange={(e) => {
                                          sub.handleChange(
                                            Number(e.target.value)
                                          );
                                          setTimeout(
                                            () => calculateTotal(),
                                            50
                                          );
                                        }}
                                      />
                                    )}
                                  </form.Field>

                                  <form.Field
                                    name={`products[${index}].attributes[${subIndex}].price`}
                                  >
                                    {(sub) => (
                                      <InputField
                                        label="Rate"
                                        type="number"
                                        value={sub.state.value}
                                        onChange={(e) => {
                                          sub.handleChange(
                                            Number(e.target.value)
                                          );
                                          setTimeout(
                                            () => calculateTotal(),
                                            50
                                          );
                                        }}
                                      />
                                    )}
                                  </form.Field>

                                  <form.Field
                                    name={`products[${index}].attributes[${subIndex}].paidAmount`}
                                  >
                                    {(sub) => {
                                      const price =
                                        form?.state?.values?.products[index]
                                          ?.attributes[subIndex]?.price;

                                      const quantity =
                                        form?.state?.values?.products[index]
                                          ?.attributes[subIndex]?.quantity;

                                      return (
                                        <InputField
                                          label="Total"
                                          type="number"
                                          value={
                                            Number(price) * Number(quantity)
                                          }
                                          onChange={(e) => {
                                            const updatedValue = Number(
                                              e.target.value
                                            );

                                            // Correctly update the field value
                                            form.setFieldValue(
                                              `products[${index}].attributes[${subIndex}].paidAmount`,
                                              updatedValue
                                            );

                                            sub.handleChange(updatedValue);
                                          }}
                                          allowDecimals={true}
                                          // onChange={(e) =>
                                          //   sub.handleChange(
                                          //     Number(e.target.value)
                                          //   )
                                          // }
                                        />
                                      );
                                    }}
                                  </form.Field>

                                  <form.Field
                                    name={`products[${index}].attributes[${subIndex}].expiryDate`}
                                  >
                                    {(sub) => (
                                      <InputField
                                        label="Expiry Date"
                                        type="date"
                                        value={sub.state.value as any}
                                        onChange={(e) =>
                                          sub.handleChange(e.target.value)
                                        }
                                      />
                                    )}
                                  </form.Field>
                                </section>
                              </div>
                            ))}
                          </>
                        )}
                      </form.Field>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <form.Field name={`products[${index}].price`}>
                          {(field) => (
                            <section>
                              <InputField
                                label="Price"
                                type="number"
                                value={field.state.value}
                                onChange={(e) => {
                                  field.handleChange(Number(e.target.value));
                                  setTimeout(() => calculateTotal(), 50);
                                }}
                                placeholder="Enter Price"
                              />
                              <FieldError field={field} />
                            </section>
                          )}
                        </form.Field>

                        <form.Field name={`products[${index}].paidAmount`}>
                          {(field) => (
                            <section>
                              <InputField
                                label="Paid Amount"
                                type="number"
                                value={field.state.value}
                                onChange={(e) =>
                                  field.handleChange(Number(e.target.value))
                                }
                                placeholder="Enter Price"
                              />
                              <FieldError field={field} />
                            </section>
                          )}
                        </form.Field>
                        <form.Field name={`products[${index}].quantity`}>
                          {(field) => (
                            <section>
                              <InputField
                                label="Quantity"
                                type="number"
                                value={field.state.value}
                                onChange={(e) => {
                                  field.handleChange(Number(e.target.value));
                                  setTimeout(() => calculateTotal(), 50);
                                }}
                                placeholder="Enter Quantity"
                              />
                              <FieldError field={field} />
                            </section>
                          )}
                        </form.Field>

                        <form.Field name={`products[${index}].expiryDate`}>
                          {(field) => (
                            <section>
                              <InputField
                                label="Expiry Date"
                                type="date"
                                value={field.state.value as any}
                                onChange={(e) =>
                                  field.handleChange(e.target.value)
                                }
                              />
                              <FieldError field={field} />
                            </section>
                          )}
                        </form.Field>
                      </div>
                    )}

                    {/* Remove Product Button */}
                    <button
                      type="button"
                      className="mt-2 text-red-500"
                      onClick={() => handleRemoveProduct(index)}
                    >
                      Remove Product
                    </button>
                  </div>
                ))}

                {/* Add Product Button */}
                <button
                  type="button"
                  className="mt-4 text-blue-500"
                  onClick={handleAddProduct}
                >
                  Add Product
                </button>
              </>
            )}
          </form.Field>
        </section>

        <section className="flex p-4 gap-2 w-[50%] place-self-end  flex-col place-items-end justify-end">
          <Text variant="silver-500" size="body-sm-default">
            Overall
          </Text>
          <div className="flex place-items-center gap-[70px]">
            <Text size="body-sm-default">Discount: </Text>

            <DropdownField
              options={[
                { value: 'flat', label: 'Flat' },
                { value: 'percent', label: 'Percent' },
              ]}
              className="border p-1 -mt-2 outline-none"
              onChange={(e) => setDiscountType(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <InputField
              label="Enter Discount"
              value={discount}
              onChange={(e) => {
                setDiscount(e.target.value as any);
              }}
            />

            <InputField
              label="Enter Paid price"
              value={paidPrice}
              onChange={(e) => {
                setPaidPrice(e.target.value as any);
              }}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Text size="body-sm-default">
              Total Amount: {calculatedTotal.toFixed(2)}
            </Text>

            <Text size="body-sm-default">
              Final Amount: {finalValue.toFixed(2)}
            </Text>
          </div>
        </section>

        <button
          type="submit"
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          {editData ? 'Update' : 'Create'} Purchase
        </button>
      </form>
    </div>
  );
};

export default AddPurchase;
