import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Define the type for an order
interface Order {
  orderId: string;
  OrderStatus: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  billingAddress: string;
  shippingAddress: string;
  paymentStatus: string;
  totalAmount: string;
  paymentMethod: string;
  deliveryPerson: string;
  totalProductsOrdered: number;
  orderDate: string;
}

interface OrderPdfProps {
  orders: Order[];
  companyName?: string;
  companyLogo?: string;
  companyAddress?: string;
  companyContact?: string;
  generatedDate?: string; // Add this to accept a pre-formatted date string
  totalAmount: string | number;
}

// Create styles - simplified approach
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
  tableCell: {
    flex: 1,
    fontSize: 8,
    padding: 4,
  },
  tableCellSmall: {
    width: '15%',
    fontSize: 8,
    padding: 4,
  },
  tableCellLarge: {
    width: '25%',
    fontSize: 8,
    padding: 4,
  },
  tableCellRight: {
    width: '15%',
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
  badge: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 10,
    fontSize: 7,
    textAlign: 'center',
    maxWidth: 80,
  },
  badgeCompleted: {
    backgroundColor: '#dcfce7',
    color: '#166534',
  },
  badgeProcessing: {
    backgroundColor: '#dbeafe',
    color: '#1e40af',
  },
  badgePending: {
    backgroundColor: '#fef9c3',
    color: '#854d0e',
  },
  badgePaid: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  badgeUnpaid: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
  },
  orderCard: {
    borderWidth: 1,
    borderColor: '#f0f0f0',
    marginBottom: 15,
  },
  orderCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  orderCardContent: {
    padding: 10,
  },
  orderCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#f9f9f9',
  },
  orderCardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  orderCardGridItem: {
    width: '50%',
    padding: 5,
  },
  orderCardLabel: {
    fontSize: 8,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  orderCardValue: {
    fontSize: 8,
    color: '#666',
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
});

// Helper function to get badge style based on status
const getBadgeStyle = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'completed':
      return styles.badgeCompleted;
    case 'processing':
      return styles.badgeProcessing;
    case 'pending':
      return styles.badgePending;
    case 'paid':
      return styles.badgePaid;
    case 'unpaid':
      return styles.badgeUnpaid;
    default:
      return {};
  }
};

// Create PDF Document component - exported directly as in the example
export const OrderPdfDocument = ({
  orders,
  companyName = 'Your Company Name',
  companyAddress = '123 Business Street, City, Country',
  companyContact = '+1 (123) 456-7890 | support@yourcompany.com',
  generatedDate = '2025-03-08', // Default to a simple string date
  totalAmount,
}: OrderPdfProps) => {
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

  // Calculate totals for summary
  const totalRevenue = orders.reduce((sum, order) => {
    const amount = parseFloat(order.totalAmount);
    return sum + (isNaN(amount) ? 0 : amount);
  }, 0);

  const totalProducts = orders.reduce(
    (sum, order) => sum + order.totalProductsOrdered,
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
      {/* First Page */}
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
          <Text style={styles.title}>Completed Orders Report</Text>
          <Text style={styles.subtitle}>
            Total Orders: {orders.length} | Report Date: {formattedDate}
          </Text>
        </View>

        {/* Orders Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableCellSmall, styles.headerText]}>
              Order ID
            </Text>
            <Text style={[styles.tableCellLarge, styles.headerText]}>
              Customer
            </Text>
            <Text style={[styles.tableCell, styles.headerText]}>Date</Text>
            <Text style={[styles.tableCell, styles.headerText]}>Status</Text>
            <Text style={[styles.tableCell, styles.headerText]}>Payment</Text>
            <Text style={[styles.tableCellRight, styles.headerText]}>
              Amount
            </Text>
          </View>

          {orders.map((order, index) => (
            <View
              key={order.orderId}
              style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
            >
              <Text style={[styles.tableCellSmall, styles.bold]}>
                {order.orderId}
              </Text>
              <View style={styles.tableCellLarge}>
                <Text style={styles.bold}>{order.customerName}</Text>
                <Text style={styles.smallText}>{order.customerEmail}</Text>
                <Text style={styles.smallText}>{order.customerPhone}</Text>
              </View>
              <Text style={styles.tableCell}>{order.orderDate}</Text>
              <View style={styles.tableCell}>
                <Text style={[styles.badge, getBadgeStyle(order.OrderStatus)]}>
                  {order.OrderStatus}
                </Text>
              </View>
              <View style={styles.tableCell}>
                <Text style={styles.text}>{order.paymentMethod}</Text>
                <Text
                  style={[styles.badge, getBadgeStyle(order.paymentStatus)]}
                >
                  {order.paymentStatus}
                </Text>
              </View>
              <Text style={[styles.tableCellRight, styles.bold]}>
                {order.totalAmount}
              </Text>
            </View>
          ))}
        </View>

        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
          fixed
        />
      </Page>

      {/* Second Page */}
      <Page size="A4" style={styles.page}>
        {orders.map((order) => (
          <View key={order.orderId} style={styles.orderCard}>
            <View style={styles.orderCardHeader}>
              <Text style={styles.bold}>Order {order.orderId}</Text>
              <Text style={[styles.badge, getBadgeStyle(order.OrderStatus)]}>
                {order.OrderStatus}
              </Text>
            </View>
            <View style={styles.orderCardContent}>
              <View style={styles.orderCardGrid}>
                <View style={styles.orderCardGridItem}>
                  <Text style={styles.orderCardLabel}>Customer</Text>
                  <Text style={styles.orderCardValue}>
                    {order.customerName}
                  </Text>
                  <Text style={styles.orderCardValue}>
                    {order.customerEmail}
                  </Text>
                  <Text style={styles.orderCardValue}>
                    {order.customerPhone}
                  </Text>
                </View>
                <View style={styles.orderCardGridItem}>
                  <Text style={styles.orderCardLabel}>Order Info</Text>
                  <Text style={styles.orderCardValue}>
                    Date: {order.orderDate}
                  </Text>
                  <Text style={styles.orderCardValue}>
                    Products: {order.totalProductsOrdered}
                  </Text>
                  <Text style={styles.orderCardValue}>
                    Delivery: {order.deliveryPerson}
                  </Text>
                </View>
                <View style={styles.orderCardGridItem}>
                  <Text style={styles.orderCardLabel}>Billing Address</Text>
                  <Text style={styles.orderCardValue}>
                    {order.billingAddress}
                  </Text>
                </View>
                <View style={styles.orderCardGridItem}>
                  <Text style={styles.orderCardLabel}>Shipping Address</Text>
                  <Text style={styles.orderCardValue}>
                    {order.shippingAddress}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.orderCardFooter}>
              <Text style={styles.smallText}>
                Payment: {order.paymentMethod}
              </Text>
              <Text style={styles.bold}>{order.totalAmount}</Text>
            </View>
          </View>
        ))}

        {/* Summary Section */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.bold}>Order Summary</Text>
          </View>
          <View style={styles.summaryContent}>
            <View style={[styles.summaryCard, styles.summaryCardBlue]}>
              <Text style={styles.summaryCardLabel}>Total Orders</Text>
              <Text style={styles.summaryCardValue}>{orders.length}</Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardGreen]}>
              <Text style={styles.summaryCardLabel}>Total Revenue</Text>
              <Text style={styles.summaryCardValue}>
                Rs. {totalAmount.toLocaleString()}
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardPurple]}>
              <Text style={styles.summaryCardLabel}>Total Products</Text>
              <Text style={styles.summaryCardValue}>{totalProducts}</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>This is an official document generated by {companyName}.</Text>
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
