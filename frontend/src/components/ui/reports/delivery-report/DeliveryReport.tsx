import { FrontendRoutes } from '../../../../constants';
import { TitleBreadCrumb } from '../../../shared/Title-Breadcrumb';
import { useCallback, useState } from 'react';
import { Icon } from '@iconify/react/dist/iconify.js';
import { HeaderOptions, Text } from '../../../shared';
import { DeliverySummary } from './_DeliverySummary';
import { DelTime } from './_DelTime';
import { DeliverySummaryDocument } from '@/components/shared/pdf/DeliverySummaryReportPDF';
import { DeliveryTimeAnalysisDocument } from '@/components/shared/pdf/DeliveryTimeAnalaysisReportPDF';
import {
  companyAddress,
  companyContact,
  companyName,
  reportPeriod,
} from '@/constants/companydetails';
import { PaginationDetails } from '@/contexts/useNewOrders';
import { useFetchGetOrders } from '@/contexts/useGetOrders';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { useDeliveryReport } from '@/server-action/api/deliveryreport';
import {
  generateDeliverySummaryCSV,
  generateDynamicCSV,
} from './CsvGenerator';

export const DeliveryReport = () => {
  const [tab, setTab] = useState('summary');

  const handleTabChange = useCallback((value: string) => {
    setTab(value);
  }, []);

  const { data: deliveryReport } = useDeliveryReport();

  const [paginationDetails, setPaginationDetails] = useState<PaginationDetails>(
    {
      currentPage: 1,
      limit: 10,
    }
  );

  const { orderData } = useFetchGetOrders({
    paginationDetails,
  });

  const pageDetails = {
    currentPage: paginationDetails.currentPage,
    limit: paginationDetails.limit,
    totalCount: orderData?.getAllOrders.totalCount as number,
  };

  const salesReportBreadcrumbData = [
    {
      label: 'Dashboard',
      path: FrontendRoutes.HOME,
    },
    {
      label: 'Reports',
      path: FrontendRoutes.DELIVERYREPORT,
    },

    {
      label: 'Delivery Report',
      path: FrontendRoutes.DELIVERYREPORT,
    },
  ];

  const tabOptions = [
    {
      label: 'Delivery Summary',
      value: 'summary',
      icon: 'iconamoon:delivery-fast-bold',
    },
    {
      label: 'Delivery Time Analysis',
      value: 'analysis',
      icon: 'mingcute:time-line',
    },
  ];

  const renderDocument = () => {
    switch (tab) {
      case 'summary':
        return (
          <DeliverySummaryDocument
            orders={orderData?.getAllOrders?.orders || []}
            companyName={companyName}
            companyAddress={companyAddress}
            companyContact={companyContact}
            reportPeriod={reportPeriod}
            generatedDate={new Date().toISOString()}
          />
        );
      case 'analysis':
        return (
          <DeliveryTimeAnalysisDocument
            data={deliveryReport}
            companyName={companyName}
            companyAddress={companyAddress}
            companyContact={companyContact}
            reportPeriod={reportPeriod}
            generatedDate={new Date().toISOString()}
          />
        );
      default:
        return <div>No report available</div>;
    }
  };

  const getFileName = () => {
    switch (tab) {
      case 'summary':
        return 'delivery-summary-report.pdf';
      case 'analysis':
        return 'delivery-time-analysis-report.pdf';
      default:
        return 'delivery-report.pdf';
    }
  };

  // Get the appropriate button text based on type
  const getButtonText = () => {
    switch (tab) {
      case 'summary':
        return 'Download Delivery Summary';
      case 'analysis':
        return 'Download Time Analysis';
      default:
        return 'Download Report';
    }
  };
  console.log(deliveryReport, 'report');
  const getCSV = () => {
    switch (tab) {
      case 'summary':
        const csvData = generateDeliverySummaryCSV(
          orderData?.getAllOrders?.orders || []
        );
        return csvData;
      case 'analysis':
        const analysiscsvData = generateDynamicCSV(deliveryReport, [
          'deliveryPerson',
          'averageTimeTakenHours',
          'onTimePercentage',
          'lateDeliveries',
          'totalDeliveries',
        ]);
        return analysiscsvData;
      default:
        return [];
    }
  };
  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        breadcrumbData={salesReportBreadcrumbData}
        title="Delivery Report"
      />

      <HeaderOptions
        secondButtonIcon="fontisto:export"
        secondButtonTitle={getButtonText()}
        tableData={getCSV()}
        showSecondButton
        downloadCsvFileName={getFileName().replace('.pdf', '.csv')}
        canExportCSV
        canDownload
        pdfDownloader={
          <PDFDownloadLink document={renderDocument()} fileName={getFileName()}>
            {({ blob, url, loading, error }) => (
              <div className="px-6 text-nowrap py-2 hover:bg-gray-50 cursor-pointer text-sm">
                {loading ? 'Generating PDF...' : 'Download PDF'}
              </div>
            )}
          </PDFDownloadLink>
        }
      />

      <section className="bg-white rounded-lg shadow-sm " id="table-search">
        <DynamicTabs
          tabOptions={tabOptions}
          value={tab}
          handleTabChange={handleTabChange}
        />

        {tab === 'summary' && (
          <DeliverySummary
            newOrdersList={orderData?.getAllOrders?.orders || []}
            pageDetails={pageDetails}
            setPaginationDetails={setPaginationDetails}
          />
        )}
        {tab === 'analysis' && <DelTime deliveryReport={deliveryReport} />}
      </section>
    </div>
  );
};

export const DynamicTabs = ({
  tabOptions,
  value,
  handleTabChange,
}: {
  tabOptions?: any;
  value?: any;
  handleTabChange?: any;
}) => {
  return (
    <section className="flex place-items-center  gap-6 border border-grey-cadet-blue bg-white  ">
      {tabOptions?.map((tab: any, idx: number) => {
        return (
          <div
            onClick={() => handleTabChange(tab.value)}
            key={idx}
            className={`flex items-center cursor-pointer  p-4 gap-2  ${
              tab.value === value ? 'border-blue-500 border-b-2' : 'border-none'
            }`}
          >
            <Icon
              fontSize={25}
              icon={tab.icon}
              color={`${tab.value == value ? '#2275FC' : '#454545'}`}
            />
            <Text
              size="body-sm-lg"
              variant={`${tab.value == value ? 'primary-blue' : 'grey-600'}`}
            >
              {tab.label}
            </Text>
          </div>
        );
      })}
    </section>
  );
};
