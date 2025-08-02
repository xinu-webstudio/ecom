export const csvCashFlowGenerator = (profitLossData: any) => {
  if (!profitLossData) return [];

  return [
    {
      Category: 'Gross Sales',
      Inflow: profitLossData.grossSales ?? 0,
      Outflow: '',
      Balance: '',
    },
    {
      Category: 'Goods Return',
      Inflow: '',
      Outflow: profitLossData.goodsReturn ?? 0,
      Balance: '',
    },
    {
      Category: 'Discounts',
      Inflow: '',
      Outflow: profitLossData.discounts ?? 0,
      Balance: '',
    },
    {
      Category: 'Bad Debts',
      Inflow: '',
      Outflow: profitLossData.badDebts ?? 0,
      Balance: '',
    },
    {
      Category: 'Cost of Goods Sold (COGS)',
      Inflow: '',
      Outflow: profitLossData.cogs ?? 0,
      Balance: '',
    },
    {
      Category: 'Income From Revenue',
      Inflow: profitLossData.incomeFromRevenue ?? 0,
      Outflow: '',
      Balance: '',
    },
    ...profitLossData.expenseSummary.map((expense: any) => ({
      Category: `Expense - ${expense.category}`,
      Inflow: '',
      Outflow: expense.amount ?? 0,
      Balance: '',
    })),
    {
      Category: 'Total Expenses',
      Inflow: '',
      Outflow: profitLossData.totalExpenses ?? 0,
      Balance: '',
    },
    {
      Category: 'Net Profit / Loss',
      Inflow: '',
      Outflow: '',
      Balance: profitLossData.incomeFromRevenue - profitLossData.totalExpenses,
    },
  ];
};
