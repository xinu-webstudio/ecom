import { FrontendRoutes } from '../../../../constants';
import { TitleBreadCrumb } from '../../../shared/Title-Breadcrumb';
import { useCallback, useState } from 'react';
import { Icon } from '@iconify/react/dist/iconify.js';
import { HeaderOptions, Text } from '../../../shared';
import { OrderStatus } from './_OrderStatus';
import { TopOrder } from './_TopOrder';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { OrderStatusDocument } from '@/components/shared/pdf/OrderStatusReportPDF';
import {
  companyAddress,
  companyContact,
  companyName,
  reportPeriod,
} from '@/constants/companydetails';
import { TopOrderedProductsDocument } from '@/components/shared/pdf/TopOrderedProductReportPDF';
import {
  useOrderStatusSummary,
  useTopOrderedProduct,
} from '@/server-action/api/orderReport';
import { generateDynamicCSV } from '../delivery-report/CsvGenerator';

export const OrderReport = () => {
  const [tab, setTab] = useState('status');

  const OrderReportBreadcrumbData = [
    {
      label: 'Dashboard',
      path: FrontendRoutes.HOME,
    },
    {
      label: 'Reports',
      path: FrontendRoutes.ORDERLIST,
    },

    {
      label: 'Order Report',
      path: FrontendRoutes.ORDERLIST,
    },
  ];

  const handleTabChange = useCallback((value: string) => {
    setTab(value);
  }, []);

  const tabOptions = [
    {
      label: 'Status Summary',
      value: 'status',
      icon: 'solar:shop-outline',
    },
    {
      label: 'Top Ordered Products',
      value: 'toporder',
      icon: 'tabler:packages',
    },
  ];

  const { data: orderStatus } = useOrderStatusSummary();

  const { data: topOrderedProduct } = useTopOrderedProduct();

  console.log(topOrderedProduct, 'top');

  const renderDocument = () => {
    switch (tab) {
      case 'status':
        return (
          <OrderStatusDocument
            data={orderStatus}
            companyName={companyName}
            companyAddress={companyAddress}
            companyContact={companyContact}
            reportPeriod={reportPeriod}
            generatedDate={new Date().toISOString()}
            totalOrderCount={OrderStatus?.length ?? 0}
          />
        );
      case 'toporder':
        return (
          <TopOrderedProductsDocument
            data={topOrderedProduct?.topProducts || []}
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
      case 'status':
        return 'order-status-report.pdf';
      case 'toporder':
        return 'top-ordered-products-report.pdf';

      default:
        return 'inventory-report.pdf';
    }
  };

  // Get the appropriate button text based on type
  const getButtonText = () => {
    switch (tab) {
      case 'status':
        return 'Download Order Status Report';
      case 'toporder':
        return 'Download Top Products Report';

      default:
        return 'Download Report';
    }
  };

  console.log(orderStatus, 'status');
  console.log(topOrderedProduct?.topProducts, 'top');

  const getCSV = () => {
    switch (tab) {
      case 'status':
        const statusCSV = generateDynamicCSV(orderStatus, [
          'status',
          'percentage',
          'totalOrders',
        ]);
        return statusCSV;
      case 'toporder':
        const topOrderCSV = generateDynamicCSV(
          topOrderedProduct?.topProducts || [],
          ['productName', 'totalOrders', 'totalQuantity']
        );
        return topOrderCSV;

      default:
        return [];
    }
  };

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        breadcrumbData={OrderReportBreadcrumbData}
        title="Order Report"
      />

      <HeaderOptions
        secondButtonIcon="fontisto:export"
        secondButtonTitle={getButtonText()}
        tableData={getCSV()}
        showSecondButton
        canExportCSV
        canDownload
        downloadCsvFileName={getFileName().replace('.pdf', '.csv')}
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
        {tab === 'status' && <OrderStatus OrderStatus={orderStatus} />}
        {tab === 'toporder' && <TopOrder topOrderProduct={topOrderedProduct} />}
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
