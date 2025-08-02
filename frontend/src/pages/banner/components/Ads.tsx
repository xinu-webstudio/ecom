import { IBanner } from '@/(___types)';
import { Modal, Table, Text } from '@/components';
import { TableSkeletonLoader } from '@/components/shared';
import ImageModal from '@/components/shared/ImageModal';
import { AddAds } from '@/components/ui/banner/AddAds';
import { useOutsideClick } from '@/hooks/UseOutsideClick';
import { useDeleteBanner } from '@/server-action/api/banner';
import { useGetBanners } from '@/server-action/api/expense-category';
import { useEffect, useState } from 'react';

export const Ads = () => {
  const [attribute, setAddAttribute] = useState(false);

  const [bannerDatas, setBannerData] = useState<IBanner[]>([]);
  const [selectedImage, setSelectedImage] = useState('');
  const { mutateAsync: deleteBanner } = useDeleteBanner();

  const { data: bannerData, isLoading } = useGetBanners();

  useEffect(() => {
    if (bannerData) {
      const filter = bannerData?.getAllBanners?.filter(
        (data) => data?.type == 'ads'
      );
      setBannerData(filter);
    }
  }, [bannerData]);

  const [selectedData, setSelectedData] = useState({} as IBanner | null);

  const ref = useOutsideClick(() => setAddAttribute(false));

  const handleDelete = async (row: any) => {
    await deleteBanner({ id: row?._id });
  };

  const columns = [
    { key: 'title', header: 'Title', width: '200px' },
    { key: 'description', header: 'Description', width: '200px' },
    {
      key: 'timer',
      header: 'Timer',
      render: (_: any, row: any) => <div>{row.timer} second</div>,
    },

    {
      key: 'image',
      header: 'Web Image',
      width: '200px',
      render: (_: any, banner: any) => (
        <div className="flex place-items-center gap-2">
          <img
            src={`https://api-bhansa.webstudiomatrix.com/${banner.image}`}
            className="w-20 h-16"
            alt="banner image"
            onClick={() =>
              setSelectedImage(
                `https://api-bhansa.webstudiomatrix.com/${banner.image}`
              )
            }
          />
        </div>
      ),
    },
    {
      key: 'image',
      header: 'Mobile Image',
      width: '200px',
      render: (_: any, banner: any) => (
        <div className="flex place-items-center gap-2">
          <img
            src={`https://api-bhansa.webstudiomatrix.com/${banner.mobImage}`}
            className="w-20 h-16"
            alt="banner image"
            onClick={() =>
              setSelectedImage(
                `https://api-bhansa.webstudiomatrix.com/${banner.mobImage}`
              )
            }
          />
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white">
      {bannerDatas?.length < 1 && (
        <section
          className="flex place-items-end justify-end p-4 border-b shadow-sm border-grey-100 gap-6"
          id="search-filter"
        >
          <section
            className="flex shadow-sm bg-primary-blue place-items-end gap-1 px-4 py-3 rounded cursor-pointer md:w-[12rem]"
            id="filter"
            onClick={() => {
              setAddAttribute(true);
              setSelectedData(null);
            }}
          >
            {/* <Icon icon="si:add-line" color="#fff" fontSize={28} /> */}
            <Text variant="white" size="body-base-default">
              Add Advertisement
            </Text>
          </section>
        </section>
      )}
      {isLoading ? (
        <TableSkeletonLoader />
      ) : (
        <Table
          data={bannerDatas ?? []}
          columns={columns}
          showAction={true}
          showEdit
          editRow={(row) => {
            setSelectedData(row);
            setAddAttribute(true);
          }}
          showDelete
          deleteRow={(row) => handleDelete(row)}
        />
      )}
      {attribute && (
        <Modal ref={ref} classname="w-[35%]">
          <AddAds
            editData={selectedData}
            onClose={() => setAddAttribute(false)}
          />
        </Modal>
      )}
      {selectedImage && (
        <ImageModal
          selectedImage={selectedImage}
          onClose={() => setSelectedImage('')}
        />
      )}
    </div>
  );
};
