import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Define the type for TopOrderedProduct data
interface TopOrderedProduct {
  image: string[];
  productName: string;
  totalOrders: number;
  totalQuantity: number;
}

interface TopOrderedProductsReportProps {
  data: TopOrderedProduct[];
  companyName?: string;
  companyAddress?: string;
  companyContact?: string;
  reportPeriod?: string;
  generatedDate?: string;
}

// Create styles with a unique color scheme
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
    borderBottomColor: '#e5e7eb',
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
    color: '#0ea5e9', // Sky blue
  },
  companyInfo: {
    fontSize: 8,
    color: '#6b7280',
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    color: '#0ea5e9', // Sky blue
  },
  subtitle: {
    fontSize: 10,
    textAlign: 'center',
    color: '#6b7280',
    marginBottom: 20,
  },
  table: {
    display: 'flex',
    width: 'auto',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 20,
    borderRadius: 4,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#f3f4f6',
    padding: 8,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    padding: 8,
  },
  tableRowAlt: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    padding: 8,
    backgroundColor: '#f9fafb',
  },
  rankCell: {
    width: '10%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  productCell: {
    width: '40%',
    fontSize: 8,
    padding: 4,
  },
  ordersCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  quantityCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  percentageCell: {
    width: '20%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  headerText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#4b5563',
  },
  bold: {
    fontWeight: 'bold',
  },
  summarySection: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
  },
  summaryHeader: {
    padding: 10,
    backgroundColor: '#f3f4f6',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  summaryContent: {
    padding: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  summaryCard: {
    width: '30%',
    margin: 5,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
  },
  summaryCardSky: {
    backgroundColor: '#e0f2fe',
  },
  summaryCardCyan: {
    backgroundColor: '#ecfeff',
  },
  summaryCardBlue: {
    backgroundColor: '#dbeafe',
  },
  summaryCardLabel: {
    fontSize: 8,
    color: '#6b7280',
  },
  summaryCardValue: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
    color: '#4b5563',
  },
  footer: {
    marginTop: 30,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    fontSize: 8,
    color: '#9ca3af',
    textAlign: 'center',
  },
  pageNumber: {
    position: 'absolute',
    fontSize: 8,
    bottom: 20,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#9ca3af',
  },
  smallText: {
    fontSize: 7,
    color: '#6b7280',
  },
  text: {
    fontSize: 8,
    color: '#4b5563',
  },
  badge: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 10,
    fontSize: 7,
    textAlign: 'center',
    maxWidth: 80,
  },
  topBadge: {
    backgroundColor: '#bae6fd',
    color: '#0369a1',
  },
  barContainer: {
    height: 10,
    backgroundColor: '#e5e7eb',
    borderRadius: 5,
    width: '100%',
  },
  bar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0ea5e9',
  },
  topProductsContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  topProductsTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#4b5563',
  },
  topProductCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
    padding: 10,
    marginBottom: 10,
  },
  topProductHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  topProductName: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#4b5563',
    width: '80%',
  },
  topProductRank: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#0ea5e9',
  },
  topProductStats: {
    flexDirection: 'row',
    marginTop: 5,
  },
  topProductStat: {
    marginRight: 15,
  },
  topProductStatLabel: {
    fontSize: 7,
    color: '#6b7280',
  },
  topProductStatValue: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#4b5563',
  },
  topProductBarLabel: {
    fontSize: 7,
    color: '#6b7280',
    marginBottom: 3,
  },
  chartContainer: {
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
    padding: 10,
  },
  chartTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#4b5563',
    textAlign: 'center',
  },
  chartRow: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'center',
  },
  chartLabel: {
    width: '30%',
    fontSize: 8,
    color: '#6b7280',
  },
  chartBarContainer: {
    width: '60%',
    height: 12,
    backgroundColor: '#e5e7eb',
    borderRadius: 6,
    marginRight: 10,
  },
  chartBar: {
    height: 12,
    borderRadius: 6,
  },
  chartValue: {
    width: '10%',
    fontSize: 8,
    textAlign: 'right',
    color: '#4b5563',
  },
  insightsContainer: {
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
    padding: 10,
  },
  insightsTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#4b5563',
  },
  insightRow: {
    flexDirection: 'row',
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#0ea5e9',
    paddingLeft: 8,
  },
  insightText: {
    fontSize: 8,
    color: '#4b5563',
  },
  highlightText: {
    color: '#0ea5e9',
    fontWeight: 'bold',
  },
  imagePlaceholder: {
    width: 40,
    height: 40,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    marginRight: 10,
  },
});

// Create PDF Document component
export const TopOrderedProductsDocument = ({
  data,
  companyName = 'Your Company Name',
  companyAddress = '123 Business Street, City, Country',
  companyContact = '+1 (123) 456-7890 | support@yourcompany.com',
  reportPeriod = 'January 1 - December 31, 2024',
  generatedDate = '2025-03-08',
}: TopOrderedProductsReportProps) => {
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

  // Calculate total orders across all products
  const totalOrders = data.reduce(
    (sum, product) => sum + product.totalOrders,
    0
  );

  // Calculate total quantity across all products
  const totalQuantity = data.reduce(
    (sum, product) => sum + product.totalQuantity,
    0
  );

  // Calculate percentage of total orders for each product
  const productsWithPercentage = data.map((product) => ({
    ...product,
    percentage: (product.totalOrders / totalOrders) * 100,
  }));

  // Sort products by total orders (highest to lowest)
  const sortedProducts = [...productsWithPercentage].sort(
    (a, b) => b.totalOrders - a.totalOrders
  );

  // Find top product
  const topProduct = sortedProducts[0];

  // Calculate average quantity per order
  const avgQuantityPerOrder = totalOrders > 0 ? totalQuantity / totalOrders : 0;

  // Calculate average orders per product
  const avgOrdersPerProduct = data.length > 0 ? totalOrders / data.length : 0;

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
          <Text style={styles.title}>Top Ordered Products Report</Text>
          <Text style={styles.subtitle}>
            Period: {reportPeriod} | Report Date: {formattedDate}
          </Text>
        </View>

        {/* Summary Cards */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.bold}>Product Orders Overview</Text>
          </View>
          <View style={styles.summaryContent}>
            <View style={[styles.summaryCard, styles.summaryCardSky]}>
              <Text style={styles.summaryCardLabel}>Total Products</Text>
              <Text style={styles.summaryCardValue}>{data.length}</Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardCyan]}>
              <Text style={styles.summaryCardLabel}>Total Orders</Text>
              <Text style={styles.summaryCardValue}>{totalOrders}</Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardBlue]}>
              <Text style={styles.summaryCardLabel}>Total Quantity</Text>
              <Text style={styles.summaryCardValue}>{totalQuantity}</Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardSky]}>
              <Text style={styles.summaryCardLabel}>Top Product</Text>
              <Text style={styles.summaryCardValue}>
                {topProduct?.productName.length > 15
                  ? topProduct?.productName.substring(0, 15) + '...'
                  : topProduct?.productName || 'N/A'}
              </Text>
              <Text style={styles.smallText}>
                {topProduct?.percentage.toFixed(1) || 0}% of orders
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardCyan]}>
              <Text style={styles.summaryCardLabel}>Avg. Quantity/Order</Text>
              <Text style={styles.summaryCardValue}>
                {avgQuantityPerOrder.toFixed(1)}
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardBlue]}>
              <Text style={styles.summaryCardLabel}>Avg. Orders/Product</Text>
              <Text style={styles.summaryCardValue}>
                {avgOrdersPerProduct.toFixed(1)}
              </Text>
            </View>
          </View>
        </View>

        {/* Top Products Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.rankCell, styles.headerText]}>Rank</Text>
            <Text style={[styles.productCell, styles.headerText]}>Product</Text>
            <Text style={[styles.ordersCell, styles.headerText]}>Orders</Text>
            <Text style={[styles.quantityCell, styles.headerText]}>
              Quantity
            </Text>
            <Text style={[styles.percentageCell, styles.headerText]}>
              % of Orders
            </Text>
          </View>

          {sortedProducts.map((product, index) => (
            <View
              key={`${product.productName}-${index}`}
              style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
            >
              <Text style={styles.rankCell}>#{index + 1}</Text>
              <Text style={styles.productCell}>
                {index === 0 ? (
                  <Text>
                    {product.productName} <Text style={styles.badge}>Top</Text>
                  </Text>
                ) : (
                  product.productName
                )}
              </Text>
              <Text style={styles.ordersCell}>{product.totalOrders}</Text>
              <Text style={styles.quantityCell}>{product.totalQuantity}</Text>
              <Text style={styles.percentageCell}>
                {product.percentage.toFixed(1)}%
              </Text>
            </View>
          ))}
        </View>

        {/* Top 3 Products Detailed Cards */}
        <View style={styles.topProductsContainer}>
          <Text style={styles.topProductsTitle}>Top 3 Products Details</Text>

          {sortedProducts.slice(0, 3).map((product, index) => (
            <View
              key={`top-${product.productName}-${index}`}
              style={styles.topProductCard}
            >
              <View style={styles.topProductHeader}>
                <Text style={styles.topProductName}>{product.productName}</Text>
                <Text style={styles.topProductRank}>#{index + 1}</Text>
              </View>

              <View style={styles.topProductBarLabel}>
                <Text>Order Share ({product.percentage.toFixed(1)}%)</Text>
              </View>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    { width: `${Math.min(product.percentage, 100)}%` },
                  ]}
                />
              </View>

              <View style={styles.topProductStats}>
                <View style={styles.topProductStat}>
                  <Text style={styles.topProductStatLabel}>Total Orders</Text>
                  <Text style={styles.topProductStatValue}>
                    {product.totalOrders}
                  </Text>
                </View>
                <View style={styles.topProductStat}>
                  <Text style={styles.topProductStatLabel}>Total Quantity</Text>
                  <Text style={styles.topProductStatValue}>
                    {product.totalQuantity}
                  </Text>
                </View>
                <View style={styles.topProductStat}>
                  <Text style={styles.topProductStatLabel}>Avg. Qty/Order</Text>
                  <Text style={styles.topProductStatValue}>
                    {(product.totalQuantity / product.totalOrders).toFixed(1)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Order Distribution Chart */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Product Order Distribution</Text>

          {sortedProducts.slice(0, 5).map((product, index) => (
            <View
              key={`chart-${product.productName}-${index}`}
              style={styles.chartRow}
            >
              <Text style={styles.chartLabel}>
                {product.productName.length > 20
                  ? product.productName.substring(0, 20) + '...'
                  : product.productName}
              </Text>
              <View style={styles.chartBarContainer}>
                <View
                  style={[
                    styles.chartBar,
                    {
                      width: `${Math.min(product.percentage, 100)}%`,
                      backgroundColor:
                        index === 0
                          ? '#0ea5e9'
                          : index === 1
                            ? '#06b6d4'
                            : index === 2
                              ? '#0284c7'
                              : index === 3
                                ? '#38bdf8'
                                : '#7dd3fc',
                    },
                  ]}
                />
              </View>
              <Text style={styles.chartValue}>
                {product.percentage.toFixed(1)}%
              </Text>
            </View>
          ))}
        </View>

        {/* Insights Section */}
        <View style={styles.insightsContainer}>
          <Text style={styles.insightsTitle}>Product Insights</Text>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              <Text style={styles.highlightText}>
                {topProduct?.productName || 'N/A'}
              </Text>{' '}
              is the most ordered product, accounting for{' '}
              <Text style={styles.highlightText}>
                {topProduct?.percentage.toFixed(1) || 0}%
              </Text>{' '}
              of all orders with{' '}
              <Text style={styles.highlightText}>
                {topProduct?.totalOrders || 0}
              </Text>{' '}
              orders.
            </Text>
          </View>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              The top 3 products account for
              <Text style={styles.highlightText}>
                {' '}
                {sortedProducts
                  .slice(0, 3)
                  .reduce((sum, product) => sum + product.percentage, 0)
                  .toFixed(1)}
                %{' '}
              </Text>
              of all orders.
            </Text>
          </View>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              On average, each product was ordered{' '}
              <Text style={styles.highlightText}>
                {avgOrdersPerProduct.toFixed(1)}
              </Text>{' '}
              times during the reporting period.
            </Text>
          </View>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              The average quantity per order is{' '}
              <Text style={styles.highlightText}>
                {avgQuantityPerOrder.toFixed(1)}
              </Text>{' '}
              units.
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            This is an official product orders report generated by {companyName}
            .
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
