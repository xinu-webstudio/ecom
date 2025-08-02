import { ICustomer } from '@/(___types)/_type-customer';
import { Table, TableSearchHeader, TitleBreadCrumb } from '../..';
import { FrontendRoutes } from '../../../constants';
import { TableSkeletonLoader } from '@/components/shared';
import { useState, useEffect } from 'react';

const columns = [
  {
    key: '_id',
    header: 'Customer ID',
    width: '120px',
    render: (_: any, data: any) => {
      return <span>C-{data?._id?.slice(0, 5)}</span>;
    },
  },
  { key: 'name', header: 'Customer Name', width: '120px' },
  {
    key: 'loyaltyPoints',
    header: 'Available Points',
    width: '120px',
    render: (_: any, data: any) => {
      return <span>{data?.loyaltyPoints ? data?.loyaltyPoints : 0}</span>;
    },
  },
];

interface loyaltyPointsPropTypes {
  customer?: ICustomer[];
  paginationDetails?: {
    currentPage: number;
    limit: number;
    totalCount: number;
  };
  setPaginationDetails?: React.Dispatch<
    React.SetStateAction<{
      page: number;
      limit: number;
    }>
  >;
  isLoading: boolean;
}

const newOrderBreadcrumbData = [
  {
    label: 'Dashboard',
    path: FrontendRoutes.HOME,
  },
  {
    label: 'Referral & Rewards',
    path: '#',
  },
  {
    label: 'Loyalty Points',
    path: FrontendRoutes.LOYALTYPOINTS,
  },
];

export const LoyaltyPoints = ({
  paginationDetails,
  customer,
  setPaginationDetails,
  isLoading,
}: loyaltyPointsPropTypes) => {
  // State to hold filtered data
  const [filteredCustomers, setFilteredCustomers] = useState<ICustomer[]>(
    customer ?? []
  );

  // Update filteredCustomers when customer prop changes
  useEffect(() => {
    setFilteredCustomers(customer ?? []);
  }, [customer]);

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        breadcrumbData={newOrderBreadcrumbData}
        title="Loyalty Points"
      />

      <section className="bg-white rounded-lg shadow-sm" id="table-search">
        <TableSearchHeader
          filterKey="name" // Filter by customer name
          originalData={customer ?? []} // Original unfiltered data
          setFilteredData={setFilteredCustomers} // Update filtered data
          setPagination={setPaginationDetails} // Update pagination
          placeHolder="Search by customer name..." // Custom placeholder
          showfilter={false} // Hide filter button
          showButton={false} // Hide add button
          showDate={false} // Hide date picker
        />
        {isLoading ? (
          <TableSkeletonLoader />
        ) : (
          <Table
            data={filteredCustomers}
            columns={columns}
            showSelectAll={false}
            showAction={false}
            showPagination
            paginationDetails={{
              currentPage: paginationDetails?.currentPage ?? 1,
              limit: paginationDetails?.limit ?? 10,
              totalCount: filteredCustomers.length,
            }}
            onItemsPerPageChange={(limit) =>
              setPaginationDetails?.({
                limit,
                page: paginationDetails?.currentPage ?? 1,
              })
            }
            onPageChange={(page) =>
              setPaginationDetails?.({
                limit: paginationDetails?.limit ?? 10,
                page,
              })
            }
          />
        )}
      </section>
    </div>
  );
};
