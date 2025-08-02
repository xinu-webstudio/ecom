import { Icon } from '@iconify/react/dist/iconify.js';
import { Text } from '../../shared/Text';
import { useNavigate } from 'react-router-dom';
import { PrintableOrderReceipt } from '@/pages/order-management/OrderPrint';
import { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useLocation } from 'react-router-dom';
import { IOrder } from '@/(___types)';

interface _orderVerifyHeaderPropTypes {
  orderId: string;
  startedDate: string;
  completedDate: string;
  filterOptions?: string[];
  onFilterSelect?: () => void;
  onSecondButtonClick?: () => void;
  orderDetails?: IOrder; // ✅ Add this line
}

export const _OrderVerifyHeader = ({
  completedDate,
  filterOptions,
  orderId,
  startedDate,
  onFilterSelect,
  onSecondButtonClick,
  orderDetails,
}: _orderVerifyHeaderPropTypes) => {
  const navigate = useNavigate();

  const location = useLocation();
  const isNewOrder = location.pathname.includes('/new-orders/');

  console.log(orderDetails, 'order details');

  const [selectedOrder, setSelectedOrder] = useState({} as IOrder);

  const contentRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({
    contentRef,
  });
  const handlePrint = (row: any) => {
    setSelectedOrder(orderDetails as IOrder);
    setTimeout(() => {
      print();
    }, 100);
  };

  return (
    <section
      className="flex place-items-center justify-between bg-white border border-grey-100 shadow-sm rounded-md pr-5 pl-6 pt-5 pb-6"
      id="orderid-filter-export"
    >
      <div className="flex place-items-center gap-2" id="orderid">
        <section
          className="border border-grey-100 shadow-sm rounded-sm p-2"
          onClick={() => navigate(-1)}
        >
          <Icon icon="material-symbols-light:arrow-back" />
        </section>
        <section className="flex flex-col">
          <div className="flex place-items-center gap-2">
            <Text size="body-xs-default" variant="grey">
              {startedDate || new Date().toISOString().slice(0, 10)}
            </Text>
            <Text size="body-xs-default" variant="grey">
              -
            </Text>
            <Text size="body-xs-default" variant="grey">
              {completedDate || new Date().toISOString().slice(0, 10)}
            </Text>
          </div>
          <Text size="body-md-rare" variant="grey">
            {orderId}
          </Text>
        </section>
      </div>
      <div className="flex place-items-center gap-2">
        {filterOptions && (
          <section
            className="flex place-items-center gap-2 border border-grey-200 py-3 bg-white px-2 rounded"
            id="filter"
          >
            <Text variant="lynch-400" size="body-base-default">
              Status:
            </Text>
            <select className="outline-none text-base text-grey-800">
              {filterOptions.map((filter, index) => (
                <option value={filter} key={index} onSelect={onFilterSelect}>
                  {filter}
                </option>
              ))}
            </select>
          </section>
        )}
        {/* print section  */}

        {!isNewOrder && orderDetails && (
          <div
            className="flex place-items-center gap-4 border border-primary-blue py-3 bg-white px-2 cursor-pointer rounded"
            id="export"
            onClick={handlePrint}
          >
            <Icon icon="material-symbols:download" color="#2275FC" />
            <Text variant="primary-blue" size="body-base-default">
              Download Invoice
              <div className="hidden print:block">
                <PrintableOrderReceipt
                  ref={contentRef}
                  order={orderDetails as any}
                />
              </div>
            </Text>
          </div>
        )}
      </div>
    </section>
  );
};
