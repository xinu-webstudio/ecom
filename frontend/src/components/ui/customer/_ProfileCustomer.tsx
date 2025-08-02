import { DateFormatter } from '@/utils/DateFormatter';
import { Icon } from '@iconify/react/dist/iconify.js';

export const _ProfileCustomer = ({ customerData }: { customerData: any }) => {
  const profileinfo = [
    {
      id: customerData._id,
      title: customerData.name,
      email: customerData.email,
      phone: customerData.phone,
    },
  ];

  const dateFormatter = DateFormatter(customerData?.joinDate);
  console.log(customerData, 'info');

  return (
    <div className="w-full h-fit px-4 py-6 flex flex-col justify-start items-center bg-white rounded-lg shadow-sm">
      <div className="flex flex-col items-center h-[75%] w-full py-6 gap-4 border-b">
        <div className="relative">
          <div className="bg-black w-[15rem] h-[15rem] rounded-full overflow-hidden">
            {customerData?.image ? (
              <img
                src={`https://api-bhansa.webstudiomatrix.com/${customerData?.image}`}
                alt=""
                className=""
              />
            ) : (
              <img
                src="/avatar.png"
                alt="profile"
                className=" object-cover rounded-full "
              />
            )}
          </div>
          {/* <div className="absolute bottom-2 right-3 w-[3rem] h-[3rem] bg-[#377CF6] rounded-full flex place-items-center justify-center">
            <Icon
              icon={'ic:outline-edit-calendar'}
              color="white"
              fontSize={24}
            />
          </div> */}
        </div>
        {profileinfo.map((item) => (
          <div key={item.id} className="flex flex-col items-start">
            <h1 className="font-medium capitalize">{item.title}</h1>
            <p className="text-[#8695AA]">{item.email}</p>
            <p className="text-[#8695AA]">{item.phone}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-start h-[25%] w-full px-4 py-4 gap-4">
        <div>
          <h1 className="text-base font-medium">Last Order</h1>
          <p className="text-[#8695AA]">
            O-
            <span className="text-[#59D20D]">
              {customerData?.orders[
                customerData?.orders?.length - 1
              ]?._id?.slice(0, 5)}
            </span>{' '}
          </p>
        </div>

        <div>
          <h1 className="text-base font-medium">Registered on</h1>
          <p className="text-[#8695AA]">{dateFormatter?.toDateString()}</p>
        </div>
      </div>
    </div>
  );
};

export const AccountDetails = ({ customerData }: { customerData: any }) => {
  return (
    <div className="w-full h-fit p-6 mb-4 flex flex-col justify-start items-start bg-white rounded-lg shadow-sm gap-2">
      <h1 className="text-2xl font-bold">Account Details</h1>

      <div className="flex flex-col">
        <h1 className="text-base font-medium">Useremail</h1>
        <p className="text-base">{customerData.email}</p>
      </div>
    </div>
  );
};

export const Address = ({ customerData }: { customerData: any }) => {
  return (
    <div className="w-full h-fit p-6 flex flex-col justify-start items-start bg-white rounded-lg shadow-sm gap-2">
      <div className="flex flex-row justify-between items-center w-full">
        <h1 className="text-2xl font-bold">Address</h1>
        {/* <button className="text-[#2275FC] font-medium">New Address</button> */}
      </div>

      {!customerData?.addresses?.length ? (
        <div className="flex flex-col space-y-1 border-b py-2 w-full relative">
          {customerData?.address}
        </div>
      ) : (
        ''
      )}

      {customerData?.addresses?.length
        ? customerData?.addresses?.map((address: any, index: number) => (
            <div
              className="flex flex-col space-y-1 border-b py-4 w-full relative"
              key={index}
            >
              <h1 className="text-lg font-semibold capitalize">
                {address?.addressType} Address
              </h1>
              <h1 className="text-base">{customerData.address}</h1>
              <p className="text-base">
                {address?.streetAddress}, {address?.city}
                <span className="ml-1 text-sm font-thin">
                  Postal Code: {address?.postalCode}
                </span>
              </p>
              <Icon
                icon="mynaui:location"
                width="24"
                height="24"
                className="absolute right-0"
              />
            </div>
          ))
        : ''}
    </div>
  );
};
