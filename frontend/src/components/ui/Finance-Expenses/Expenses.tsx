import { Table, TableData } from '../../shared/Table';
import { FrontendRoutes } from '../../../constants';
import { TitleBreadCrumb } from '../../shared/Title-Breadcrumb';

import { ExpenseBar } from './ExpenseBar';
import {
  SideModal,
  TableSearchHeader,
  TableSkeletonLoader,
} from '@/components/shared';
import { useMemo, useState } from 'react';
import { useDeleteExpense, useGetExpenses } from '@/server-action/api/expense';
import { IExpense } from '@/(___types)/_type-expense';
import { AddExpenses } from '@/components/ui/Finance-Expenses/_AddExpenses';

const columns = [
  {
    key: 'date',
    header: 'Date',
    width: '120px',
    render: (_: any, data: any) => {
      return <span>{new Date(data?.date).toDateString()}</span>;
    },
  },
  {
    key: 'id',
    header: 'Expense ID',
    width: '120px',
    render: (_: any, data: any) => {
      return <span>E-{data?.id?.slice(0, 5)}</span>;
    },
  },
  {
    key: 'expenseCategory',
    header: 'Category',
    width: '120px',
  },

  {
    key: 'description',
    header: 'Description',
    width: '250px',
  },
  {
    key: 'amount',
    header: 'Amount',
    width: '100px',
  },
];

const newOrderBreadcrumbData = [
  {
    label: 'Dashboard',
    path: FrontendRoutes.HOME,
  },
  {
    label: 'Finance & Expense',
    path: '#',
  },
  {
    label: 'Expenses',
    path: FrontendRoutes.EXPENSES,
  },
];

export const Expenses = () => {
  const [editRowData, setEditRowData] = useState<TableData<IExpense> | null>(
    null
  );

  // const {}=

  const [searchTerm, setSearchTerm] = useState('');

  const [showEditModal, setShowEditModal] = useState(false);

  const [paginationProps, setPaginationProps] = useState({
    currentPage: 1,
    limit: 10,
  });

  const { data: expenseData, isLoading } = useGetExpenses(
    paginationProps.currentPage,
    paginationProps.limit
  );

  const { mutateAsync: handleDelete } = useDeleteExpense();

  const filteredExpenses = useMemo(() => {
    return expenseData?.getAllExpenses?.data?.filter((expense) =>
      expense?.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [expenseData, searchTerm]);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    if (value) {
      setPaginationProps({
        currentPage: 1,
        limit: 1000000,
      });
    }
    if (!value) {
      setPaginationProps({
        currentPage: 1,
        limit: 10,
      });
    }
  };

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        breadcrumbData={newOrderBreadcrumbData}
        title="Expense"
      />

      <ExpenseBar />
      <section className="bg-fade-bg">
        <TableSearchHeader
          filterKey="name"
          onSearchChange={handleSearchChange}
          // setPagination={setPaginationDetails}
          showfilter={false}
        />
      </section>
      <section className="bg-white rounded-lg shadow-sm" id="table-search">
        {isLoading ? (
          <TableSkeletonLoader />
        ) : (
          <Table
            showAction={true}
            showDelete
            deleteRow={async (row) => {
              console.log(row);
              await handleDelete({
                id: row?.id ?? '',
              });
            }}
            showEdit
            data={filteredExpenses ?? []}
            showPagination
            paginationDetails={{
              ...paginationProps,
              totalCount: expenseData?.getAllExpenses?.pagination?.totalItems,
            }}
            onItemsPerPageChange={(page) =>
              setPaginationProps({
                currentPage: paginationProps.currentPage,
                limit: page,
              })
            }
            onPageChange={(page) =>
              setPaginationProps({
                currentPage: page,
                limit: paginationProps.limit,
              })
            }
            columns={columns}
            // viewRow={(row) => setShowModal(true)}

            editRow={(row) => {
              setEditRowData(row);
              setShowEditModal(true);
            }}
          />
        )}
        {/* <SideModal isOpen={showModal} onClose={() => setShowModal(false)}>
          <ViewExpenses />
        </SideModal> */}
        <SideModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
        >
          <AddExpenses
            onclose={() => setShowEditModal(false)}
            isEdit
            initialData={editRowData}
          />
        </SideModal>
      </section>
    </div>
  );
};
