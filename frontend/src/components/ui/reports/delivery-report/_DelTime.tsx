import { useDeliveryReport } from '@/server-action/api/deliveryreport';
import { Table } from '../../../shared';
import { Icon } from '@iconify/react/dist/iconify.js';

const columns = [
  {
    key: 'deliveryPerson',
    header: 'Delivery Person',
    width: '250px',
    render: (_: any, deliveryReport: any) => (
      <div className="flex items-center gap-2">
        {deliveryReport?.image ? (
          <img
            src={`https://api-bhansa.webstudiomatrix.com/${deliveryReport?.image}`}
            className="w-8 h-8 rounded-full"
            alt="Person"
          />
        ) : (
          <Icon icon={'arcticons:joyride-superapp'} className="text-3xl" />
        )}

        <section className="flex flex-col">
          <span className="text-black font-medium">
            {deliveryReport?.deliveryPerson}
          </span>
          {/* <span className="text-gray-500 text-sm">
            ID: {deliveryReport?.id}
          </span> */}
        </section>
      </div>
    ),
  },
  {
    key: 'averageTimeTaken',
    header: 'Average Time Taken',
    width: '150px',
    render: (_: any, deliveryReport: any) => {
      let hours = Math.floor(deliveryReport?.averageTimeTakenHours);
      let minutes = Math.round(
        (deliveryReport?.averageTimeTakenHours - hours) * 60
      );

      if (minutes === 60) {
        hours += 1;
        minutes = 0;
      }

      return <span>{hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`}</span>;
    },
  },

  {
    key: 'totalDeliveries',
    header: 'Total Deliveries',
    width: '150px',
    render: (_: any, deliveryReport: any) => (
      <span>{deliveryReport?.totalDeliveries}</span>
    ),
  },
  {
    key: 'lateDeliveries',
    header: 'Late Deliveries',
    width: '150px',
    render: (_: any, deliveryReport: any) => (
      <span>{deliveryReport?.lateDeliveries}</span>
    ),
  },
  {
    key: 'onTimePercentage',
    header: 'On-Time Percentage',
    width: '150px',
    render: (_: any, deliveryReport: any) => (
      <span>{(deliveryReport?.onTimePercentage).toFixed(2)}</span>
    ),
  },
];

interface propTypes {
  deliveryReport: any;
}

export const DelTime = ({ deliveryReport }: propTypes) => {
  
  console.log(deliveryReport, 'dee');

  return (
    <div>
      <Table data={deliveryReport} columns={columns} showAction={false} />
    </div>
  );
};
