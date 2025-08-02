import {
  HeaderOptions,
  TableSearchHeader,
  TitleBreadCrumb,
} from '@/components';
import { InventoryManagementBaiscSetup } from '@/constants/(inventory-management)/InventoryManagementBaiscSetup';
import { useState } from 'react';
import AddPurchase from './AddPurchase';
// import AddPurchaseReturn from './AddPurchaseReturn';
import { _Purchase } from './_Purchase';
import { _PurchaseReturn } from './_PurchaseReturn';
import { Modal } from '@/components/shared/PurchaseModal';
import { useGetPurchase } from '@/server-action/api/purchase';
import { DynamicTabs } from '../../transaction/Transaction';
import { useGetAllPurchaseReturn } from '@/server-action/api/purchaseReturn';

export const Purchases = () => {
  const [showModal, setShowModal] = useState(false);

  const { data: purchaseData } = useGetPurchase();

  const { data: returnPurchase } = useGetAllPurchaseReturn();

  const [searchTerm, setSearchTerm] = useState('');
  const filteredSearchPurchase = purchaseData?.getAllPurchases?.filter(
    (purchaseData) =>
      purchaseData?.supplier?.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      purchaseData?.products?.some((product: any) =>
        product?.product?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  const filteredSearchReturnPurchase = returnPurchase?.purchaseReturns?.filter(
    (purchaseData) =>
      purchaseData?.supplier?.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      purchaseData?.products?.some((product: any) =>
        product?.product?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const [tab, setSelectedTab] = useState('purchase');

  const tabOptions = [
    {
      label: 'Purchase',
      value: 'purchase',
      icon: 'carbon:purchase',
    },
    {
      label: 'Purchase Return',
      value: 'return',
      icon: 'icon-park-outline:return',
    },
  ];

  return (
    <div className="flex flex-col pl-7 pr-8 gap-3" id="parent">
      <TitleBreadCrumb
        breadcrumbData={InventoryManagementBaiscSetup().purchaseManagementData}
        title="Purchase"
      />

      <HeaderOptions
        // filterOptions={FilterOptions}
        showSecondButton
        filterTitle="Sort By"
        secondButtonIcon="ic:baseline-plus"
        secondButtonTitle={'Add Purchase'}
        onSecondButtonOnClick={() => setShowModal((prev) => !prev)}
        secondButtonBGColor={tab === 'purchase' ? 'primary-blue' : 'red'}
      />

      <DynamicTabs
        tabOptions={tabOptions}
        value={tab}
        handleTabChange={(tab: any) => setSelectedTab(tab)}
      />

      {tab === 'purchase' && (
        <section className="bg-white rounded-lg shadow-sm " id="table-search">
          <TableSearchHeader
            showfilter={false}
            onSearchChange={handleSearchChange}
            placeHolder="Search by supplier name..."
          />

          <_Purchase purchaseData={filteredSearchPurchase} />
        </section>
      )}

      {tab === 'return' && (
        <section className="bg-white rounded-lg shadow-sm " id="table-search">
          <TableSearchHeader
            showfilter={false}
            onSearchChange={handleSearchChange}
            placeHolder="Search by supplier name..."
          />

          <_PurchaseReturn purchaseReturnData={filteredSearchReturnPurchase} />
        </section>
      )}

      {/* <SideModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      ></SideModal> */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        classname="w-[60%] h-[90%] overflow-y-scroll"
      >
        <AddPurchase setIsOpen={() => setShowModal(false)} />
      </Modal>

      {/* <Modal
        isOpen={showReturnModal}
        onClose={() => setShowReturnModal(false)}
        classname="w-[60%] h-[90%] overflow-y-scroll"
      >
        <AddPurchaseReturn setIsOpen={() => setShowReturnModal(false)} />
      </Modal> */}
    </div>
  );
};
