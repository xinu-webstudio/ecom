import { TransactionType } from '@/(___types)/transaction/_type-transactions';
import { MasterFilterForm, FilterConfig } from '../MasterFilterForm';
import { filterStore, filterActions } from '@/store/globalFilterStore';
import { useStore } from '@tanstack/react-store';
import { useEffect, useState } from 'react';

const productFilterConfig: FilterConfig[] = [
  // {
  //   name: 'orderDate',
  //   type: 'date',
  //   label: 'Date',
  //   placeholder: 'Select Date',
  // },
  {
    name: 'customername',
    type: 'text',
    label: 'Customer Name',
    placeholder: 'Customer Name',
  },
  {
    name: 'status',
    type: 'select',
    label: 'Status',
    options: [
      { value: 'delivered', label: 'Delivered' },
      { value: 'cancelled', label: 'Cancelled' },
    ],
    placeholder: 'Status',
  },
  // {
  //   name: 'payment',
  //   type: 'select',
  //   label: 'Payment Method',
  //   placeholder: 'Payment Method',
  //   options: [
  //     { value: 'online', label: 'Online' },
  //     { value: 'offline', label: 'Offline' },
  //   ],
  // },
];

interface Props {
  originalTransaction: any[];
  setNewTransactionData: React.Dispatch<React.SetStateAction<any>>;
  setPaginationDetails?: React.Dispatch<React.SetStateAction<any>>;
}

const DigitalPayment: React.FC<Props> = ({
  setNewTransactionData,
  originalTransaction,
}) => {
  const filers = useStore(filterStore, (state) => state.filters);

  const [data, setdata] = useState(originalTransaction);

  useEffect(() => {
    filterActions.registerFilter('daterange', (item, value) => {
      return item?.date?.toString().includes(value?.toString());
    });

    filterActions.registerFilter('customername', (item, value) => {
      const customerName = item?.customer?.name || 'N/A';
      return customerName.toLowerCase().includes(value?.toLowerCase());
    });

    filterActions.registerFilter('status', (item, value) => {
      return (
        item.orderStatus?.toLowerCase().includes(value?.toLowerCase()) || false
      );
    });

    filterActions.registerFilter('payment', (item, value) => {
      const paymentMethod =
        item?.transactionDetails?.paymentMethod?.toLowerCase();
      if (!value) return true;
      return paymentMethod === value.toLowerCase();
    });

    return () => {
      filterActions.clearFilters();
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    filterActions.setFilter(name, value);
  };

  const handleApply = () => {
    const filtered = filterActions.applyFilters(data);
    setNewTransactionData(filtered);
  };

  const handleClear = () => {
    filterActions.clearFilters();
    setNewTransactionData([...data]);
  };

  return (
    <div>
      <MasterFilterForm
        config={productFilterConfig}
        filters={filers}
        onApply={handleApply}
        onClear={handleClear}
        onFilterChange={(name, value) => filterActions.setFilter(name, value)}
        onHandleChange={handleChange}
      />
    </div>
  );
};

export default DigitalPayment;
