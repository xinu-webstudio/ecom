import { _User } from '@/(___types)';
import { Loader, Text } from '@/components/shared';
import ImageModal from '@/components/shared/ImageModal';
import { useUpdateOtherUser } from '@/server-action/api/user';
import { Icon } from '@iconify/react/dist/iconify.js';
import { useState } from 'react';

interface _deliveryPersonDetailPropTypes {
  user?: Partial<_User>;
  showAction?: boolean;
  onclose?: () => void;
}

export const DeliveryPersonDetails = ({
  user,
  showAction = false,
  onclose,
}: _deliveryPersonDetailPropTypes) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { mutateAsync: updateuser, isPending } = useUpdateOtherUser();

  const handleVerify = async (isVerfied: boolean) => {
    await updateuser({
      userData: {
        isVerified: isVerfied,
      },
      userId: user?._id ?? '',
    });
  };

  if (isPending) {
    return <Loader titleName="Updating..." />;
  }

  return (
    <div className="flex flex-col ">
      <section className="flex place-items-center justify-between px-10 pt-10 pb-7">
        <Text size="body-lg-rare">Delivery Person Details</Text>
        <Icon icon="basil:cross-solid" fontSize={24} onClick={onclose} />
      </section>

      <section
        className={`flex flex-col gap-6 ${showAction ? 'h-[520px]' : ''} overflow-scroll`}
      >
        <div id="general-details" className="flex flex-col gap-3">
          <section className="flex py-2 px-10 bg-grey-100">
            <Text uppercase size="body-base-lg" variant="grey-400">
              general details
            </Text>
          </section>

          <section className="flex flex-col px-10 gap-3">
            <div className="flex flex-col gap-2  border-b border-grey-100  pb-3">
              <Text size="body-base-lg" variant="grey-400">
                Full Name
              </Text>
              <Text size="body-base-rare" variant="fade-black" capitalize>
                {user?.name}
              </Text>
            </div>

            <div className="flex flex-col gap-2  border-b border-grey-100  pb-3">
              <Text size="body-base-lg" variant="grey-400">
                Phone Number
              </Text>
              <Text size="body-base-rare" variant="fade-black">
                {user?.phone}
              </Text>
            </div>

            <div className="flex flex-col gap-2  border-b border-grey-100  pb-3">
              <Text size="body-base-lg" variant="grey-400">
                Email
              </Text>
              <Text size="body-base-rare" variant="fade-black">
                {user?.email}
              </Text>
            </div>

            <div className="flex flex-col gap-2   ">
              <Text size="body-base-lg" variant="grey-400">
                Address
              </Text>
              <Text size="body-base-rare" variant="fade-black">
                {user?.address}
              </Text>
            </div>

            <div className="flex flex-col gap-2 ">
              <Text size="body-base-lg" variant="grey-400">
                Gender
              </Text>
              <Text size="body-base-rare" variant="fade-black">
                {user?.gender}
              </Text>
            </div>
            <div className="flex flex-col gap-2    ">
              <Text size="body-base-lg" variant="grey-400">
                Vehicle Number
              </Text>
              <Text size="body-base-rare" variant="fade-black">
                {user?.vehicle?.number}
              </Text>
            </div>

            <div className="flex flex-col gap-2    ">
              <Text size="body-base-lg" variant="grey-400">
                Start Date
              </Text>
              <Text size="body-base-rare" variant="fade-black">
                {new Date(user?.joinDate ?? '').toString()}
              </Text>
            </div>
          </section>
        </div>

        <div id="account-details" className="flex flex-col gap-3">
          <section className="flex py-2 px-10 bg-grey-100">
            <Text uppercase size="body-base-lg" variant="grey-400">
              account details
            </Text>
          </section>

          <section className="px-10">
            <div className="flex flex-col gap-2   border-b border-grey-100  pb-3">
              <Text size="body-base-lg" variant="grey-400">
                User account
              </Text>
              <Text size="body-base-rare" variant="fade-black">
                {user?.email}
              </Text>
            </div>
          </section>
        </div>
        {user?.license?.length ? (
          <div id="document-details" className="flex flex-col gap-3">
            <section className="flex py-2 px-10 bg-grey-100">
              <Text uppercase size="body-base-lg" variant="grey-400">
                License
              </Text>
            </section>

            <section className="flex gap-2 px-10 ">
              <img
                src={`https://api-bhansa.webstudiomatrix.com${user?.license}`}
                alt="lis"
                className="w-[100px] h-[100px] object-contain"
                onClick={() =>
                  setSelectedImage(
                    `https://api-bhansa.webstudiomatrix.com${user?.license}`
                  )
                }
              />
            </section>
          </div>
        ) : (
          ''
        )}

        {user?.billBook?.length ? (
          <div id="document-details" className="flex flex-col gap-3">
            <section className="flex py-2 px-10 bg-grey-100">
              <Text uppercase size="body-base-lg" variant="grey-400">
                BillBook
              </Text>
            </section>

            <section className="flex gap-2 px-10 ">
              {user?.billBook?.map((image, index) => (
                <div key={index}>
                  <img
                    src={`https://api-bhansa.webstudiomatrix.com${image}`}
                    alt="citzenship"
                    className="w-[100px] h-[100px] object-contain"
                    onClick={() =>
                      setSelectedImage(
                        `https://api-bhansa.webstudiomatrix.com${image}`
                      )
                    }
                  />
                </div>
              ))}
            </section>
          </div>
        ) : (
          ''
        )}
      </section>

      {showAction && (
        <section className="flex place-items-center justify-between px-10 py-3 gap-4">
          <button
            onClick={() => handleVerify(false)}
            className="border flex place-items-center gap-1 border-red p-2 text-red rounded w-full justify-center"
          >
            Reject
            <Icon icon="basil:cross-solid" color="red" fontSize={24} />
          </button>
          <button
            onClick={() => handleVerify(true)}
            className="bg-primary-blue flex place-items-center justify-center gap-1 p-2 rounded text-white w-full"
          >
            Approve
            <Icon icon="mdi:tick" color="white" fontSize={24} />
          </button>
        </section>
      )}

      {selectedImage && (
        <ImageModal
          selectedImage={selectedImage}
          onClose={() => setSelectedImage(null)}
          varient="sidemodel"
        />
      )}
    </div>
  );
};
