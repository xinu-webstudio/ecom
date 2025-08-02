import { SalesReports } from '@/components';
import { SalesReportProvider } from '@/contexts/useSalesReport';

export const SalesReportPage = () => {
  return (
    <SalesReportProvider>
      <SalesReports />;
    </SalesReportProvider>
  );
};
