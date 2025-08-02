import {
  DropdownField,
  HeaderOptions,
  TitleBreadCrumb,
} from '@/components/shared';
import { StockReportBasicManagementSetup } from '@/constants';
import { DynamicTabs } from '../order-report/OrderReport';
import { useState } from 'react';
import { CategoryReport } from './Category-Report';
import { LowStockReport } from './Low-Stock-Report';
import { CategoryStockDocument } from '@/components/shared/pdf/CategoryWiseStockReportPDF';
import {
  companyAddress,
  companyContact,
  companyName,
  reportPeriod,
} from '@/constants/companydetails';
import { LowStockDocument } from '@/components/shared/pdf/LowStockWiseStockReportPDF';
import { PDFDownloadLink } from '@react-pdf/renderer';
import {
  useCategoryWiseStockReport,
  useLowStockWiseReport,
} from '@/server-action/api/stokeReport';
import { generateDynamicCSV } from '../delivery-report/CsvGenerator';

export const StockReport = () => {
  const [tabValue, setTabValue] = useState('stock');
  const { data: categoryWiseReport } = useCategoryWiseStockReport();
  const { data: lowStockWiseReport } = useLowStockWiseReport();

  const lowStockMappedData = lowStockWiseReport?.map((item: any) => {
    return {
      status: item?.status,
      productName: item?.name ?? '',
      category: '',
      currentStock: item?.inventoryDetails?.remainingStock,
      minimumStock: item?.inventoryDetails?.reorderPoint,
      totalStock: item?.inventoryDetails?.totalStock,
    };
  });

  const renderDocument = () => {
    switch (tabValue) {
      case 'category':
        return (
          <CategoryStockDocument
            data={categoryWiseReport?.categoryWise}
            companyName={companyName}
            companyAddress={companyAddress}
            companyContact={companyContact}
            reportPeriod={reportPeriod}
            generatedDate={new Date().toISOString()}
          />
        );
      case 'stock':
        return (
          <LowStockDocument
            data={lowStockMappedData}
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
    switch (tabValue) {
      case 'category':
        return 'category-stock-report.pdf';
      case 'stock':
        return 'low-stock-report.pdf';
      default:
        return 'category-stock-report.pdf';
    }
  };

  // Get the appropriate button text based on type
  const getButtonText = () => {
    switch (tabValue) {
      case 'category':
        return 'Download Category Stock Report';
      case 'stock':
        return 'Download Low Stock Report';

      default:
        return 'Download Report';
    }
  };

  const getCSV = () => {
    switch (tabValue) {
      case 'category':
        const categoryCSV = generateDynamicCSV(
          categoryWiseReport?.categoryWise || [],
          ['category', 'lowStockItems', 'outOfStockItems', 'totalItems']
        );
        return categoryCSV;
      case 'stock':
        const stockCSV = generateDynamicCSV(lowStockMappedData || [], [
          'productName',
          'totalStock',
          'currentStock',
          'minimumStock',
          'status',
        ]);
        return stockCSV;

      default:
        return [];
    }
  };

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        breadcrumbData={
          StockReportBasicManagementSetup().stockReportListBreadcrumbData
        }
        title="Stock Report"
      />
      <HeaderOptions
        secondButtonIcon="fontisto:export"
        secondButtonTitle={getButtonText()}
        tableData={getCSV()}
        downloadCsvFileName={getFileName().replace('.pdf', '.csv')}
        showSecondButton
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

      <section>
        <DynamicTabs
          tabOptions={StockReportBasicManagementSetup().tabOptions}
          value={tabValue}
          handleTabChange={setTabValue}
        />
        <section>
          {tabValue === 'category' ? (
            <CategoryReport categoryWiseReport={categoryWiseReport} />
          ) : (
            <LowStockReport lowStockWiseReport={lowStockWiseReport} />
          )}
        </section>
      </section>
    </div>
  );
};
