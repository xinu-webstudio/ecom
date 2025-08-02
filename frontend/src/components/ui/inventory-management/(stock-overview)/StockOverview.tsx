import { InventoryManagementBaiscSetup } from '@/constants/(inventory-management)/InventoryManagementBaiscSetup';
import { TableSearchHeader } from '../../../shared/order-management/Table-Search-Header';
import { Table } from '../../../shared/Table';
import { TitleBreadCrumb } from '../../../shared/Title-Breadcrumb';
import { HeaderOptions, Modal, TableSkeletonLoader } from '@/components/shared';
import { memo, useEffect, useState } from 'react';
import StockDetails from '../(suppliers)/StockDetails';
import { useStockOverview } from '@/contexts/useStockOverView';
import { useOutsideClick } from '@/hooks/UseOutsideClick';
import { IProduct } from '@/(___types)';
import StockOverviewFilter from '@/components/shared/filterComponents/StockOverviewFilter';
import { generateDynamicCSV } from '../../reports/delivery-report/CsvGenerator';

export const StockOverview = memo(() => {
  const {
    showFilter,
    setShowFilter,
    isLoading,
    stockOverview,
    setSingleStockPreview,
    singleStockPreview,
    setPaginationDetails,
    columns,
    pageDetails,
  } = useStockOverview();

  const [stockdata, setstockdata] = useState(stockOverview || []);
  useEffect(() => {
    setstockdata(stockOverview || []);
  }, [stockOverview]);

  const [modal, setModal] = useState<boolean | null>(null);
  const _assignRef = useOutsideClick(() => setModal(null));

  const [_, setSearchTerm] = useState('');

  const stockDetails = stockdata?.map((stock) => ({
    sku: stock?.sku ?? 'N/A',
    productName: stock?.name ?? 'N/A',
    remainingStock: stock?.inventoryDetails?.remainingStock ?? 'N/A',
    totalStock: stock?.inventoryDetails?.totalStock ?? 'N/A',
    usedStock: stock?.inventoryDetails?.usedStock ?? 'N/A',
  }));

  const csvData = generateDynamicCSV(stockDetails, [
    'sku',
    'productName',
    'remainingStock',
    'totalStock',
    'usedStock',
  ]);

  // const filteredStockOverview = stockOverview?.filter(
  //   (stockData) =>
  //     stockData?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     stockData?.description?.toLowerCase().includes(searchTerm.toLowerCase())
  // );

  const handleSearchChange = (value: string) => {
    setPaginationDetails((prev) => ({
      ...prev,
      limit: 100000,
      currentPage: 1,
    }));
    if (!value) {
      setPaginationDetails((prev) => ({
        ...prev,
        limit: 10,
        currentPage: 1,
      }));
    }
    setSearchTerm(value);
  };
  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        breadcrumbData={InventoryManagementBaiscSetup().StockOverviewData}
        title="Stock Overview"
      />

      <HeaderOptions
        secondButtonIcon="fontisto:export"
        secondButtonTitle="Export Stock Details"
        tableData={csvData ?? []}
        downloadCsvFileName="stock.csv"
        showSecondButton
        canExportCSV
        canDownload
      />

      <section className="bg-white rounded-lg shadow-sm" id="table-search">
        <TableSearchHeader
          onFilterClick={() => setShowFilter(!showFilter)}
          filterKey="name"
          originalData={stockdata || []}
          setFilteredData={setstockdata}
          setPagination={setPaginationDetails}
          onSearchChange={handleSearchChange}
        />

        {showFilter && (
          <div className="w-full">
            <StockOverviewFilter
              originalProduct={stockdata || []}
              setPaginationDetails={setPaginationDetails}
              setNewProductData={setstockdata}
            />
          </div>
        )}
        {isLoading ? (
          <TableSkeletonLoader />
        ) : (
          <Table
            showAction={true}
            showView
            data={stockdata || []}
            columns={columns}
            showPagination
            viewRow={(row) => {
              setSingleStockPreview(row as IProduct);
              setModal(true);
            }}
            paginationDetails={pageDetails}
            onItemsPerPageChange={(page) =>
              setPaginationDetails?.({
                limit: page,
                currentPage: pageDetails?.currentPage ?? 1,
              })
            }
            onPageChange={(page) => {
              setPaginationDetails?.({
                limit: pageDetails?.limit ?? 10,
                currentPage: page,
              });
            }}
          />
        )}
      </section>

      {modal && (
        <Modal ref={_assignRef} classname="overflow-scroll w-[50rem]">
          <StockDetails
            stockId={singleStockPreview?._id ?? ''}
            onClose={() => setModal(false)}
          />
        </Modal>
      )}
    </div>
  );
});
