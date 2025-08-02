import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Define the type for OrderStatusReport data
interface OrderStatusReport {
  status: string;
  totalOrders: number;
  percentage: number;
}

interface OrderStatusReportProps {
  data: OrderStatusReport[];
  companyName?: string;
  companyAddress?: string;
  companyContact?: string;
  reportPeriod?: string;
  generatedDate?: string;
  totalOrderCount?: number;
}

// Create styles with a vibrant color scheme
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
    color: '#6366f1', // Indigo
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
    color: '#6366f1', // Indigo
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
  statusCell: {
    width: '30%',
    fontSize: 8,
    padding: 4,
  },
  ordersCell: {
    width: '20%',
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
  barCell: {
    width: '30%',
    fontSize: 8,
    padding: 4,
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
  statusBadge: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 10,
    fontSize: 7,
    textAlign: 'center',
    maxWidth: 80,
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
  },
  donutChartContainer: {
    marginTop: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  donutChartTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#4b5563',
    textAlign: 'center',
  },
  donutChartLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 15,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
    marginBottom: 5,
  },
  legendColor: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 5,
  },
  legendText: {
    fontSize: 7,
    color: '#4b5563',
  },
  donutChartPlaceholder: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 30,
    borderColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  donutChartInner: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  donutChartText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4b5563',
    textAlign: 'center',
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
    borderLeftColor: '#6366f1',
    paddingLeft: 8,
  },
  insightText: {
    fontSize: 8,
    color: '#4b5563',
  },
  // Status-specific colors
  completed: { backgroundColor: '#10b981', color: '#064e3b' }, // Green
  processing: { backgroundColor: '#6366f1', color: '#3730a3' }, // Indigo
  pending: { backgroundColor: '#f59e0b', color: '#92400e' }, // Amber
  cancelled: { backgroundColor: '#ef4444', color: '#991b1b' }, // Red
  delivered: { backgroundColor: '#3b82f6', color: '#1e40af' }, // Blue
  shipped: { backgroundColor: '#8b5cf6', color: '#5b21b6' }, // Purple
  returned: { backgroundColor: '#ec4899', color: '#9d174d' }, // Pink
  default: { backgroundColor: '#9ca3af', color: '#374151' }, // Gray
});

// Get status color based on status name
const getStatusColor = (status: string) => {
  const statusLower = status.toLowerCase();
  if (statusLower.includes('complete') || statusLower.includes('completed'))
    return styles.completed;
  if (statusLower.includes('process') || statusLower.includes('processing'))
    return styles.processing;
  if (statusLower.includes('pending')) return styles.pending;
  if (statusLower.includes('cancel') || statusLower.includes('cancelled'))
    return styles.cancelled;
  if (statusLower.includes('deliver') || statusLower.includes('delivered'))
    return styles.delivered;
  if (statusLower.includes('ship') || statusLower.includes('shipped'))
    return styles.shipped;
  if (statusLower.includes('return') || statusLower.includes('returned'))
    return styles.returned;
  return styles.default;
};

// Get bar color based on status
const getBarColor = (status: string): string => {
  const statusLower = status.toLowerCase();
  if (statusLower.includes('complete') || statusLower.includes('completed'))
    return '#10b981';
  if (statusLower.includes('process') || statusLower.includes('processing'))
    return '#6366f1';
  if (statusLower.includes('pending')) return '#f59e0b';
  if (statusLower.includes('cancel') || statusLower.includes('cancelled'))
    return '#ef4444';
  if (statusLower.includes('deliver') || statusLower.includes('delivered'))
    return '#3b82f6';
  if (statusLower.includes('ship') || statusLower.includes('shipped'))
    return '#8b5cf6';
  if (statusLower.includes('return') || statusLower.includes('returned'))
    return '#ec4899';
  return '#9ca3af';
};

// Create PDF Document component
export const OrderStatusDocument = ({
  data,
  companyName = 'Your Company Name',
  companyAddress = '123 Business Street, City, Country',
  companyContact = '+1 (123) 456-7890 | support@yourcompany.com',
  reportPeriod = 'January 1 - December 31, 2024',
  generatedDate = '2025-03-08',
  totalOrderCount,
}: OrderStatusReportProps) => {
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

  // Calculate total orders if not provided
  const calculatedTotalOrders =
    totalOrderCount || data.reduce((sum, item) => sum + item.totalOrders, 0);

  // Sort data by total orders (highest to lowest)
  const sortedData = [...data].sort((a, b) => b.totalOrders - a.totalOrders);

  // Find dominant status (highest percentage)
  const dominantStatus = sortedData[0];

  // Calculate completion rate (if "Completed" status exists)
  const completedStatus = data.find(
    (item) =>
      item.status.toLowerCase().includes('complete') ||
      item.status.toLowerCase().includes('completed')
  );
  const completionRate = completedStatus ? completedStatus.percentage : 0;

  // Calculate cancellation rate (if "Cancelled" status exists)
  const cancelledStatus = data.find(
    (item) =>
      item.status.toLowerCase().includes('cancel') ||
      item.status.toLowerCase().includes('cancelled')
  );
  const cancellationRate = cancelledStatus ? cancelledStatus.percentage : 0;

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
          <Text style={styles.title}>Order Status Report</Text>
          <Text style={styles.subtitle}>
            Period: {reportPeriod} | Report Date: {formattedDate}
          </Text>
        </View>

        {/* Summary Cards */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.bold}>Order Status Overview</Text>
          </View>
          <View style={styles.summaryContent}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardLabel}>Total Orders</Text>
              <Text style={styles.summaryCardValue}>
                {calculatedTotalOrders}
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardLabel}>Dominant Status</Text>
              <Text style={styles.summaryCardValue}>
                {dominantStatus?.status || 'N/A'}
              </Text>
              <Text style={styles.smallText}>
                {dominantStatus?.percentage.toFixed(1) || 0}% of orders
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardLabel}>Completion Rate</Text>
              <Text style={styles.summaryCardValue}>
                {completionRate.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardLabel}>Cancellation Rate</Text>
              <Text style={styles.summaryCardValue}>
                {cancellationRate.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardLabel}>Status Types</Text>
              <Text style={styles.summaryCardValue}>{data.length}</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardLabel}>Report Period</Text>
              <Text style={styles.summaryCardValue}>{reportPeriod}</Text>
            </View>
          </View>
        </View>

        {/* Status Table with Bar Charts */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.statusCell, styles.headerText]}>Status</Text>
            <Text style={[styles.ordersCell, styles.headerText]}>Orders</Text>
            <Text style={[styles.percentageCell, styles.headerText]}>
              Percentage
            </Text>
            <Text style={[styles.barCell, styles.headerText]}>
              Distribution
            </Text>
          </View>

          {sortedData.map((item, index) => (
            <View
              key={`${item.status}-${index}`}
              style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
            >
              <View style={styles.statusCell}>
                <Text style={[styles.statusBadge, getStatusColor(item.status)]}>
                  {item.status}
                </Text>
              </View>
              <Text style={styles.ordersCell}>{item.totalOrders}</Text>
              <Text style={styles.percentageCell}>
                {item.percentage.toFixed(1)}%
              </Text>
              <View style={styles.barCell}>
                <View style={styles.barContainer}>
                  <View
                    style={[
                      styles.bar,
                      {
                        width: `${Math.min(item.percentage, 100)}%`,
                        backgroundColor: getBarColor(item.status),
                      },
                    ]}
                  />
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Donut Chart Placeholder */}
        <View style={styles.donutChartContainer}>
          <Text style={styles.donutChartTitle}>Order Status Distribution</Text>

          {/* This is a placeholder for a donut chart - actual charts aren't supported in react-pdf */}
          <View style={styles.donutChartPlaceholder}>
            <View style={styles.donutChartInner}>
              <Text style={styles.donutChartText}>
                {dominantStatus?.percentage.toFixed(0) || 0}%
              </Text>
              <Text style={[styles.legendText, { textAlign: 'center' }]}>
                {dominantStatus?.status || 'N/A'}
              </Text>
            </View>
          </View>

          {/* Legend */}
          <View style={styles.donutChartLegend}>
            {sortedData.map((item, index) => (
              <View
                key={`legend-${item.status}-${index}`}
                style={styles.legendItem}
              >
                <View
                  style={[
                    styles.legendColor,
                    { backgroundColor: getBarColor(item.status) },
                  ]}
                />
                <Text style={styles.legendText}>
                  {item.status}: {item.percentage.toFixed(1)}%
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Insights Section */}
        <View style={styles.insightsContainer}>
          <Text style={styles.insightsTitle}>Order Status Insights</Text>

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              {dominantStatus?.status || 'N/A'} is the most common order status
              at {dominantStatus?.percentage.toFixed(1) || 0}% of total orders,
              with {dominantStatus?.totalOrders || 0} orders in this status.
            </Text>
          </View>

          {completionRate > 0 && (
            <View style={styles.insightRow}>
              <Text style={styles.insightText}>
                The order completion rate is {completionRate.toFixed(1)}%, with{' '}
                {completedStatus?.totalOrders || 0} completed orders.
              </Text>
            </View>
          )}

          {cancellationRate > 0 && (
            <View style={styles.insightRow}>
              <Text style={styles.insightText}>
                The order cancellation rate is {cancellationRate.toFixed(1)}%,
                with {cancelledStatus?.totalOrders || 0} cancelled orders.
              </Text>
            </View>
          )}

          <View style={styles.insightRow}>
            <Text style={styles.insightText}>
              There are {data.length} different order status types tracked in
              this reporting period.
            </Text>
          </View>

          {completionRate > 0 && cancellationRate > 0 && (
            <View style={styles.insightRow}>
              <Text style={styles.insightText}>
                The ratio of completed to cancelled orders is{' '}
                {(completionRate / Math.max(cancellationRate, 0.1)).toFixed(1)}
                :1.
              </Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            This is an official order status report generated by {companyName}.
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
