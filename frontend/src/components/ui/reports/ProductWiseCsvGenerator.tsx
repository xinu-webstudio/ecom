export const formatProductWiseSalesReport = (data: any[]) => {
  console.log(data, 'from the mapper function');
  if (!Array.isArray(data)) return { inflows: [], outflows: [], balance: 0 };

  const inflows = data.map((product: any) => ({
    label: `${product.product} (${product.brand} - ${product.category})`,
    value: product.totalRevenue,
  }));

  const outflows = data.map((product: any) => ({
    label: `${product.product} (${product.brand} - ${product.category})`,
    value: product.unitsSold,
  }));

  if (!inflows || !outflows) return [];

  return inflows.map((inflow, index) => {
    return {
      Product: inflow.label, // Use label from inflows
      UnitSold: outflows[index]?.value || 0, // Get corresponding outflow value, default to 0 if not found
      Amount: `Rs. ${inflow.value}`, // Use inflow value
    };
  });
};

export const formatBrandWiseSalesReport = (data: any[]) => {
  const toSend = data?.map((subData: any) => ({
    brand: subData?.brand,
    totalRevenueGenerated: subData?.totalRevenue,
    totalOrders: subData?.totalOrders,
    percentageShare: subData?.percentageShare,
  }));
  return toSend ?? [];
};

export const formatCategoryWiseSalesReport = (data: any[]) => {
  const toSend = data?.map((subData: any) => ({
    category: subData?.category,
    totalRevenueGenerated: subData?.totalRevenue,
    totalOrders: subData?.totalOrders,
    percentageShare: subData?.percentageShare,
  }));
  return toSend ?? [];
};
