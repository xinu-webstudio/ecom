import { InputField, Table } from '@/components/shared';
import { useUpdateOtherUser } from '@/server-action/api/user';
import { Icon } from '@iconify/react/dist/iconify.js';
import { useForm } from '@tanstack/react-form';

const columns = [
  {
    key: 'orderId',
    header: 'Order ID',
    width: '150px',
    render: (_: any, order: any) => <span>{order?._id}</span>,
  },
  {
    key: 'amount',
    header: 'Amount (Rs)',
    width: '150px',
    render: (_: any, order: any) => <span>{order?.totalAmount}</span>,
  },
  {
    key: 'orderStatus',
    header: 'orderStatus',
    width: '150px',
    render: (_: any, OrdersListItem: any) => (
      <div
        className={`p-2 w-fit rounded-lg text-center bg-red-400 ${
          OrdersListItem.orderStatus === 'delivered'
            ? 'bg-fade-green text-parrot rounded'
            : OrdersListItem.orderStatus === 'pending'
              ? 'bg-grey-extra rounded text-grey-400'
              : 'bg-fade-orange rounded text-orange '
        }`}
      >
        {OrdersListItem.orderStatus}
      </div>
    ),
  },
];

const _SettleDeliveryDetail = ({
  editData,
  onClose,
}: {
  editData: any;
  onClose: () => void;
}) => {
  console.log(editData);
  const { mutateAsync: updateUser } = useUpdateOtherUser();

  const form = useForm({
    defaultValues: {
      cashReceived: '',
      comments: '',
    },

    onSubmit: async ({ value }) => {
      // const formData = new FormData();
      const handOverUpdated =
        Number(value.cashReceived) + Number(editData?.cashHandover ?? 0);

      const cashHandOver = handOverUpdated;
      const comments = value.comments;
      const formData = {
        cashHandover: cashHandOver,
        comments: comments,
      };

      if (editData) {
        await updateUser({ userData: formData, userId: editData?._id });
        onClose();
      }
    },
  });

  return (
    <div className="py-4 p-6">
      <div className="flex flex-row justify-between p-4 items-end ">
        <h1 className="text-2xl flex gap-2 items-end font-semibold">
          Settlement Details
        </h1>
        <div className="flex w-fit h-full justify-end items-end bg-black">
          <Icon
            className="absolute top-4 right-4"
            icon="basil:cross-outline"
            width="40"
            height="40"
            onClick={onClose}
          />
        </div>
      </div>
      <div className="flex flex-col p-6 gap-4">
        <div className="flex place-items-center gap-2">
          <img
            src="https://cdn.prod.website-files.com/6600e1eab90de089c2d9c9cd/662c092880a6d18c31995e13_66236537d4f46682e079b6ce_Casual%2520Portrait.webp"
            className="w-12 h-12 rounded-full"
            alt="Customer"
          />
          <section className="flex flex-col">
            <span className="text-fade-black text-base">{editData?.name}</span>
            <span className="text-lynch-400 text-base">
              ID: {editData?._id}
            </span>
          </section>
        </div>
        <div className="-p-2 border-b h-[250px] overflow-scroll">
          <Table
            showAction={false}
            showSelectAll={false}
            data={editData?.orders}
            columns={columns}
          />
        </div>

        <div className="bg-white rounded-lg p-6 max-w-md w-full">
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <label htmlFor="cash-collected" className="font-medium">
                Cash Collected:
              </label>
              <span className="text-gray-500">
                Rs. {editData?.cashCollected}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <label htmlFor="cash-handedover" className="font-medium">
                Cash Handedover:
              </label>
              <span className="text-gray-500">
                Rs. {editData?.cashHandover}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <label htmlFor="discrepancy" className="font-medium">
                Discrepancy:
              </label>
              <span className="text-gray-500">
                Rs. {editData?.cashCollected - editData?.cashHandover}
              </span>
            </div>

            <section>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  form.handleSubmit();
                }}
              >
                <form.Field name="cashReceived">
                  {(field) => (
                    <section>
                      <InputField
                        label="Cash Received"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        placeholder="Enter cash recieved"
                      />
                    </section>
                  )}
                </form.Field>

                <form.Field name="comments">
                  {(field) => (
                    <section>
                      <InputField
                        label="Comments"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        placeholder="Enter comments"
                      />
                    </section>
                  )}
                </form.Field>

                <button
                  type="submit"
                  className="p-2 bg-primary-blue mt-4 text-white rounded"
                >
                  Settle
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
export default _SettleDeliveryDetail;
