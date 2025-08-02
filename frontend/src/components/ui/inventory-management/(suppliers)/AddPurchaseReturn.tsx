// import { Icon } from '@iconify/react/dist/iconify.js';
// import { InputField, Loader, Text, AreaField } from '../../../shared';
// import { FieldApi, useForm } from '@tanstack/react-form';
// import { useState } from 'react';
// import { useCreatePurchaseReturn } from '@/server-action/api/purchaseReturn';
// import { useGetPurchase } from '@/server-action/api/purchase';

// const FieldError = ({ field }: { field: FieldApi<any, any> }) => {
//   if (field.state.meta.errors.length > 0) {
//     return (
//       <div className="min-h-[20px]">
//         <span className="text-red text-xs">{field.state.meta.errors[0]}</span>
//       </div>
//     );
//   }
// };

// interface AddPurchaseReturnProps {
//   setIsOpen?: React.Dispatch<React.SetStateAction<boolean>>;
// }

// const AddPurchaseReturn = ({ setIsOpen }: AddPurchaseReturnProps) => {
//   const [selectedPurchase, setSelectedPurchase] = useState<any>(null);
//   const { data: purchaseData } = useGetPurchase();
//   const { mutateAsync: createPurchaseReturn, isPending } = useCreatePurchaseReturn();

//   // Initial Values for Form
//   const initValue = {
//     returnNo: '',
//     originalPurchaseId: '',
//     totalRefundAmount: 0,
//     returnDate: new Date().toISOString().split('T')[0],
//     notes: '',
//     products: [],
//   };

//   // Form Handler
//   const form = useForm({
//     defaultValues: initValue,
//     onSubmit: async ({ value }) => {
//       const data = {
//         returnNo: value.returnNo,
//         originalPurchaseId: value.originalPurchaseId,
//         totalRefundAmount: value.totalRefundAmount,
//         returnDate: value.returnDate,
//         notes: value.notes,
//         products: value.products,
//       };

//       const res = await createPurchaseReturn(data);
//       if (res?.data?.success) setIsOpen?.(false);
//     },
//   });

//   const handlePurchaseSelection = (purchaseId: string) => {
//     const purchase = purchaseData?.getAllPurchases?.find(p => p._id === purchaseId);
//     setSelectedPurchase(purchase);
//     form.setFieldValue('originalPurchaseId', purchaseId);

//     // Initialize products for return
//     if (purchase?.products) {
//       const returnProducts = purchase.products.map((product: any) => ({
//         productId: product.product._id,
//         productName: product.product.name,
//         originalQuantity: product.quantity,
//         returnQuantity: 0,
//         price: product.price,
//       }));
//       form.setFieldValue('products', returnProducts);
//     }
//   };

//   const calculateTotalRefund = () => {
//     const products = form.state.values.products;
//     const total = products.reduce((sum: number, product: any) => {
//       return sum + (product.returnQuantity * product.price);
//     }, 0);
//     form.setFieldValue('totalRefundAmount', total);
//   };

//   if (isPending) {
//     return <Loader titleName="Creating Purchase Return" />;
//   }

//   return (
//     <div className="w-full h-full">
//       {/* Header Section */}
//       <section className="flex flex-row items-center gap-8 p-4 border-b-2">
//         <Icon
//           icon="tabler:arrow-left"
//           width="24"
//           height="24"
//           onClick={() => setIsOpen?.(false)}
//           className="cursor-pointer"
//         />
//         <h1 className="text-2xl font-semibold">Add Purchase Return</h1>
//       </section>

//       {/* Form */}
//       <form
//         onSubmit={(e) => {
//           e.preventDefault();
//           form.handleSubmit();
//         }}
//         className="w-full h-full flex flex-col gap-6 py-4 px-6"
//       >
//         <section className="flex flex-col gap-4 w-full">
//           <Text size="body-md-lg" variant="fade-black">
//             Return Details
//           </Text>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             {/* Return Number */}
//             <form.Field name="returnNo">
//               {(field) => (
//                 <section>
//                   <InputField
//                     label="Return No."
//                     placeholder="Enter return number"
//                     value={field.state.value}
//                     onChange={(e) => field.handleChange(e.target.value)}
//                   />
//                   <FieldError field={field} />
//                 </section>
//               )}
//             </form.Field>

//             {/* Return Date */}
//             <form.Field name="returnDate">
//               {(field) => (
//                 <section>
//                   <InputField
//                     label="Return Date"
//                     type="date"
//                     value={field.state.value}
//                     onChange={(e) => field.handleChange(e.target.value)}
//                   />
//                   <FieldError field={field} />
//                 </section>
//               )}
//             </form.Field>
//           </div>

//           {/* Original Purchase Selection */}
//           <div className="space-y-2">
//             <Text size="body-sm" className="font-medium">Select Original Purchase</Text>
//             <select
//               className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//               onChange={(e) => handlePurchaseSelection(e.target.value)}
//               value={form.state.values.originalPurchaseId}
//             >
//               <option value="">Select a purchase to return</option>
//               {purchaseData?.getAllPurchases?.map((purchase: any) => (
//                 <option key={purchase._id} value={purchase._id}>
//                   {purchase.billNo} - {purchase.supplier.name} - Rs. {purchase.totalAmount.toFixed(2)}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* Selected Purchase Details */}
//           {selectedPurchase && (
//             <div className="bg-gray-50 p-4 rounded-lg space-y-3">
//               <Text size="body-md" className="font-semibold">Selected Purchase Details</Text>
//               <div className="grid grid-cols-2 gap-4 text-sm">
//                 <div>
//                   <span className="text-gray-600">Bill No:</span>
//                   <span className="ml-2 font-medium">{selectedPurchase.billNo}</span>
//                 </div>
//                 <div>
//                   <span className="text-gray-600">Supplier:</span>
//                   <span className="ml-2 font-medium">{selectedPurchase.supplier.name}</span>
//                 </div>
//                 <div>
//                   <span className="text-gray-600">Total Amount:</span>
//                   <span className="ml-2 font-medium">Rs. {selectedPurchase.totalAmount.toFixed(2)}</span>
//                 </div>
//                 <div>
//                   <span className="text-gray-600">Purchase Date:</span>
//                   <span className="ml-2 font-medium">
//                     {new Date(selectedPurchase.createdAt).toLocaleDateString()}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Products to Return */}
//           {form.state.values.products.length > 0 && (
//             <div className="space-y-4">
//               <Text size="body-md-lg" variant="fade-black">
//                 Products to Return
//               </Text>

//               {form.state.values.products.map((product: any, index: number) => (
//                 <div key={index} className="border border-gray-200 p-4 rounded-lg">
//                   <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
//                     <div>
//                       <Text size="body-sm" className="font-medium mb-1">Product Name</Text>
//                       <Text size="body-sm" className="text-gray-600">{product.productName}</Text>
//                     </div>
//                     <div>
//                       <Text size="body-sm" className="font-medium mb-1">Original Quantity</Text>
//                       <Text size="body-sm" className="text-gray-600">{product.originalQuantity}</Text>
//                     </div>
//                     <div>
//                       <InputField
//                         label="Return Quantity"
//                         type="number"
//                         min={0}
//                         max={product.originalQuantity}
//                         value={product.returnQuantity}
//                         onChange={(e) => {
//                           const newProducts = [...form.state.values.products];
//                           newProducts[index].returnQuantity = Number(e.target.value);
//                           form.setFieldValue('products', newProducts);
//                           calculateTotalRefund();
//                         }}
//                       />
//                     </div>
//                     <div>
//                       <Text size="body-sm" className="font-medium mb-1">Unit Price</Text>
//                       <Text size="body-sm" className="text-gray-600">Rs. {product.price.toFixed(2)}</Text>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}

//           {/* Notes */}
//           <form.Field name="notes">
//             {(field) => (
//               <section>
//                 <AreaField
//                   label="Notes (Optional)"
//                   placeholder="Enter any additional notes about the return"
//                   value={field.state.value}
//                   onChange={(e) => field.handleChange(e.target.value)}
//                   rows={3}
//                 />
//                 <FieldError field={field} />
//               </section>
//             )}
//           </form.Field>

//           {/* Total Refund Amount */}
//           <form.Field name="totalRefundAmount">
//             {(field) => (
//               <section>
//                 <InputField
//                   label="Total Refund Amount"
//                   type="number"
//                   value={field.state.value}
//                   readOnly
//                   className="bg-gray-50"
//                 />
//               </section>
//             )}
//           </form.Field>
//         </section>

//         <button
//           type="submit"
//           className="bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition-colors font-medium"
//           disabled={!selectedPurchase || form.state.values.products.every((p: any) => p.returnQuantity === 0)}
//         >
//           Create Purchase Return
//         </button>
//       </form>
//     </div>
//   );
// };

// export default AddPurchaseReturn;
