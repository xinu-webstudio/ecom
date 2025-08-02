import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Define the type for CategoryStock data
interface CategoryStock {
  totalItems: number;
  totalStock: number;
  lowStockItems: number;
  outOfStockItems: number;
  category: string;
}

interface CategoryStockReportProps {
  data: CategoryStock[];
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
    color: '#10b981', // Emerald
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
    color: '#10b981', // Emerald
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
  categoryCell: {
    width: '25%',
    fontSize: 8,
    padding: 4,
  },
  totalItemsCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  totalStockCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  lowStockCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  outOfStockCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  healthCell: {
    width: '15%',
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
  summaryCardEmerald: {
    backgroundColor: '#d1fae5',
  },
  summaryCardRed: {
    backgroundColor: '#fee2e2',
  },
  summaryCardAmber: {
    backgroundColor: '#fef3c7',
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
  healthyBadge: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  warningBadge: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
  },
  criticalBadge: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
  },
  stockHealthContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  stockHealthTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#4b5563',
  },
  stockHealthCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
    padding: 10,
    marginBottom: 10,
  },
  stockHealthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  stockHealthCategory: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#4b5563',
  },
  stockHealthStatus: {
    fontSize: 8,
  },
  stockHealthStats: {
    flexDirection: 'row',
    marginTop: 10,
  },
  stockHealthStat: {
    flex: 1,
    alignItems: 'center',
  },
  stockHealthStatValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4b5563',
    marginBottom: 3,
  },
  stockHealthStatLabel: {
    fontSize: 7,
    color: '#6b7280',
    textAlign: 'center',
  },
  stockHealthBarContainer: {
    marginTop: 10,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  stockHealthBarSegment: {
    height: 8,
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
    width: '25%',
    fontSize: 8,
    color: '#6b7280',
  },
  chartBarContainer: {
    width: '65%',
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
    borderLeftColor: '#10b981',
    paddingLeft: 8,
  },
  insightText: {
    fontSize: 8,
    color: '#4b5563',
  },
  highlightText: {
    color: '#10b981',
    fontWeight: 'bold',
  },
});

// Calculate stock health percentage
const calculateStockHealth = (category: CategoryStock): number => {
  if (category.totalItems === 0) return 0;

  const healthyItems =
    category.totalItems - category.lowStockItems - category.outOfStockItems;
  return (healthyItems / category.totalItems) * 100;
};

// Get stock health badge based on health percentage
const getStockHealthBadge = (healthPercentage: number) => {
  if (healthPercentage >= 80) return styles.healthyBadge;
  if (healthPercentage >= 50) return styles.warningBadge;
  return styles.criticalBadge;
};

// Get stock health status text based on health percentage
const getStockHealthStatus = (healthPercentage: number): string => {
  if (healthPercentage >= 80) return 'Healthy';
  if (healthPercentage >= 50) return 'Warning';
  return 'Critical';
};

// Create PDF Document component
export const CategoryStockDocument = ({
  data,
  companyName = 'Your Company Name',
  companyAddress = '123 Business Street, City, Country',
  companyContact = '+1 (123) 456-7890 | support@yourcompany.com',
  reportPeriod = 'January 1 - December 31, 2024',
  generatedDate = '2025-03-08',
}: CategoryStockReportProps) => {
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

  // Calculate total metrics across all categories
  const totalItems = data.reduce(
    (sum, category) => sum + category.totalItems,
    0
  );
  const totalStock = data.reduce(
    (sum, category) => sum + category.totalStock,
    0
  );
  const totalLowStock = data.reduce(
    (sum, category) => sum + category.lowStockItems,
    0
  );
  const totalOutOfStock = data.reduce(
    (sum, category) => sum + category.outOfStockItems,
    0
  );

  // Calculate overall stock health
  const overallHealthyItems = totalItems - totalLowStock - totalOutOfStock;
  const overallHealthPercentage =
    totalItems > 0 ? (overallHealthyItems / totalItems) * 100 : 0;

  // Add health percentage to each category
  const categoriesWithHealth = data.map((category) => ({
    ...category,
    healthPercentage: calculateStockHealth(category),
  }));

  // Sort categories by health percentage (lowest to highest)
  const sortedCategories = [...categoriesWithHealth].sort(
    (a, b) => a.healthPercentage - b.healthPercentage
  );

  // Find most critical category (lowest health)
  const mostCriticalCategory = sortedCategories[0];

  // Find healthiest category (highest health)
  const healthiestCategory = sortedCategories[sortedCategories.length - 1];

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
          <Text style={styles.title}>Category-wise Stock Report</Text>
          <Text style={styles.subtitle}>
            Period: {reportPeriod} | Report Date: {formattedDate}
          </Text>
        </View>

        {/* Summary Cards */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.bold}>Inventory Overview</Text>
          </View>
          <View style={styles.summaryContent}>
            <View style={[styles.summaryCard, styles.summaryCardEmerald]}>
              <Text style={styles.summaryCardLabel}>Total Categories</Text>
              <Text style={styles.summaryCardValue}>{data.length}</Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardEmerald]}>
              <Text style={styles.summaryCardLabel}>Total Items</Text>
              <Text style={styles.summaryCardValue}>{totalItems}</Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardEmerald]}>
              <Text style={styles.summaryCardLabel}>Total Stock</Text>
              <Text style={styles.summaryCardValue}>{totalStock}</Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardAmber]}>
              <Text style={styles.summaryCardLabel}>Low Stock Items</Text>
              <Text style={styles.summaryCardValue}>{totalLowStock}</Text>
              <Text style={styles.smallText}>
                {totalItems > 0
                  ? ((totalLowStock / totalItems) * 100).toFixed(1)
                  : 0}
                % of items
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardRed]}>
              <Text style={styles.summaryCardLabel}>Out of Stock Items</Text>
              <Text style={styles.summaryCardValue}>{totalOutOfStock}</Text>
              <Text style={styles.smallText}>
                {totalItems > 0
                  ? ((totalOutOfStock / totalItems) * 100).toFixed(1)
                  : 0}
                % of items
              </Text>
            </View>
            <View
              style={[
                styles.summaryCard,
                overallHealthPercentage >= 80
                  ? styles.summaryCardEmerald
                  : overallHealthPercentage >= 50
                    ? styles.summaryCardAmber
                    : styles.summaryCardRed,
              ]}
            >
              <Text style={styles.summaryCardLabel}>Overall Stock Health</Text>
              <Text style={styles.summaryCardValue}>
                {overallHealthPercentage.toFixed(1)}%
              </Text>
              <Text style={styles.smallText}>
                {getStockHealthStatus(overallHealthPercentage)}
              </Text>
            </View>
          </View>
        </View>

        {/* Categories Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.categoryCell, styles.headerText]}>
              Category
            </Text>
            <Text style={[styles.totalItemsCell, styles.headerText]}>
              Items
            </Text>
            <Text style={[styles.totalStockCell, styles.headerText]}>
              Stock
            </Text>
            <Text style={[styles.lowStockCell, styles.headerText]}>
              Low Stock
            </Text>
            <Text style={[styles.outOfStockCell, styles.headerText]}>
              Out of Stock
            </Text>
            <Text style={[styles.healthCell, styles.headerText]}>Health</Text>
          </View>

          {sortedCategories.map((category, index) => (
            <View
              key={`${category.category}-${index}`}
              style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
            >
              <Text style={styles.categoryCell}>{category.category}</Text>
              <Text style={styles.totalItemsCell}>{category.totalItems}</Text>
              <Text style={styles.totalStockCell}>{category.totalStock}</Text>
              <Text style={styles.lowStockCell}>{category.lowStockItems}</Text>
              <Text style={styles.outOfStockCell}>
                {category.outOfStockItems}
              </Text>
              <View style={styles.healthCell}>
                <Text
                  style={[
                    styles.badge,
                    getStockHealthBadge(category.healthPercentage),
                  ]}
                >
                  {category.healthPercentage.toFixed(0)}%
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Stock Health Cards */}
        <View style={styles.stockHealthContainer}>
          <Text style={styles.stockHealthTitle}>Category Stock Health</Text>

          {sortedCategories.slice(0, 3).map((category, index) => (
            <View
              key={`health-${category.category}-${index}`}
              style={styles.stockHealthCard}
            >
              <View style={styles.stockHealthHeader}>
                <Text style={styles.stockHealthCategory}>
                  {category.category}
                </Text>
                <Text
                  style={[
                    styles.stockHealthStatus,
                    styles.badge,
                    getStockHealthBadge(category.healthPercentage),
                  ]}
                >
                  {getStockHealthStatus(category.healthPercentage)}
                </Text>
              </View>

              <View style={styles.stockHealthStats}>
                <View style={styles.stockHealthStat}>
                  <Text style={styles.stockHealthStatValue}>
                    {category.totalItems}
                  </Text>
                  <Text style={styles.stockHealthStatLabel}>Total Items</Text>
                </View>
                <View style={styles.stockHealthStat}>
                  <Text style={styles.stockHealthStatValue}>
                    {category.totalStock}
                  </Text>
                  <Text style={styles.stockHealthStatLabel}>Total Stock</Text>
                </View>
                <View style={styles.stockHealthStat}>
                  <Text style={styles.stockHealthStatValue}>
                    {category.lowStockItems}
                  </Text>
                  <Text style={styles.stockHealthStatLabel}>Low Stock</Text>
                </View>
                <View style={styles.stockHealthStat}>
                  <Text style={styles.stockHealthStatValue}>
                    {category.outOfStockItems}
                  </Text>
                  <Text style={styles.stockHealthStatLabel}>Out of Stock</Text>
                </View>
              </View>

              <View style={styles.stockHealthBarContainer}>
                {/* Healthy stock segment */}
                <View
                  style={[
                    styles.stockHealthBarSegment,
                    {
                      width: `${Math.max(0, category.healthPercentage)}%`,
                      backgroundColor: '#10b981',
                    },
                  ]}
                />
                {/* Low stock segment */}
                <View
                  style={[
                    styles.stockHealthBarSegment,
                    {
                      width: `${Math.max(0, (category.lowStockItems / category.totalItems) * 100)}%`,
                      backgroundColor: '#f59e0b',
                    },
                  ]}
                />
                {/* Out of stock segment */}
                <View
                  style={[
                    styles.stockHealthBarSegment,
                    {
                      width: `${Math.max(0, (category.outOfStockItems / category.totalItems) * 100)}%`,
                      backgroundColor: '#ef4444',
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        {/* Stock Distribution Chart */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Category Stock Distribution</Text>

          {sortedCategories.map((category, index) => (
            <View
              key={`chart-${category.category}-${index}`}
              style={styles.chartRow}
            >
              <Text style={styles.chartLabel}>{category.category}</Text>
              <View style={styles.chartBarContainer}>
                <View
                  style={[
                    styles.chartBar,
                    {
                      width: `${Math.min((category.totalStock / totalStock) * 100, 100)}%`,
                      backgroundColor:
                        category.healthPercentage >= 80
                          ? '#10b981'
                          : category.healthPercentage >= 50
                            ? '#f59e0b'
                            : '#ef4444',
                    },
                  ]}
                />
              </View>
              <Text style={styles.chartValue}>
                {totalStock > 0
                  ? ((category.totalStock / totalStock) * 100).toFixed(1)
                  : 0}
                %
              </Text>
            </View>
          ))}
        </View>

        {/* Insights Section */}
        <View style={styles.insightsContainer}>
          <Text style={styles.insightsTitle}>Inventory Insights</Text>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              <Text style={styles.highlightText}>
                {mostCriticalCategory?.category || 'N/A'}
              </Text>{' '}
              has the lowest stock health at{' '}
              <Text style={styles.highlightText}>
                {mostCriticalCategory?.healthPercentage.toFixed(1) || 0}%
              </Text>
              , with {mostCriticalCategory?.outOfStockItems || 0} out-of-stock
              items.
            </Text>
          </View>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              <Text style={styles.highlightText}>
                {healthiestCategory?.category || 'N/A'}
              </Text>{' '}
              has the highest stock health at{' '}
              <Text style={styles.highlightText}>
                {healthiestCategory?.healthPercentage.toFixed(1) || 0}%
              </Text>
              .
            </Text>
          </View>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              Overall,{' '}
              <Text style={styles.highlightText}>
                {totalLowStock + totalOutOfStock}
              </Text>{' '}
              items (
              {(((totalLowStock + totalOutOfStock) / totalItems) * 100).toFixed(
                1
              )}
              %) need attention, with{' '}
              <Text style={styles.highlightText}>{totalOutOfStock}</Text>{' '}
              completely out of stock.
            </Text>
          </View>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              The average stock health across all categories is
              <Text style={styles.highlightText}>
                {' '}
                {(
                  sortedCategories.reduce(
                    (sum, cat) => sum + cat.healthPercentage,
                    0
                  ) / sortedCategories.length
                ).toFixed(1)}
                %
              </Text>
              .
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            This is an official inventory report generated by {companyName}.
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
