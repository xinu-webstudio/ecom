import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from '@react-pdf/renderer';

// Define the types based on the provided interfaces
interface Customer {
  _id: string;
  name: string;
  email: string;
  phone: string;
}

interface OrderTimeline {
  orderCreated: string | Date;
  orderConfirmation?: string | Date;
  pickup?: string | Date;
  deliveryAssignment?: string | Date;
  outForDelivery?: string | Date;
  orderHandOver?: string | Date;
  deliveryCompletion?: string | Date;
}

interface DeliveryPerson {
  name: string;
  image?: string;
}

interface Order {
  _id: string;
  customer: Customer;
  totalAmount: number;
  orderTimeline: OrderTimeline;
  deliveryPerson?: DeliveryPerson;
}

interface DeliverySummaryReportProps {
  orders: Order[];
  companyName?: string;
  companyAddress?: string;
  companyContact?: string;
  reportPeriod?: string;
  generatedDate?: string;
}

// Create styles with a different color scheme and layout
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
    borderBottomColor: '#e2e8f0',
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
    color: '#2563eb',
  },
  companyInfo: {
    fontSize: 8,
    color: '#64748b',
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    color: '#1e40af',
  },
  subtitle: {
    fontSize: 10,
    textAlign: 'center',
    color: '#64748b',
    marginBottom: 20,
  },
  table: {
    display: 'flex',
    width: 'auto',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 20,
    borderRadius: 4,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    backgroundColor: '#f1f5f9',
    padding: 8,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    padding: 8,
  },
  tableRowAlt: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    padding: 8,
    backgroundColor: '#f8fafc',
  },
  orderIdCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
  },
  customerCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
  },
  dateCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
  },
  amountCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'right',
  },
  deliveryDateCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
  },
  timeCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
  },
  personnelCell: {
    width: '10%',
    fontSize: 8,
    padding: 4,
  },
  headerText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#334155',
  },
  bold: {
    fontWeight: 'bold',
  },
  summarySection: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 4,
  },
  summaryHeader: {
    padding: 10,
    backgroundColor: '#f1f5f9',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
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
    borderColor: '#e2e8f0',
    borderRadius: 4,
  },
  summaryCardBlue: {
    backgroundColor: '#eff6ff',
  },
  summaryCardIndigo: {
    backgroundColor: '#eef2ff',
  },
  summaryCardCyan: {
    backgroundColor: '#ecfeff',
  },
  summaryCardTeal: {
    backgroundColor: '#f0fdfa',
  },
  summaryCardLabel: {
    fontSize: 8,
    color: '#64748b',
  },
  summaryCardValue: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
    color: '#334155',
  },
  footer: {
    marginTop: 30,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    fontSize: 8,
    color: '#94a3b8',
    textAlign: 'center',
  },
  pageNumber: {
    position: 'absolute',
    fontSize: 8,
    bottom: 20,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#94a3b8',
  },
  smallText: {
    fontSize: 7,
    color: '#64748b',
  },
  text: {
    fontSize: 8,
    color: '#334155',
  },
  deliveryStatsContainer: {
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 4,
    padding: 10,
  },
  deliveryStatsTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#334155',
  },
  deliveryStatsRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  deliveryStatsCard: {
    flex: 1,
    padding: 10,
    margin: 5,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 4,
    backgroundColor: '#f8fafc',
  },
  deliveryStatsLabel: {
    fontSize: 8,
    color: '#64748b',
    marginBottom: 5,
  },
  deliveryStatsValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
  },
  timelineContainer: {
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 4,
    padding: 10,
  },
  timelineTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#334155',
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: 5,
    alignItems: 'center',
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2563eb',
    marginRight: 5,
  },
  timelineLabel: {
    width: '30%',
    fontSize: 8,
    color: '#64748b',
  },
  timelineValue: {
    width: '70%',
    fontSize: 8,
    color: '#334155',
  },
  statusBadge: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 10,
    fontSize: 7,
    textAlign: 'center',
    maxWidth: 80,
  },
  onTimeStatus: {
    backgroundColor: '#dcfce7',
    color: '#166534',
  },
  lateStatus: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
  },
});

// Format currency helper
const formatCurrency = (amount: number): string => {
  return `Rs. ${amount.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  })}`;
};

// Format date helper
const formatDate = (dateString: string | Date | undefined): string => {
  if (!dateString) return 'N/A';

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (e) {
    return 'Invalid Date';
  }
};

// Calculate time difference helper
const calculateTimeDifference = (
  orderDate: string | Date | undefined,
  deliveryDate: string | Date | undefined
): string => {
  if (!orderDate || !deliveryDate) return 'N/A';

  try {
    const orderTime = new Date(orderDate);
    const deliveryTime = new Date(deliveryDate);

    if (isNaN(orderTime.getTime()) || isNaN(deliveryTime.getTime()))
      return 'N/A';

    // Calculate difference in minutes
    let diffInMinutes = Math.round(
      Math.abs(deliveryTime.getTime() - orderTime.getTime()) / (1000 * 60)
    );

    const days = Math.floor(diffInMinutes / (60 * 24));
    diffInMinutes %= 60 * 24;
    const hours = Math.floor(diffInMinutes / 60);
    const minutes = diffInMinutes % 60;

    let formattedTime = '';
    if (days > 0) formattedTime += `${days} day${days > 1 ? 's' : ''} `;
    if (hours > 0) formattedTime += `${hours} hour${hours > 1 ? 's' : ''} `;
    if (minutes > 0 || formattedTime === '')
      formattedTime += `${minutes} min${minutes > 1 ? 's' : ''}`;

    return formattedTime.trim();
  } catch (e) {
    return 'N/A';
  }
};

// Create PDF Document component
export const DeliverySummaryDocument = ({
  orders,
  companyName = 'Your Company Name',
  companyAddress = '123 Business Street, City, Country',
  companyContact = '+1 (123) 456-7890 | support@yourcompany.com',
  reportPeriod = 'January 1 - December 31, 2024',
  generatedDate = '2025-03-08',
}: DeliverySummaryReportProps) => {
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
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce(
    (sum, order) => sum + order.totalAmount,
    0
  );
  const completedDeliveries = orders.filter(
    (order) => order.orderTimeline.deliveryCompletion
  ).length;
  const pendingDeliveries = totalOrders - completedDeliveries;

  // Calculate average delivery time
  const deliveryTimes = orders
    .filter(
      (order) =>
        order.orderTimeline.orderConfirmation &&
        order.orderTimeline.deliveryCompletion
    )
    .map((order) => {
      const orderTime = new Date(order.orderTimeline.orderConfirmation!);
      const deliveryTime = new Date(order.orderTimeline.deliveryCompletion!);
      return (
        Math.abs(deliveryTime.getTime() - orderTime.getTime()) /
        (1000 * 60 * 60)
      ); // hours
    });

  const averageDeliveryTime =
    deliveryTimes.length > 0
      ? deliveryTimes.reduce((sum, time) => sum + time, 0) /
        deliveryTimes.length
      : 0;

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
          <Text style={styles.title}>Delivery Summary Report</Text>
          <Text style={styles.subtitle}>
            Period: {reportPeriod} | Report Date: {formattedDate}
          </Text>
        </View>

        {/* Delivery Stats Cards */}
        <View style={styles.deliveryStatsContainer}>
          <Text style={styles.deliveryStatsTitle}>
            Delivery Performance Overview
          </Text>
          <View style={styles.deliveryStatsRow}>
            <View style={styles.deliveryStatsCard}>
              <Text style={styles.deliveryStatsLabel}>Total Orders</Text>
              <Text style={styles.deliveryStatsValue}>{totalOrders}</Text>
            </View>
            <View style={styles.deliveryStatsCard}>
              <Text style={styles.deliveryStatsLabel}>
                Completed Deliveries
              </Text>
              <Text style={styles.deliveryStatsValue}>
                {completedDeliveries}
              </Text>
            </View>
            <View style={styles.deliveryStatsCard}>
              <Text style={styles.deliveryStatsLabel}>Pending Deliveries</Text>
              <Text style={styles.deliveryStatsValue}>{pendingDeliveries}</Text>
            </View>
          </View>
          <View style={styles.deliveryStatsRow}>
            <View style={styles.deliveryStatsCard}>
              <Text style={styles.deliveryStatsLabel}>Total Revenue</Text>
              <Text style={styles.deliveryStatsValue}>
                {formatCurrency(totalRevenue)}
              </Text>
            </View>
            <View style={styles.deliveryStatsCard}>
              <Text style={styles.deliveryStatsLabel}>Avg. Delivery Time</Text>
              <Text style={styles.deliveryStatsValue}>
                {averageDeliveryTime.toFixed(1)} hours
              </Text>
            </View>
            <View style={styles.deliveryStatsCard}>
              <Text style={styles.deliveryStatsLabel}>Completion Rate</Text>
              <Text style={styles.deliveryStatsValue}>
                {totalOrders > 0
                  ? ((completedDeliveries / totalOrders) * 100).toFixed(1)
                  : 0}
                %
              </Text>
            </View>
          </View>
        </View>

        {/* Orders Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.orderIdCell, styles.headerText]}>
              Order ID
            </Text>
            <Text style={[styles.customerCell, styles.headerText]}>
              Customer
            </Text>
            <Text style={[styles.dateCell, styles.headerText]}>Order Date</Text>
            <Text style={[styles.amountCell, styles.headerText]}>Amount</Text>
            <Text style={[styles.deliveryDateCell, styles.headerText]}>
              Delivery Date
            </Text>
            <Text style={[styles.timeCell, styles.headerText]}>Time Taken</Text>
            <Text style={[styles.personnelCell, styles.headerText]}>
              Personnel
            </Text>
          </View>

          {orders.map((order, index) => (
            <View
              key={order._id}
              style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
            >
              <Text style={styles.orderIdCell}>O-{order._id.slice(0, 5)}</Text>
              <Text style={styles.customerCell}>
                {order.customer?.name || 'N/A'}
              </Text>
              <Text style={styles.dateCell}>
                {formatDate(order.orderTimeline.orderCreated)}
              </Text>
              <Text style={styles.amountCell}>
                {formatCurrency(order.totalAmount)}
              </Text>
              <Text style={styles.deliveryDateCell}>
                {formatDate(order.orderTimeline.deliveryCompletion)}
              </Text>
              <Text style={styles.timeCell}>
                {calculateTimeDifference(
                  order.orderTimeline.orderConfirmation,
                  order.orderTimeline.deliveryCompletion
                )}
              </Text>
              <Text style={styles.personnelCell}>
                {order.deliveryPerson?.name || 'N/A'}
              </Text>
            </View>
          ))}
        </View>

        {/* Delivery Personnel Summary */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.bold}>Delivery Personnel Performance</Text>
          </View>
          <View style={styles.summaryContent}>
            {/* Group orders by delivery personnel and show their stats */}
            {Array.from(
              new Set(
                orders
                  .filter((order) => order.deliveryPerson?.name)
                  .map((order) => order.deliveryPerson?.name)
              )
            ).map((personnelName, index) => {
              const personnelOrders = orders.filter(
                (order) => order.deliveryPerson?.name === personnelName
              );
              const completedByPersonnel = personnelOrders.filter(
                (order) => order.orderTimeline.deliveryCompletion
              ).length;
              const totalByPersonnel = personnelOrders.length;

              return (
                <View
                  key={`${personnelName}-${index}`}
                  style={[
                    styles.summaryCard,
                    index % 4 === 0
                      ? styles.summaryCardBlue
                      : index % 4 === 1
                        ? styles.summaryCardIndigo
                        : index % 4 === 2
                          ? styles.summaryCardCyan
                          : styles.summaryCardTeal,
                  ]}
                >
                  <Text style={styles.summaryCardLabel}>
                    Delivery Personnel
                  </Text>
                  <Text style={styles.summaryCardValue}>{personnelName}</Text>
                  <Text style={styles.smallText}>
                    Completed: {completedByPersonnel} / {totalByPersonnel}
                  </Text>
                  <Text style={styles.smallText}>
                    Completion Rate:{' '}
                    {totalByPersonnel > 0
                      ? (
                          (completedByPersonnel / totalByPersonnel) *
                          100
                        ).toFixed(1)
                      : 0}
                    %
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            This is an official delivery report generated by {companyName}.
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
