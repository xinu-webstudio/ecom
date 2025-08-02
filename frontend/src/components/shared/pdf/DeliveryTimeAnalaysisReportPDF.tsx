import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from '@react-pdf/renderer';

// Define the type for DeliveryReport data
interface DeliveryReport {
  totalDeliveries: number;
  lateDeliveries: number;
  deliveryPerson: string;
  image: string;
  onTimePercentage: number;
  averageTimeTakenHours: number;
}

interface DeliveryTimeAnalysisProps {
  data: DeliveryReport[];
  companyName?: string;
  companyAddress?: string;
  companyContact?: string;
  reportPeriod?: string;
  generatedDate?: string;
}

// Create styles with a unique color scheme and layout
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
    borderBottomColor: '#d1d5db',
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
    color: '#4f46e5',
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
    borderBottomColor: '#d1d5db',
    color: '#4338ca',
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
    borderColor: '#d1d5db',
    marginBottom: 20,
    borderRadius: 4,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
    backgroundColor: '#f3f4f6',
    padding: 8,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
    padding: 8,
  },
  tableRowAlt: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
    padding: 8,
    backgroundColor: '#f9fafb',
  },
  personnelCell: {
    width: '25%',
    fontSize: 8,
    padding: 4,
  },
  deliveriesCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  lateCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  onTimeCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  timeCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  performanceCell: {
    width: '15%',
    fontSize: 8,
    padding: 4,
    textAlign: 'center',
  },
  headerText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#374151',
  },
  bold: {
    fontWeight: 'bold',
  },
  summarySection: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 4,
  },
  summaryHeader: {
    padding: 10,
    backgroundColor: '#f3f4f6',
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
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
    borderColor: '#d1d5db',
    borderRadius: 4,
  },
  summaryCardIndigo: {
    backgroundColor: '#eef2ff',
  },
  summaryCardViolet: {
    backgroundColor: '#f5f3ff',
  },
  summaryCardFuchsia: {
    backgroundColor: '#fdf4ff',
  },
  summaryCardLabel: {
    fontSize: 8,
    color: '#6b7280',
  },
  summaryCardValue: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
    color: '#374151',
  },
  footer: {
    marginTop: 30,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#d1d5db',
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
    color: '#374151',
  },
  performanceGaugeContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  performanceGaugeTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#374151',
  },
  performanceGaugeRow: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'center',
  },
  performanceGaugeLabel: {
    width: '25%',
    fontSize: 8,
    color: '#6b7280',
  },
  performanceGaugeBarContainer: {
    width: '60%',
    height: 12,
    backgroundColor: '#e5e7eb',
    borderRadius: 6,
    marginRight: 10,
  },
  performanceGaugeBar: {
    height: 12,
    borderRadius: 6,
  },
  performanceGaugeValue: {
    width: '15%',
    fontSize: 8,
    textAlign: 'right',
    color: '#374151',
  },
  performanceCard: {
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 4,
    padding: 10,
  },
  performanceCardTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#374151',
    textAlign: 'center',
  },
  performanceCardRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  performanceCardColumn: {
    flex: 1,
    alignItems: 'center',
  },
  performanceCardValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 5,
  },
  performanceCardLabel: {
    fontSize: 8,
    color: '#6b7280',
    textAlign: 'center',
  },
  performanceCardDivider: {
    width: 1,
    backgroundColor: '#d1d5db',
    marginHorizontal: 10,
  },
  statusBadge: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 10,
    fontSize: 7,
    textAlign: 'center',
    maxWidth: 80,
  },
  excellentStatus: {
    backgroundColor: '#dcfce7',
    color: '#166534',
  },
  goodStatus: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  averageStatus: {
    backgroundColor: '#fef9c3',
    color: '#854d0e',
  },
  poorStatus: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
  },
  personnelProfileContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  personnelProfileTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#374151',
  },
  personnelProfileCard: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 4,
    padding: 10,
    marginBottom: 10,
    flexDirection: 'row',
  },
  personnelProfileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
  personnelProfileInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  personnelProfileName: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 5,
  },
  personnelProfileStats: {
    flexDirection: 'row',
    marginTop: 5,
  },
  personnelProfileStat: {
    marginRight: 15,
  },
  personnelProfileStatLabel: {
    fontSize: 7,
    color: '#6b7280',
  },
  personnelProfileStatValue: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#374151',
  },
});

// Get performance rating based on on-time percentage
const getPerformanceRating = (onTimePercentage: number): string => {
  if (onTimePercentage >= 95) return 'Excellent';
  if (onTimePercentage >= 85) return 'Good';
  if (onTimePercentage >= 75) return 'Average';
  return 'Needs Improvement';
};

// Get performance badge style based on rating
const getPerformanceBadgeStyle = (onTimePercentage: number) => {
  if (onTimePercentage >= 95) return styles.excellentStatus;
  if (onTimePercentage >= 85) return styles.goodStatus;
  if (onTimePercentage >= 75) return styles.averageStatus;
  return styles.poorStatus;
};

// Get performance bar color based on rating
const getPerformanceBarColor = (onTimePercentage: number): string => {
  if (onTimePercentage >= 95) return '#10b981';
  if (onTimePercentage >= 85) return '#6366f1';
  if (onTimePercentage >= 75) return '#f59e0b';
  return '#ef4444';
};

// Create PDF Document component
export const DeliveryTimeAnalysisDocument = ({
  data,
  companyName = 'Your Company Name',
  companyAddress = '123 Business Street, City, Country',
  companyContact = '+1 (123) 456-7890 | support@yourcompany.com',
  reportPeriod = 'January 1 - December 31, 2024',
  generatedDate = '2025-03-08',
}: DeliveryTimeAnalysisProps) => {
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
  const totalDeliveries = data.reduce(
    (sum, item) => sum + item.totalDeliveries,
    0
  );
  const totalLateDeliveries = data.reduce(
    (sum, item) => sum + item.lateDeliveries,
    0
  );
  const overallOnTimePercentage =
    totalDeliveries > 0
      ? ((totalDeliveries - totalLateDeliveries) / totalDeliveries) * 100
      : 0;
  const averageTimeTaken =
    data.length > 0
      ? data.reduce((sum, item) => sum + item.averageTimeTakenHours, 0) /
        data.length
      : 0;

  // Sort data by on-time percentage (highest to lowest)
  const sortedData = [...data].sort(
    (a, b) => b.onTimePercentage - a.onTimePercentage
  );

  // Find top performer
  const topPerformer = sortedData[0];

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
          <Text style={styles.title}>Delivery Time Analysis Report</Text>
          <Text style={styles.subtitle}>
            Period: {reportPeriod} | Report Date: {formattedDate}
          </Text>
        </View>

        {/* Overall Performance Card */}
        <View style={styles.performanceCard}>
          <Text style={styles.performanceCardTitle}>
            Overall Delivery Performance
          </Text>
          <View style={styles.performanceCardRow}>
            <View style={styles.performanceCardColumn}>
              <Text style={styles.performanceCardValue}>{totalDeliveries}</Text>
              <Text style={styles.performanceCardLabel}>Total Deliveries</Text>
            </View>
            <View style={styles.performanceCardDivider} />
            <View style={styles.performanceCardColumn}>
              <Text style={styles.performanceCardValue}>
                {overallOnTimePercentage.toFixed(1)}%
              </Text>
              <Text style={styles.performanceCardLabel}>
                On-Time Percentage
              </Text>
            </View>
            <View style={styles.performanceCardDivider} />
            <View style={styles.performanceCardColumn}>
              <Text style={styles.performanceCardValue}>
                {averageTimeTaken.toFixed(1)} hrs
              </Text>
              <Text style={styles.performanceCardLabel}>
                Avg. Delivery Time
              </Text>
            </View>
          </View>
          <View style={styles.performanceCardRow}>
            <View style={styles.performanceCardColumn}>
              <Text style={styles.performanceCardValue}>
                {totalLateDeliveries}
              </Text>
              <Text style={styles.performanceCardLabel}>Late Deliveries</Text>
            </View>
            <View style={styles.performanceCardDivider} />
            <View style={styles.performanceCardColumn}>
              <Text style={styles.performanceCardValue}>
                {topPerformer?.deliveryPerson || 'N/A'}
              </Text>
              <Text style={styles.performanceCardLabel}>Top Performer</Text>
            </View>
            <View style={styles.performanceCardDivider} />
            <View style={styles.performanceCardColumn}>
              <Text
                style={[
                  styles.statusBadge,
                  getPerformanceBadgeStyle(overallOnTimePercentage),
                ]}
              >
                {getPerformanceRating(overallOnTimePercentage)}
              </Text>
              <Text style={styles.performanceCardLabel}>Overall Rating</Text>
            </View>
          </View>
        </View>

        {/* Delivery Personnel Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.personnelCell, styles.headerText]}>
              Delivery Personnel
            </Text>
            <Text style={[styles.deliveriesCell, styles.headerText]}>
              Total
            </Text>
            <Text style={[styles.lateCell, styles.headerText]}>Late</Text>
            <Text style={[styles.onTimeCell, styles.headerText]}>
              On-Time %
            </Text>
            <Text style={[styles.timeCell, styles.headerText]}>Avg. Time</Text>
            <Text style={[styles.performanceCell, styles.headerText]}>
              Rating
            </Text>
          </View>

          {sortedData.map((item, index) => (
            <View
              key={`${item.deliveryPerson}-${index}`}
              style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
            >
              <Text style={styles.personnelCell}>{item.deliveryPerson}</Text>
              <Text style={styles.deliveriesCell}>{item.totalDeliveries}</Text>
              <Text style={styles.lateCell}>{item.lateDeliveries}</Text>
              <Text style={styles.onTimeCell}>
                {item.onTimePercentage.toFixed(1)}%
              </Text>
              <Text style={styles.timeCell}>
                {item.averageTimeTakenHours.toFixed(1)} hrs
              </Text>
              <Text
                style={[
                  styles.performanceCell,
                  styles.statusBadge,
                  getPerformanceBadgeStyle(item.onTimePercentage),
                ]}
              >
                {getPerformanceRating(item.onTimePercentage)}
              </Text>
            </View>
          ))}
        </View>

        {/* Performance Gauge Visualization */}
        <View style={styles.performanceGaugeContainer}>
          <Text style={styles.performanceGaugeTitle}>
            On-Time Delivery Performance
          </Text>

          {sortedData.map((item, index) => (
            <View
              key={`gauge-${item.deliveryPerson}-${index}`}
              style={styles.performanceGaugeRow}
            >
              <Text style={styles.performanceGaugeLabel}>
                {item.deliveryPerson}
              </Text>
              <View style={styles.performanceGaugeBarContainer}>
                <View
                  style={[
                    styles.performanceGaugeBar,
                    {
                      width: `${Math.min(item.onTimePercentage, 100)}%`,
                      backgroundColor: getPerformanceBarColor(
                        item.onTimePercentage
                      ),
                    },
                  ]}
                />
              </View>
              <Text style={styles.performanceGaugeValue}>
                {item.onTimePercentage.toFixed(1)}%
              </Text>
            </View>
          ))}
        </View>

        {/* Personnel Profiles */}
        <View style={styles.personnelProfileContainer}>
          <Text style={styles.personnelProfileTitle}>
            Delivery Personnel Profiles
          </Text>

          {sortedData.map((item, index) => (
            <View
              key={`profile-${item.deliveryPerson}-${index}`}
              style={styles.personnelProfileCard}
            >
              {/* We can't actually render images from URLs in react-pdf, so we'll use a placeholder */}
              <View style={styles.personnelProfileImage} />
              <View style={styles.personnelProfileInfo}>
                <Text style={styles.personnelProfileName}>
                  {item.deliveryPerson}
                </Text>
                <Text
                  style={[
                    styles.statusBadge,
                    getPerformanceBadgeStyle(item.onTimePercentage),
                  ]}
                >
                  {getPerformanceRating(item.onTimePercentage)}
                </Text>
                <View style={styles.personnelProfileStats}>
                  <View style={styles.personnelProfileStat}>
                    <Text style={styles.personnelProfileStatLabel}>
                      Deliveries
                    </Text>
                    <Text style={styles.personnelProfileStatValue}>
                      {item.totalDeliveries}
                    </Text>
                  </View>
                  <View style={styles.personnelProfileStat}>
                    <Text style={styles.personnelProfileStatLabel}>
                      On-Time %
                    </Text>
                    <Text style={styles.personnelProfileStatValue}>
                      {item.onTimePercentage.toFixed(1)}%
                    </Text>
                  </View>
                  <View style={styles.personnelProfileStat}>
                    <Text style={styles.personnelProfileStatLabel}>
                      Avg. Time
                    </Text>
                    <Text style={styles.personnelProfileStatValue}>
                      {item.averageTimeTakenHours.toFixed(1)} hrs
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Summary Cards */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.bold}>Performance Insights</Text>
          </View>
          <View style={styles.summaryContent}>
            <View style={[styles.summaryCard, styles.summaryCardIndigo]}>
              <Text style={styles.summaryCardLabel}>Top Performer</Text>
              <Text style={styles.summaryCardValue}>
                {topPerformer?.deliveryPerson || 'N/A'}
              </Text>
              <Text style={styles.smallText}>
                On-Time: {topPerformer?.onTimePercentage.toFixed(1) || 0}%
              </Text>
              <Text style={styles.smallText}>
                Avg. Time: {topPerformer?.averageTimeTakenHours.toFixed(1) || 0}{' '}
                hrs
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardViolet]}>
              <Text style={styles.summaryCardLabel}>Areas for Improvement</Text>
              <Text style={styles.summaryCardValue}>
                {sortedData.length > 0 &&
                sortedData[sortedData.length - 1].onTimePercentage < 80
                  ? sortedData[sortedData.length - 1].deliveryPerson
                  : 'None'}
              </Text>
              <Text style={styles.smallText}>
                {sortedData.length > 0 &&
                sortedData[sortedData.length - 1].onTimePercentage < 80
                  ? `On-Time: ${sortedData[sortedData.length - 1].onTimePercentage.toFixed(1)}%`
                  : 'All personnel performing well'}
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardFuchsia]}>
              <Text style={styles.summaryCardLabel}>Recommendation</Text>
              <Text style={styles.summaryCardValue}>
                {overallOnTimePercentage < 85
                  ? 'Training Needed'
                  : 'Maintain Performance'}
              </Text>
              <Text style={styles.smallText}>
                {overallOnTimePercentage < 85
                  ? 'Focus on improving delivery times and reducing late deliveries'
                  : 'Continue with current delivery strategies'}
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            This is an official delivery time analysis report generated by{' '}
            {companyName}.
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
