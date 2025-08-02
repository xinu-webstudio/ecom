import {
  DropdownField,
  HeaderOptions,
  Text,
  TitleBreadCrumb,
} from '@/components/shared';
import { BrandWiseDocument } from '@/components/shared/pdf/BrandWiseSalesReportPDF';
import { CategoryWiseDocument } from '@/components/shared/pdf/CategoryWiseSalesReportPDF';
import { ProductWiseDocument } from '@/components/shared/pdf/ProductWiseSalesReportPDF';
import { FrontendRoutes } from '@/constants';
import {
  companyAddress,
  companyContact,
  companyName,
  reportPeriod,
} from '@/constants/companydetails';
import {
  useBrandWiseSalesReport,
  useCategoryWiseSalesReport,
  useProductWiseSalesReport,
} from '@/server-action/api/salesreport';
import { Icon } from '@iconify/react/dist/iconify.js';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  formatBrandWiseSalesReport,
  formatCategoryWiseSalesReport,
  formatProductWiseSalesReport,
} from './ProductWiseCsvGenerator';
import { useState } from 'react';
import { PeriodOptions } from '@/constants/ReportFilter';
import {
  SalesReportProvider,
  useSalesReportContext,
} from '@/contexts/useSalesReport';

const salesReportBreadcrumbData = [
  {
    label: 'Dashboard',
    path: FrontendRoutes.HOME,
  },
  {
    label: 'Reports',
    path: FrontendRoutes.ORDERLIST,
  },

  {
    label: 'Sales Report',
    path: FrontendRoutes.ORDERLIST,
  },
];

const navigate = [
  {
    id: 'add-attribute',
    title: 'Product Wise',
    icon: 'fluent-mdl2:product-variant',
    path: FrontendRoutes.SALES_PRODUCT_REPORT,
  },
  {
    id: 'add-attributes',
    title: 'Category Wise',
    icon: 'ant-design:product-outlined',
    path: FrontendRoutes.SALES_CATEOGORY_REPORT,
  },
  {
    id: 'add-attributess',
    title: 'Brand Wise',
    icon: 'solar:archive-up-linear',
    path: FrontendRoutes.SALES_BRAND_REPORT,
  },
];

export const SalesReports = () => {
  // const [currentPeriod, setCurrentPeriod] = useState('yearly');
  // const url = useLocation();
  // const { data: productWiseSalesReport } =
  //   useProductWiseSalesReport(currentPeriod);
  // // const {}=
  // const { data: categoryWiseSalesReport } = useCategoryWiseSalesReport();

  // const { data: brandWiseData } = useBrandWiseSalesReport();

  // console.log(categoryWiseSalesReport, 'category');

  // const renderDocument = () => {
  //   if (url?.pathname === '/sales-report') {
  //     return (
  //       <ProductWiseDocument
  //         data={productWiseSalesReport?.productWise}
  //         companyName={companyName}
  //         companyAddress={companyAddress}
  //         companyContact={companyContact}
  //         reportPeriod={reportPeriod}
  //         generatedDate={new Date().toISOString()}
  //       />
  //     );
  //   }

  //   if (url?.pathname === '/sales-report/brand-wise') {
  //     return (
  //       <BrandWiseDocument
  //         data={brandWiseData?.brandWise}
  //         companyName={companyName}
  //         companyAddress={companyAddress}
  //         companyContact={companyContact}
  //         reportPeriod={reportPeriod}
  //         generatedDate={new Date().toISOString()}
  //       />
  //     );
  //   }

  //   if (url?.pathname === '/sales-report/category-wise') {
  //     return (
  //       <CategoryWiseDocument
  //         data={categoryWiseSalesReport?.categoryWise}
  //         companyName={companyName}
  //         companyAddress={companyAddress}
  //         companyContact={companyContact}
  //         reportPeriod={reportPeriod}
  //         generatedDate={new Date().toISOString()}
  //       />
  //     );
  //   }

  //   return <div>No report available</div>;
  // };

  // const getFileName = () => {
  //   if (url?.pathname === '/sales-report') {
  //     return 'product-wise-sales-report.pdf';
  //   }
  //   if (url?.pathname === '/sales-report/brand-wise') {
  //     return 'brand-wise-sales-report.pdf';
  //   }
  //   if (url?.pathname === '/sales-report/category-wise') {
  //     return 'category-wise-sales-report.pdf';
  //   }
  // };

  // // Get the appropriate button text based on type
  // const getButtonText = () => {
  //   if (url?.pathname === '/sales-report') {
  //     return 'Download Product-wise Report';
  //   }
  //   if (url?.pathname === '/sales-report/brand-wise') {
  //     return 'Download Brand-wise Report';
  //   }
  //   if (url?.pathname === '/sales-report/category-wise') {
  //     return 'Download Category-wise Report';
  //   }
  // };

  // const canExportCSV = () => {
  //   if (url?.pathname === '/sales-report') {
  //     return productWiseSalesReport?.productWise?.length > 0;
  //   }
  //   if (url?.pathname === '/sales-report/brand-wise') {
  //     return brandWiseData?.brandWise?.length > 0;
  //   }
  //   if (url?.pathname === '/sales-report/category-wise') {
  //     return categoryWiseSalesReport?.categoryWise?.length > 0;
  //   }
  //   return false;
  // };

  const {
    brandWiseData,
    canExportCSV,
    categoryWiseSalesReport,
    getButtonText,
    getFileName,
    productWiseSalesReport,
    renderDocument,
    setCurrentPeriod,
    url,
  } = useSalesReportContext();

  // Function to generate CSV data
  const getCSV = () => {
    if (url?.pathname === '/sales-report') {
      return (
        formatProductWiseSalesReport(productWiseSalesReport?.productWise) ?? []
      );
    }

    if (url?.pathname === '/sales-report/brand-wise') {
      return formatBrandWiseSalesReport(brandWiseData?.brandWise) ?? [];
    }

    if (url?.pathname === '/sales-report/category-wise') {
      return (
        formatCategoryWiseSalesReport(categoryWiseSalesReport?.categoryWise) ??
        []
      );
    }
    return [];
  };

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6">
      <TitleBreadCrumb
        title="Sales Tracking"
        breadcrumbData={salesReportBreadcrumbData}
      />

      <HeaderOptions
        secondButtonIcon="fontisto:export"
        secondButtonTitle={getButtonText()}
        tableData={getCSV()}
        showSecondButton
        canExportCSV={canExportCSV()}
        canDownload
        downloadCsvFileName={getFileName()?.replace('.pdf', '.csv')}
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

      <section className="bg-white">
        <div className="flex place-items-center gap-6 border border-grey-cadet-blue bg-white  ">
          {navigate.map((nav) => (
            <Link
              key={nav.id}
              className={`flex place-items-center gap-1 cursor-pointer py-5 px-3  ${
                nav.path === url.pathname && 'border-b border-primary-blue'
              }`}
              to={nav.path}
            >
              <Icon
                icon={nav.icon}
                color={`${nav.path === url.pathname ? '#2275FC' : '#454545'}`}
              />
              <Text
                size="body-sm-lg"
                variant={`${
                  nav.path === url.pathname ? 'primary-blue' : 'grey-600'
                }`}
              >
                {nav.title}
              </Text>
            </Link>
          ))}
        </div>

        <div className="w-[20%] ml-5">
          <DropdownField
            label=""
            options={PeriodOptions}
            onChange={(e) => setCurrentPeriod(e.target.value)}
          />
        </div>

        <Outlet />
      </section>
    </div>
  );
};
