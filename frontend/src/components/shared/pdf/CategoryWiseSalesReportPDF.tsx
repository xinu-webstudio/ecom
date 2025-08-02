import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Define the type for CategoryWise data
interface CategoryWise {
  category: string;
  totalOrders: number;
  totalRevenue: number;
  percentageShare: number;
}

interface CategoryWiseReportProps {
  data: CategoryWise[];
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
  table: {
    display: 'flex',
    width: 'auto',
    borderWidth: 1,
    borderColor: '#f0f0f0',
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#f9f9f9',
    padding: 8,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    padding: 8,
  },
  tableRowAlt: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    padding: 8,
    backgroundColor: '#f9f9f9',
  },
  categoryCell: {
    width: '30%',
    fontSize: 8,
    padding: 4,
  },
  ordersCell: {
    width: '20%',
    fontSize: 8,
    padding: 4,
    textAlign: 'right',
  },
  revenueCell: {
    width: '30%',
    fontSize: 8,
    padding: 4,
    textAlign: 'right',
  },
  shareCell: {
    width: '20%',
    fontSize: 8,
    padding: 4,
    textAlign: 'right',
  },
  headerText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  bold: {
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
  summaryCardBlue: {
    backgroundColor: '#eff6ff',
  },
  summaryCardGreen: {
    backgroundColor: '#f0fdf4',
  },
  summaryCardPurple: {
    backgroundColor: '#faf5ff',
  },
  summaryCardOrange: {
    backgroundColor: '#fff7ed',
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
  totalRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    padding: 8,
    backgroundColor: '#f9f9f9',
  },
  marketShareContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  marketShareTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  marketShareRow: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  marketShareLabel: {
    width: '30%',
    fontSize: 8,
  },
  marketShareBar: {
    height: 12,
    marginRight: 10,
  },
  marketShareValue: {
    width: '15%',
    fontSize: 8,
    textAlign: 'right',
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
export const CategoryWiseDocument = ({
  data,
  companyName = 'Your Company Name',
  companyAddress = '123 Business Street, City, Country',
  companyContact = '+1 (123) 456-7890 | support@yourcompany.com',
  reportPeriod = 'January 1 - December 31, 2024',
  generatedDate = '2025-03-08',
}: CategoryWiseReportProps) => {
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

  // Calculate summary metrics
  const totalOrders = data.reduce((sum, item) => sum + item.totalOrders, 0);
  const totalRevenue = data.reduce((sum, item) => sum + item.totalRevenue, 0);

  // Find top performing category
  const topCategory = [...data].sort(
    (a, b) => b.totalRevenue - a.totalRevenue
  )[0];

  // Sort data by revenue (highest to lowest)
  const sortedData = [...data].sort((a, b) => b.totalRevenue - a.totalRevenue);

  console.log(sortedData, 'sroted');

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
          <Text style={styles.title}>Category-wise Sales Report</Text>
          {/* <Text style={styles.subtitle}>
            Period: {reportPeriod} | Report Date: {formattedDate}
          </Text> */}
        </View>

        {/* Categories Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.categoryCell, styles.headerText]}>
              Category
            </Text>
            <Text style={[styles.ordersCell, styles.headerText]}>Orders</Text>
            <Text style={[styles.revenueCell, styles.headerText]}>Revenue</Text>
            <Text style={[styles.shareCell, styles.headerText]}>
              Market Share
            </Text>
          </View>

          {sortedData.map((item, index) => (
            <View
              key={`${item.category}-${index}`}
              style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
            >
              <Text style={styles.categoryCell}>{item.category}</Text>
              <Text style={styles.ordersCell}>
                {item.totalOrders.toLocaleString()}
              </Text>
              <Text style={styles.revenueCell}>
                {formatCurrency(item.totalRevenue)}
              </Text>
              <Text style={styles.shareCell}>
                {item.percentageShare.toFixed(2)}%
              </Text>
            </View>
          ))}

          <View style={styles.totalRow}>
            <Text style={[styles.categoryCell, styles.bold]}>Total</Text>
            <Text style={[styles.ordersCell, styles.bold]}>
              {totalOrders.toLocaleString()}
            </Text>
            <Text style={[styles.revenueCell, styles.bold]}>
              {formatCurrency(totalRevenue)}
            </Text>
            <Text style={[styles.shareCell, styles.bold]}>100.00%</Text>
          </View>
        </View>

        {/* Market Share Visualization (simplified for PDF) */}
        <View style={styles.marketShareContainer}>
          <Text style={styles.marketShareTitle}>Category Market Share</Text>

          {sortedData.slice(0, 5).map((item, index) => (
            <View
              key={`share-${item.category}-${index}`}
              style={styles.marketShareRow}
            >
              <Text style={styles.marketShareLabel}>{item.category}</Text>
              <View
                style={[
                  styles.marketShareBar,
                  {
                    width: `${Math.min(item.percentageShare * 0.55, 55)}%`,
                    backgroundColor:
                      index === 0
                        ? '#4f46e5'
                        : index === 1
                          ? '#10b981'
                          : index === 2
                            ? '#f59e0b'
                            : index === 3
                              ? '#ef4444'
                              : '#8b5cf6',
                  },
                ]}
              />
              <Text style={styles.marketShareValue}>
                {item.percentageShare.toFixed(2)}%
              </Text>
            </View>
          ))}
        </View>

        {/* Summary Cards */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.bold}>Category Performance Overview</Text>
          </View>
          <View style={styles.summaryContent}>
            <View style={[styles.summaryCard, styles.summaryCardBlue]}>
              <Text style={styles.summaryCardLabel}>Total Categories</Text>
              <Text style={styles.summaryCardValue}>{data.length}</Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardGreen]}>
              <Text style={styles.summaryCardLabel}>Total Orders</Text>
              <Text style={styles.summaryCardValue}>
                {totalOrders.toLocaleString()}
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardPurple]}>
              <Text style={styles.summaryCardLabel}>Total Revenue</Text>
              <Text style={styles.summaryCardValue}>
                {formatCurrency(totalRevenue)}
              </Text>
            </View>
          </View>
          <View style={styles.summaryContent}>
            <View style={[styles.summaryCard, styles.summaryCardOrange]}>
              <Text style={styles.summaryCardLabel}>
                Top Performing Category
              </Text>
              <Text style={styles.summaryCardValue}>
                {topCategory?.category || 'N/A'}
              </Text>
              <Text style={styles.smallText}>
                Revenue: {formatCurrency(topCategory?.totalRevenue || 0)}
              </Text>
              <Text style={styles.smallText}>
                Market Share: {topCategory?.percentageShare.toFixed(2) || 0}%
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardBlue]}>
              <Text style={styles.summaryCardLabel}>
                Avg. Revenue per Category
              </Text>
              <Text style={styles.summaryCardValue}>
                {formatCurrency(
                  data.length > 0 ? totalRevenue / data.length : 0
                )}
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardGreen]}>
              <Text style={styles.summaryCardLabel}>
                Avg. Orders per Category
              </Text>
              <Text style={styles.summaryCardValue}>
                {(data.length > 0 ? totalOrders / data.length : 0).toFixed(0)}
              </Text>
            </View>
          </View>
        </View>

        {/* Chart placeholder - actual charts aren't supported in react-pdf */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartPlaceholder}>
            [Category Distribution Pie Chart would appear here in the actual
            application]
          </Text>
          <Text style={styles.chartPlaceholder}>
            Charts are not directly supported in PDF generation
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            This is an official sales report generated by {companyName}.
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
