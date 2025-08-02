import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Location, useLocation } from 'react-router-dom';
import {
  useBrandWiseSalesReport,
  useCategoryWiseSalesReport,
  useProductWiseSalesReport,
} from '@/server-action/api/salesreport';
import { ProductWiseDocument } from '@/components/shared/pdf/ProductWiseSalesReportPDF';
import {
  companyAddress,
  companyContact,
  companyName,
  reportPeriod,
} from '@/constants/companydetails';
import { BrandWiseDocument } from '@/components/shared/pdf/BrandWiseSalesReportPDF';
import { CategoryWiseDocument } from '@/components/shared/pdf/CategoryWiseSalesReportPDF';

export interface SalesReportContextProps {
  currentPeriod: string;
  setCurrentPeriod: React.Dispatch<React.SetStateAction<string>>;
  productWiseSalesReport: any;
  categoryWiseSalesReport: any;
  brandWiseData: any;
  renderDocument: () => JSX.Element;
  getFileName: () =>
    | 'product-wise-sales-report.pdf'
    | 'brand-wise-sales-report.pdf'
    | 'category-wise-sales-report.pdf'
    | undefined;
  getButtonText: () =>
    | 'Download Product-wise Report'
    | 'Download Brand-wise Report'
    | 'Download Category-wise Report'
    | undefined;
  canExportCSV: () => boolean;
  url: Location<any>;
}

const SalesReportContext = createContext<SalesReportContextProps | null>(null);

export const SalesReportProvider = ({ children }: { children: ReactNode }) => {
  const [currentPeriod, setCurrentPeriod] = useState('yearly');
  const url = useLocation();
  const { data: productWiseSalesReport } =
    useProductWiseSalesReport(currentPeriod);
  // const {}=
  const { data: categoryWiseSalesReport } =
    useCategoryWiseSalesReport(currentPeriod);

  const { data: brandWiseData } = useBrandWiseSalesReport(currentPeriod);

  const renderDocument = () => {
    if (url?.pathname === '/sales-report') {
      return (
        <ProductWiseDocument
          data={productWiseSalesReport?.productWise}
          companyName={companyName}
          companyAddress={companyAddress}
          companyContact={companyContact}
          reportPeriod={reportPeriod}
          generatedDate={new Date().toISOString()}
        />
      );
    }

    if (url?.pathname === '/sales-report/brand-wise') {
      return (
        <BrandWiseDocument
          data={brandWiseData?.brandWise}
          companyName={companyName}
          companyAddress={companyAddress}
          companyContact={companyContact}
          reportPeriod={reportPeriod}
          generatedDate={new Date().toISOString()}
        />
      );
    }

    if (url?.pathname === '/sales-report/category-wise') {
      return (
        <CategoryWiseDocument
          data={categoryWiseSalesReport?.categoryWise}
          companyName={companyName}
          companyAddress={companyAddress}
          companyContact={companyContact}
          reportPeriod={reportPeriod}
          generatedDate={new Date().toISOString()}
        />
      );
    }

    return <div>No report available</div>;
  };

  const getFileName = () => {
    if (url?.pathname === '/sales-report') {
      return 'product-wise-sales-report.pdf';
    }
    if (url?.pathname === '/sales-report/brand-wise') {
      return 'brand-wise-sales-report.pdf';
    }
    if (url?.pathname === '/sales-report/category-wise') {
      return 'category-wise-sales-report.pdf';
    }
  };

  // Get the appropriate button text based on type
  const getButtonText = () => {
    if (url?.pathname === '/sales-report') {
      return 'Download Product-wise Report';
    }
    if (url?.pathname === '/sales-report/brand-wise') {
      return 'Download Brand-wise Report';
    }
    if (url?.pathname === '/sales-report/category-wise') {
      return 'Download Category-wise Report';
    }
  };

  const canExportCSV = () => {
    if (url?.pathname === '/sales-report') {
      return productWiseSalesReport?.productWise?.length > 0;
    }
    if (url?.pathname === '/sales-report/brand-wise') {
      return brandWiseData?.brandWise?.length > 0;
    }
    if (url?.pathname === '/sales-report/category-wise') {
      return categoryWiseSalesReport?.categoryWise?.length > 0;
    }
    return false;
  };

  // Function to generate CSV data

  return (
    <SalesReportContext.Provider
      value={{
        currentPeriod,
        setCurrentPeriod,
        brandWiseData,
        productWiseSalesReport,
        canExportCSV,
        categoryWiseSalesReport,
        getButtonText,
        getFileName,
        renderDocument,
        url,
      }}
    >
      {children}
    </SalesReportContext.Provider>
  );
};

export const useSalesReportContext = () => {
  const context = useContext(SalesReportContext);
  if (!context) {
    throw new Error('useOrderContext must be used within an OrderProvider');
  }
  return context;
};
