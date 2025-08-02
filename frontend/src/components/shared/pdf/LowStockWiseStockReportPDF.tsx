import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Define the type for ProductStock data
interface ProductStock {
  status: string;
  productName: string;
  category: string;
  currentStock: number;
  minimumStock: number;
}

interface LowStockReportProps {
  data: ProductStock[];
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
    color: '#f59e0b', // Amber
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
    color: '#f59e0b', // Amber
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
  productCell: {
    width: '30%',
    fontSize: 8,
    padding: 4,
  },
  categoryCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
  },
  currentStockCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  minimumStockCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  deficitCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  statusCell: {
    width: '10%',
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
  summaryCardAmber: {
    backgroundColor: '#fef3c7',
  },
  summaryCardRed: {
    backgroundColor: '#fee2e2',
  },
  summaryCardOrange: {
    backgroundColor: '#ffedd5',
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
  lowStockBadge: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
  },
  outOfStockBadge: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
  },
  criticalBadge: {
    backgroundColor: '#fecaca',
    color: '#b91c1c',
  },
  priorityContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  priorityTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#4b5563',
  },
  priorityCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
    padding: 10,
    marginBottom: 10,
  },
  priorityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  priorityProduct: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#4b5563',
    width: '80%',
  },
  priorityStatus: {
    fontSize: 8,
  },
  priorityDetails: {
    marginTop: 5,
  },
  priorityDetailRow: {
    flexDirection: 'row',
    marginBottom: 3,
  },
  priorityDetailLabel: {
    fontSize: 7,
    color: '#6b7280',
    width: '30%',
  },
  priorityDetailValue: {
    fontSize: 7,
    color: '#4b5563',
    width: '70%',
  },
  priorityBarContainer: {
    marginTop: 8,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
  },
  priorityBar: {
    height: 8,
    borderRadius: 4,
  },
  priorityBarLabel: {
    fontSize: 7,
    color: '#6b7280',
    marginTop: 3,
  },
  categoryBreakdownContainer: {
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
    padding: 10,
  },
  categoryBreakdownTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#4b5563',
  },
  categoryBreakdownRow: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'center',
  },
  categoryBreakdownLabel: {
    width: '25%',
    fontSize: 8,
    color: '#6b7280',
  },
  categoryBreakdownBarContainer: {
    width: '55%',
    height: 10,
    backgroundColor: '#e5e7eb',
    borderRadius: 5,
    marginRight: 10,
  },
  categoryBreakdownBar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#f59e0b',
  },
  categoryBreakdownValue: {
    width: '20%',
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
    borderLeftColor: '#f59e0b',
    paddingLeft: 8,
  },
  insightText: {
    fontSize: 8,
    color: '#4b5563',
  },
  highlightText: {
    color: '#f59e0b',
    fontWeight: 'bold',
  },
  actionItemsContainer: {
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
    padding: 10,
  },
  actionItemsTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#4b5563',
  },
  actionItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  actionItemBullet: {
    width: 12,
    fontSize: 8,
    color: '#f59e0b',
    fontWeight: 'bold',
  },
  actionItemText: {
    flex: 1,
    fontSize: 8,
    color: '#4b5563',
  },
});

// Get status badge based on status
const getStatusBadge = (status: string) => {
  const statusLower = status.toLowerCase();
  if (statusLower.includes('out') || statusLower === 'out of stock')
    return styles.outOfStockBadge;
  if (statusLower.includes('critical')) return styles.criticalBadge;
  return styles.lowStockBadge;
};

// Calculate stock deficit
const calculateDeficit = (current: number, minimum: number): number => {
  return Math.max(0, minimum - current);
};

// Calculate stock level percentage
const calculateStockLevelPercentage = (
  current: number,
  minimum: number
): number => {
  if (minimum === 0) return 100;
  return Math.min(100, (current / minimum) * 100);
};

// Create PDF Document component
export const LowStockDocument = ({
  data,
  companyName = 'Your Company Name',
  companyAddress = '123 Business Street, City, Country',
  companyContact = '+1 (123) 456-7890 | support@yourcompany.com',
  reportPeriod = 'January 1 - December 31, 2024',
  generatedDate = '2025-03-08',
}: LowStockReportProps) => {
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

  // Add deficit and percentage to each product
  const productsWithDeficit = data.map((product) => ({
    ...product,
    deficit: calculateDeficit(product.currentStock, product.minimumStock),
    stockLevelPercentage: calculateStockLevelPercentage(
      product.currentStock,
      product.minimumStock
    ),
  }));

  // Sort products by stock level percentage (lowest to highest)
  const sortedProducts = [...productsWithDeficit].sort(
    (a, b) => a.stockLevelPercentage - b.stockLevelPercentage
  );

  // Count products by status
  const outOfStockCount = data.filter(
    (product) =>
      product.status.toLowerCase().includes('out') ||
      product.status.toLowerCase() === 'out of stock'
  ).length;

  const criticalCount = data.filter((product) =>
    product.status.toLowerCase().includes('critical')
  ).length;

  const lowStockCount = data.length - outOfStockCount - criticalCount;

  // Group products by category
  const categoryCounts: Record<string, number> = {};
  data.forEach((product) => {
    if (categoryCounts[product.category]) {
      categoryCounts[product.category]++;
    } else {
      categoryCounts[product.category] = 1;
    }
  });

  // Convert to array and sort by count
  const categoryBreakdown = Object.entries(categoryCounts)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  // Calculate total deficit
  const totalDeficit = productsWithDeficit.reduce(
    (sum, product) => sum + product.deficit,
    0
  );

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
          <Text style={styles.title}>Low Stock Report</Text>
          <Text style={styles.subtitle}>
            Period: {reportPeriod} | Report Date: {formattedDate}
          </Text>
        </View>

        {/* Summary Cards */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.bold}>Low Stock Overview</Text>
          </View>
          <View style={styles.summaryContent}>
            <View style={[styles.summaryCard, styles.summaryCardAmber]}>
              <Text style={styles.summaryCardLabel}>Total Low Stock Items</Text>
              <Text style={styles.summaryCardValue}>{data.length}</Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardRed]}>
              <Text style={styles.summaryCardLabel}>Out of Stock</Text>
              <Text style={styles.summaryCardValue}>{outOfStockCount}</Text>
              <Text style={styles.smallText}>
                {((outOfStockCount / data.length) * 100).toFixed(1)}% of low
                stock items
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardOrange]}>
              <Text style={styles.summaryCardLabel}>Critical Stock</Text>
              <Text style={styles.summaryCardValue}>{criticalCount}</Text>
              <Text style={styles.smallText}>
                {((criticalCount / data.length) * 100).toFixed(1)}% of low stock
                items
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardAmber]}>
              <Text style={styles.summaryCardLabel}>Low Stock</Text>
              <Text style={styles.summaryCardValue}>{lowStockCount}</Text>
              <Text style={styles.smallText}>
                {((lowStockCount / data.length) * 100).toFixed(1)}% of low stock
                items
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardRed]}>
              <Text style={styles.summaryCardLabel}>Total Deficit</Text>
              <Text style={styles.summaryCardValue}>{totalDeficit}</Text>
              <Text style={styles.smallText}>
                Units needed to reach minimum levels
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardOrange]}>
              <Text style={styles.summaryCardLabel}>Affected Categories</Text>
              <Text style={styles.summaryCardValue}>
                {categoryBreakdown.length}
              </Text>
            </View>
          </View>
        </View>

        {/* Low Stock Products Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.productCell, styles.headerText]}>Product</Text>

            <Text style={[styles.currentStockCell, styles.headerText]}>
              Current
            </Text>
            <Text style={[styles.minimumStockCell, styles.headerText]}>
              Minimum
            </Text>
            <Text style={[styles.deficitCell, styles.headerText]}>Deficit</Text>
            <Text style={[styles.statusCell, styles.headerText]}>Status</Text>
          </View>

          {sortedProducts.map((product, index) => (
            <View
              key={`${product.productName}-${index}`}
              style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
            >
              <Text style={styles.productCell}>{product.productName}</Text>

              <Text style={styles.currentStockCell}>
                {product.currentStock}
              </Text>
              <Text style={styles.minimumStockCell}>
                {product.minimumStock}
              </Text>
              <Text style={styles.deficitCell}>{product.deficit}</Text>
              <View style={styles.statusCell}>
                <Text style={[styles.badge, getStatusBadge(product.status)]}>
                  {product.status}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Priority Restock Items */}
        <View style={styles.priorityContainer}>
          <Text style={styles.priorityTitle}>Priority Restock Items</Text>

          {sortedProducts.slice(0, 3).map((product, index) => (
            <View
              key={`priority-${product.productName}-${index}`}
              style={styles.priorityCard}
            >
              <View style={styles.priorityHeader}>
                <Text style={styles.priorityProduct}>
                  {product.productName}
                </Text>
                <Text
                  style={[
                    styles.priorityStatus,
                    styles.badge,
                    getStatusBadge(product.status),
                  ]}
                >
                  {product.status}
                </Text>
              </View>

              <View style={styles.priorityDetails}>
                <View style={styles.priorityDetailRow}>
                  <Text style={styles.priorityDetailLabel}>Category:</Text>
                  <Text style={styles.priorityDetailValue}>
                    {product.category}
                  </Text>
                </View>
                <View style={styles.priorityDetailRow}>
                  <Text style={styles.priorityDetailLabel}>Current Stock:</Text>
                  <Text style={styles.priorityDetailValue}>
                    {product.currentStock} units
                  </Text>
                </View>
                <View style={styles.priorityDetailRow}>
                  <Text style={styles.priorityDetailLabel}>
                    Minimum Required:
                  </Text>
                  <Text style={styles.priorityDetailValue}>
                    {product.minimumStock} units
                  </Text>
                </View>
                <View style={styles.priorityDetailRow}>
                  <Text style={styles.priorityDetailLabel}>Deficit:</Text>
                  <Text style={styles.priorityDetailValue}>
                    {product.deficit} units
                  </Text>
                </View>
              </View>

              <View style={styles.priorityBarContainer}>
                <View
                  style={[
                    styles.priorityBar,
                    {
                      width: `${Math.min(product.stockLevelPercentage, 100)}%`,
                      backgroundColor:
                        product.stockLevelPercentage <= 0
                          ? '#ef4444'
                          : product.stockLevelPercentage < 50
                            ? '#f59e0b'
                            : '#84cc16',
                    },
                  ]}
                />
              </View>
              <Text style={styles.priorityBarLabel}>
                Stock Level: {product.stockLevelPercentage.toFixed(0)}% of
                minimum
              </Text>
            </View>
          ))}
        </View>

        {/* Category Breakdown */}
        {/* <View style={styles.categoryBreakdownContainer}>
          <Text style={styles.categoryBreakdownTitle}>Category Breakdown</Text>

          {categoryBreakdown.map((category, index) => (
            <View
              key={`breakdown-${category.category}-${index}`}
              style={styles.categoryBreakdownRow}
            >
              <Text style={styles.categoryBreakdownLabel}>
                {category.category}
              </Text>
              <View style={styles.categoryBreakdownBarContainer}>
                <View
                  style={[
                    styles.categoryBreakdownBar,
                    {
                      width: `${Math.min((category.count / data.length) * 100, 100)}%`,
                    },
                  ]}
                />
              </View>
              <Text style={styles.categoryBreakdownValue}>
                {category.count} items (
                {((category.count / data.length) * 100).toFixed(0)}%)
              </Text>
            </View>
          ))}
        </View> */}

        {/* Insights Section */}
        <View style={styles.insightsContainer}>
          <Text style={styles.insightsTitle}>Stock Insights</Text>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              <Text style={styles.highlightText}>{outOfStockCount}</Text>{' '}
              products are completely out of stock and require immediate
              attention.
            </Text>
          </View>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              <Text style={styles.highlightText}>
                {categoryBreakdown[0]?.category || 'N/A'}
              </Text>{' '}
              is the most affected category with
              <Text style={styles.highlightText}>
                {' '}
                {categoryBreakdown[0]?.count || 0}
              </Text>{' '}
              low stock items.
            </Text>
          </View>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              A total of{' '}
              <Text style={styles.highlightText}>{totalDeficit}</Text> units
              need to be ordered across all products to reach minimum stock
              levels.
            </Text>
          </View>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              The average stock level is{' '}
              <Text style={styles.highlightText}>
                {(
                  sortedProducts.reduce(
                    (sum, product) => sum + product.stockLevelPercentage,
                    0
                  ) / sortedProducts.length
                ).toFixed(1)}
                %
              </Text>{' '}
              of the minimum required levels.
            </Text>
          </View>
        </View>

        {/* Action Items */}
        <View style={styles.actionItemsContainer}>
          <Text style={styles.actionItemsTitle}>Recommended Actions</Text>

          <View style={styles.actionItem}>
            <Text style={styles.actionItemBullet}>•</Text>
            <Text style={styles.actionItemText}>
              Place immediate orders for the {outOfStockCount} out-of-stock
              products.
            </Text>
          </View>

          <View style={styles.actionItem}>
            <Text style={styles.actionItemBullet}>•</Text>
            <Text style={styles.actionItemText}>
              Review inventory levels for{' '}
              {categoryBreakdown[0]?.category || 'top category'} products and
              adjust minimum stock levels if needed.
            </Text>
          </View>

          <View style={styles.actionItem}>
            <Text style={styles.actionItemBullet}>•</Text>
            <Text style={styles.actionItemText}>
              Schedule regular stock checks for products with critical stock
              levels.
            </Text>
          </View>

          <View style={styles.actionItem}>
            <Text style={styles.actionItemBullet}>•</Text>
            <Text style={styles.actionItemText}>
              Consider bulk ordering for frequently low-stock items to reduce
              ordering frequency.
            </Text>
          </View>

          <View style={styles.actionItem}>
            <Text style={styles.actionItemBullet}>•</Text>
            <Text style={styles.actionItemText}>
              Evaluate supplier performance for categories with persistent stock
              issues.
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            This is an official low stock report generated by {companyName}.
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
