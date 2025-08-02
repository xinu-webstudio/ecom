import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Define the type for profit & loss data
interface ProfitLossData {
  grossSales: number;
  goodsReturn: number;
  discounts: number;
  badDebts: number;
  cogs: number;
  incomeFromRevenue: number;
  totalExpenses: number;
  expenseSummary: { category: string; amount: number }[];
}

interface ProfitLossPdfProps {
  data: ProfitLossData;
  companyName?: string;
  companyAddress?: string;
  companyContact?: string;
  reportPeriod?: string;
  generatedDate?: string;
}

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    padding: 30,
    backgroundColor: '#ffffff',
  },
  section: {
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  companyName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  companyInfo: {
    fontSize: 8,
    color: '#666',
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  subtitle: {
    fontSize: 10,
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
  },
  financialStatement: {
    borderWidth: 1,
    borderColor: '#f0f0f0',
    marginBottom: 20,
  },
  statementHeader: {
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  statementSection: {
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 5,
    paddingBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  rowAlt: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    backgroundColor: '#f9f9f9',
  },
  rowLabel: {
    fontSize: 8,
    width: '70%',
  },
  rowValue: {
    fontSize: 8,
    width: '30%',
    textAlign: 'right',
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginTop: 5,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopStyle: 'dashed',
    borderTopColor: '#f0f0f0',
    marginTop: 5,
    backgroundColor: '#f9f9f9',
  },
  bold: {
    fontWeight: 'bold',
  },
  profit: {
    color: '#166534',
    fontWeight: 'bold',
  },
  loss: {
    color: '#b91c1c',
    fontWeight: 'bold',
  },
  expenseTable: {
    marginTop: 10,
  },
  expenseTableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#f9f9f9',
    padding: 8,
  },
  expenseTableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    padding: 8,
  },
  expenseTableRowAlt: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    padding: 8,
    backgroundColor: '#f9f9f9',
  },
  expenseCategory: {
    width: '70%',
    fontSize: 8,
    padding: 4,
  },
  expenseAmount: {
    width: '30%',
    fontSize: 8,
    padding: 4,
    textAlign: 'right',
  },
  headerText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  summarySection: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  summaryHeader: {
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  summaryContent: {
    padding: 10,
    flexDirection: 'row',
  },
  summaryCard: {
    flex: 1,
    margin: 5,
    padding: 10,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  summaryCardRevenue: {
    backgroundColor: '#f0fdf4', // Green tint
  },
  summaryCardExpense: {
    backgroundColor: '#fef2f2', // Red tint
  },
  summaryCardProfit: {
    backgroundColor: '#eff6ff', // Blue tint
  },
  summaryCardLabel: {
    fontSize: 8,
    color: '#666',
  },
  summaryCardValue: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
  },
  footer: {
    marginTop: 30,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    fontSize: 8,
    color: '#999',
    textAlign: 'center',
  },
  pageNumber: {
    position: 'absolute',
    fontSize: 8,
    bottom: 20,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#999',
  },
  smallText: {
    fontSize: 7,
    color: '#666',
  },
  text: {
    fontSize: 8,
  },
  chartContainer: {
    height: 200,
    marginVertical: 20,
    padding: 10,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartPlaceholder: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
  },
});

// Format currency helper
const formatCurrency = (amount: number): string => {
  return `Rs. ${amount.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  })}`;
};

// Create PDF Document component
export const ProfitLossDocument = ({
  data,
  companyName = 'Your Company Name',
  companyAddress = '123 Business Street, City, Country',
  companyContact = '+1 (123) 456-7890 | support@yourcompany.com',
  reportPeriod = 'January 1 - December 31, 2024',
  generatedDate = '2025-03-08',
}: ProfitLossPdfProps) => {
  // Format the date string safely
  const formattedDate = (() => {
    try {
      // If it's an ISO string, format it nicely
      if (generatedDate && generatedDate.includes('T')) {
        return new Date(generatedDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
      }
      // Otherwise just use the string directly
      return generatedDate;
    } catch (e) {
      return '2025-03-08'; // Fallback to a simple string if there's an error
    }
  })();

  // Calculate key metrics
  const netSales =
    data.grossSales - data.goodsReturn - data.discounts - data.badDebts;
  const grossProfit = netSales - data.cogs;
  const netProfit = grossProfit - data.totalExpenses;
  const profitMargin = (netProfit / netSales) * 100;

  // Function to render the current year safely
  const getCurrentYear = () => {
    try {
      return '2025'; // Hardcoded year to avoid Date issues
    } catch (e) {
      return '2025';
    }
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header with company info */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View>
              <Text style={styles.companyName}>{companyName}</Text>
              <Text style={styles.companyInfo}>{companyAddress}</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.companyInfo}>{companyContact}</Text>
            <Text style={styles.companyInfo}>Generated: {formattedDate}</Text>
          </View>
        </View>

        {/* Document Title */}
        <View style={styles.section}>
          <Text style={styles.title}>Profit & Loss Statement</Text>
          <Text style={styles.subtitle}>
            Period: {reportPeriod} | Report Date: {formattedDate}
          </Text>
        </View>

        {/* Financial Statement */}
        <View style={styles.financialStatement}>
          <View style={styles.statementHeader}>
            <Text style={styles.bold}>Financial Summary</Text>
          </View>

          {/* Revenue Section */}
          <View style={styles.statementSection}>
            <Text style={styles.sectionTitle}>Revenue</Text>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Gross Sales</Text>
              <Text style={styles.rowValue}>
                {formatCurrency(data.grossSales)}
              </Text>
            </View>

            <View style={styles.rowAlt}>
              <Text style={styles.rowLabel}>Less: Returns</Text>
              <Text style={styles.rowValue}>
                ({formatCurrency(data.goodsReturn)})
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Less: Discounts</Text>
              <Text style={styles.rowValue}>
                ({formatCurrency(data.discounts)})
              </Text>
            </View>

            <View style={styles.rowAlt}>
              <Text style={styles.rowLabel}>Less: Bad Debts</Text>
              <Text style={styles.rowValue}>
                ({formatCurrency(data.badDebts)})
              </Text>
            </View>

            <View style={styles.subtotalRow}>
              <Text style={[styles.rowLabel, styles.bold]}>Net Sales</Text>
              <Text style={[styles.rowValue, styles.bold]}>
                {formatCurrency(netSales)}
              </Text>
            </View>
          </View>

          {/* Cost of Goods Sold Section */}
          <View style={styles.statementSection}>
            <Text style={styles.sectionTitle}>Cost of Goods Sold</Text>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Cost of Goods Sold</Text>
              <Text style={styles.rowValue}>({formatCurrency(data.cogs)})</Text>
            </View>

            <View style={styles.subtotalRow}>
              <Text style={[styles.rowLabel, styles.bold]}>Gross Profit</Text>
              <Text style={[styles.rowValue, styles.bold]}>
                {formatCurrency(grossProfit)}
              </Text>
            </View>
          </View>

          {/* Other Income Section */}
          <View style={styles.statementSection}>
            <Text style={styles.sectionTitle}>Other Income</Text>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Income from Revenue</Text>
              <Text style={styles.rowValue}>
                {formatCurrency(data.incomeFromRevenue)}
              </Text>
            </View>

            <View style={styles.subtotalRow}>
              <Text style={[styles.rowLabel, styles.bold]}>
                Total Other Income
              </Text>
              <Text style={[styles.rowValue, styles.bold]}>
                {formatCurrency(data.incomeFromRevenue)}
              </Text>
            </View>
          </View>

          {/* Expenses Section */}
          <View style={styles.statementSection}>
            <Text style={styles.sectionTitle}>Expenses</Text>

            <View style={styles.expenseTable}>
              <View style={styles.expenseTableHeader}>
                <Text style={[styles.expenseCategory, styles.headerText]}>
                  Category
                </Text>
                <Text style={[styles.expenseAmount, styles.headerText]}>
                  Amount
                </Text>
              </View>

              {data.expenseSummary.map((expense, index) => (
                <View
                  key={expense.category}
                  style={
                    index % 2 === 0
                      ? styles.expenseTableRow
                      : styles.expenseTableRowAlt
                  }
                >
                  <Text style={styles.expenseCategory}>{expense.category}</Text>
                  <Text style={styles.expenseAmount}>
                    {formatCurrency(expense.amount)}
                  </Text>
                </View>
              ))}

              <View style={styles.subtotalRow}>
                <Text style={[styles.expenseCategory, styles.bold]}>
                  Total Expenses
                </Text>
                <Text style={[styles.expenseAmount, styles.bold]}>
                  ({formatCurrency(data.totalExpenses)})
                </Text>
              </View>
            </View>
          </View>

          {/* Net Profit/Loss Section */}
          <View style={styles.statementSection}>
            <View style={styles.totalRow}>
              <Text style={[styles.rowLabel, styles.bold]}>
                Net Profit/Loss
              </Text>
              <Text
                style={[
                  styles.rowValue,
                  netProfit >= 0 ? styles.profit : styles.loss,
                ]}
              >
                {formatCurrency(netProfit)}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={[styles.rowLabel, styles.smallText]}>
                Profit Margin
              </Text>
              <Text
                style={[
                  styles.rowValue,
                  styles.smallText,
                  netProfit >= 0 ? styles.profit : styles.loss,
                ]}
              >
                {profitMargin.toFixed(2)}%
              </Text>
            </View>
          </View>
        </View>

        {/* Summary Cards */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.bold}>Financial Overview</Text>
          </View>
          <View style={styles.summaryContent}>
            <View style={[styles.summaryCard, styles.summaryCardRevenue]}>
              <Text style={styles.summaryCardLabel}>Total Revenue</Text>
              <Text style={styles.summaryCardValue}>
                {formatCurrency(netSales)}
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardExpense]}>
              <Text style={styles.summaryCardLabel}>Total Expenses</Text>
              <Text style={styles.summaryCardValue}>
                {formatCurrency(data.totalExpenses)}
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardProfit]}>
              <Text style={styles.summaryCardLabel}>Net Profit/Loss</Text>
              <Text
                style={[
                  styles.summaryCardValue,
                  netProfit >= 0 ? styles.profit : styles.loss,
                ]}
              >
                {formatCurrency(netProfit)}
              </Text>
            </View>
          </View>
        </View>

        {/* Chart placeholder - actual charts aren't supported in react-pdf */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartPlaceholder}>
            [Expense Breakdown Chart would appear here in the actual
            application]
          </Text>
          <Text style={styles.chartPlaceholder}>
            Charts are not directly supported in PDF generation
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            This is an official financial document generated by {companyName}.
          </Text>
          <Text>
            © {getCurrentYear()} {companyName}. All rights reserved.
          </Text>
        </View>

        {/* Page number */}
        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
          fixed
        />
      </Page>
    </Document>
  );
};
