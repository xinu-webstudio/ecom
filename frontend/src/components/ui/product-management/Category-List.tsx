import {
  Table,
  SideModal,
  TitleBreadCrumb,
  TableSearchHeader,
  TableSkeletonLoader,
  Loader,
  HeaderOptions,
} from '../../shared';
import { AddCategory } from './Add-Category';
import {
  useDeleteCategory,
  useUpdateCategory,
} from '@/server-action/api/category';
import { useCategoryList } from '@/contexts/useCategoryList';
import { ProductManagementBasicSetup } from '@/constants';
import { useState } from 'react';
import { toast } from 'react-toastify';

export const CateogryList = () => {
  const {
    categoryDetails,
    setCategoryDetails,
    categoryDetail,
    setCategoryDetail,
    isLoading,
    isFetching,
    column,
    setShowModal,
    showModal,
    setSelectedSubCategoryName,
  } = useCategoryList();
  const { mutateAsync: deleteCategory, isPending: deletePending } =
    useDeleteCategory();

  const { mutateAsync: updateCategory } = useUpdateCategory();

  const [searchTerm, setSearchTerm] = useState('');

  const handleDelete = async (row: any) => {
    const res = await deleteCategory({ id: row?._id });
    if (res.data?.success) {
    }
  };

  const activeToggle = async (row: any) => {
    try {
      const status = !row?.isActive;
      const formData = new FormData();
      formData.append('isActive', status.toString());

      const res = await updateCategory({
        id: row?._id,
        categoryData: formData,
      });

      if (res?.data?.success) {
        toast.success('Category updated successfully');
      }
    } catch (error) {}
  };

  // Filter categories based on search term
  const filteredCategories = categoryDetails?.filter(
    (category) =>
      category.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle search input change
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      {deletePending && <Loader titleName="Deleting Category" />}
      <TitleBreadCrumb
        breadcrumbData={
          ProductManagementBasicSetup().cateogryListBreadcrumbData
        }
        title="Category List"
      />
      <HeaderOptions
        filterTitle="Sort By"
        secondButtonIcon="ic:baseline-plus"
        secondButtonTitle="Add Category"
        secondButtonBGColor="primary-blue"
        showSecondButton
        onSecondButtonOnClick={() => {
          setCategoryDetail(null);
          setShowModal((prev) => !prev);
          setSelectedSubCategoryName(null);
        }}
      />
      {isLoading || isFetching ? (
        <TableSkeletonLoader />
      ) : (
        <section className="bg-white rounded-lg shadow-sm" id="table-search">
          <TableSearchHeader
            showfilter={false}
            onSearchChange={handleSearchChange}
          />

          <div className="mt-4 w-[98%] m-auto">
            <Table
              columns={column}
              data={filteredCategories || []}
              showEdit
              showToggle
              showDelete
              deleteRow={(row) => handleDelete(row)}
              editRow={(row) => {
                setShowModal(true);
                setCategoryDetail(row);
              }}
              onToggle={activeToggle}
            />
          </div>
        </section>
      )}
      <SideModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedSubCategoryName(null);
        }}
      >
        <AddCategory
          category={categoryDetail}
          setShowModal={setShowModal}
          setCategoryDetails={setCategoryDetails}
        />
      </SideModal>
    </div>
  );
};
