import {
  HeaderOptions,
  Table,
  TableSearchHeader,
  TitleBreadCrumb,
  ViewWithFilter,
  GridView,
} from '../../shared';
import {
  FrontendRoutes,
  ProductManagementBasicSetup,
} from '../../../constants';
import { memo, useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { IProduct } from '@/(___types)';
import {
  useDeleteProduct,
  useUpdateProduct,
} from '@/server-action/api/product';
import { useProductListContext } from '@/contexts/useProductList';
import { NormalProductFilter } from '@/components/shared/filterComponents/NormalProductFilter';

export const ProductList = memo(() => {
  const [selectedView, setSelectedView] = useState('list');
  const { mutateAsync: deleteProduct } = useDeleteProduct();
  const { mutateAsync: updateProduct } = useUpdateProduct();
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentScrollPercentage, setContentScrollPercentage] = useState(0);

  const handleDelete = async (row: any) => {
    await deleteProduct({ id: row?._id });
    setAccumulatedProducts((prev) => prev.filter((p) => p._id !== row?._id));
  };

  const {
    column,
    products,
    pageDetails,
    isFetching,
    setPaginationDetails,
    setNewProductData,
    originalProducts,
  } = useProductListContext();

  const nav = useNavigate();
  const [showFilter, setShowFilter] = useState(false);
  const [showBackToTop, _] = useState(false);

  // Keep track of all accumulated products
  const [accumulatedProducts, setAccumulatedProducts] = useState<IProduct[]>(
    []
  );
  useEffect(() => {
    if (products && products.length > 0 && pageDetails.currentPage > 1) {
      setAccumulatedProducts((prev) => {
        const existingIds = new Set(prev.map((p) => p._id));
        const newProducts = products.filter((p) => !existingIds.has(p._id));

        if (newProducts.length === 0) return prev;
        return [...prev, ...newProducts];
      });
    } else {
      setAccumulatedProducts(products ?? []);
    }
  }, [products, pageDetails.currentPage]);

  const observerRef = useRef<HTMLDivElement | null>(null);

  const observerCallback = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];

      if (
        target.isIntersecting &&
        !isFetching &&
        accumulatedProducts.length < (pageDetails.totalCount || 0)
      ) {
        setPaginationDetails((prev) => {
          if (
            prev.currentPage >=
            Math.ceil((pageDetails.totalCount || 0) / prev.limit)
          ) {
            return prev; // Prevent exceeding total pages
          }
          return { ...prev, currentPage: prev.currentPage + 1 };
        });
      }
    },
    [
      isFetching,
      pageDetails.totalCount,
      accumulatedProducts.length,
      setPaginationDetails,
    ]
  );

  // Track content scroll position
  useEffect(() => {
    const contentElement = contentRef.current;
    if (!contentElement) return;

    const handleContentScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = contentElement;
      const percentage = (scrollTop / (scrollHeight - clientHeight)) * 100;
      setContentScrollPercentage(Math.min(percentage, 100));
    };

    contentElement.addEventListener('scroll', handleContentScroll);
    return () => {
      contentElement.removeEventListener('scroll', handleContentScroll);
    };
  }, []);

  useEffect(() => {
    if (!observerRef.current) return;

    const observer = new IntersectionObserver(observerCallback, {
      root: null,
      rootMargin: '200px', // Increase margin to trigger earlier
      threshold: 0.1,
    });

    observer.observe(observerRef.current);

    return () => {
      observer.disconnect();
    };
  }, [observerCallback]);

  const displayProducts = accumulatedProducts;

  const activeToggle = async (row: any) => {
    try {
      const status = !row?.isActive;
      const formData = new FormData();
      formData.append('isActive', status.toString());
      await updateProduct({
        id: row?._id,
        productData: formData,
      });
    } catch (error) {}
  };

  const handleSearchChange = (value: string) => {
    setPaginationDetails((prev) => ({
      ...prev,
      currentPage: 1, // Reset to first page
      limit: 10000,
    }));

    if (!value) {
      setAccumulatedProducts(originalProducts ?? []);
      return;
    }

    const filteredOrderList = (originalProducts ?? []).filter((filterOrder) =>
      filterOrder?.name?.toLowerCase().includes(value.toLowerCase())
    );

    setAccumulatedProducts(filteredOrderList);
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const scrollContentToTop = () => {
    if (contentRef.current) {
      contentRef.current.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  };

  // Add custom scrollbar styles
  useEffect(() => {
    // Add custom scrollbar styles to head
    const styleElement = document.createElement('style');
    styleElement.textContent = `
      .product-list-content {
        position: relative;
        max-height: 70vh;
        overflow-y: auto;
        scrollbar-width: none; /* Firefox */
        -ms-overflow-style: none; /* IE and Edge */
      }

      .product-list-content::-webkit-scrollbar {
        display: flex; /* Chrome, Safari, Opera */
      }

      .custom-scrollbar-track {
        position: absolute;
        right: 0;
        top: 0;
        bottom: 0;
        width: 8px;
        background-color: #f1f1f1;
        border-radius: 4px;
        z-index: 10;
      }

      .custom-scrollbar-thumb {
        position: absolute;
        width: 8px;
        background-color: #888;
        border-radius: 4px;
        cursor: pointer;
        transition: background-color 0.2s;
      }

      .custom-scrollbar-thumb:hover {
        background-color: #555;
      }
    `;
    document.head.appendChild(styleElement);

    return () => {
      // Clean up when component unmounts
      document.head.removeChild(styleElement);
    };
  }, []);

  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        breadcrumbData={ProductManagementBasicSetup().productListbreadcrumbData}
        title="Product List"
      />

      <section className="flex place-items-center justify-between">
        <ViewWithFilter
          selectedView={selectedView}
          setSelectedView={setSelectedView}
        />

        <HeaderOptions
          secondButtonIcon="ic:baseline-plus"
          secondButtonTitle="Add Product"
          onSecondButtonOnClick={() => nav(FrontendRoutes.ADDPRODUCT)}
          showSecondButton={true}
          secondButtonBGColor="primary-blue"
        />
      </section>

      <section className="bg-white rounded-lg shadow-sm relative">
        <TableSearchHeader
          onFilterClick={() => setShowFilter((prev) => !prev)}
          onSearchChange={handleSearchChange}
          placeHolder="Search by product name"
        />
        {showFilter && (
          <NormalProductFilter
            originalProducts={originalProducts ?? []}
            setNewProductData={setNewProductData}
            setPaginationDetails={setPaginationDetails}
          />
        )}

        <div className="product-list-content relative" ref={contentRef}>
          {selectedView === 'list' ? (
            <div className="mt-4 m-auto pr-8">
              <Table
                columns={column as any}
                data={displayProducts ?? []}
                showAction
                showView
                showToggle
                showEdit
                showDelete
                onToggle={(row) => activeToggle(row)}
                editRow={(row) =>
                  nav(`${FrontendRoutes.ADDPRODUCT}/${row?._id}`)
                }
                viewRow={(row) =>
                  nav(`${FrontendRoutes.VIEWPRODUCT}/${row?._id}`)
                }
                deleteRow={handleDelete}
              />
            </div>
          ) : (
            <div className="pr-8">
              <GridView products={displayProducts} />
            </div>
          )}

          {/* Loading Indicator for Infinite Scroll */}
          <div ref={observerRef} className="text-center p-4">
            {!isFetching &&
              accumulatedProducts.length < (pageDetails.totalCount || 0) && (
                <span className="text-gray-500">Scroll to load more</span>
              )}
            {accumulatedProducts.length >= (pageDetails.totalCount || 0) && (
              <span className="text-gray-500">
                Total Products: {products && pageDetails.totalCount}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Back to Top Button for content */}
      {contentScrollPercentage > 20 && (
        <button
          onClick={scrollContentToTop}
          className="absolute top-1/2 right-10 bg-primary-blue text-white p-2 rounded-full shadow-lg hover:bg-blue-700 transition-all z-50 flex items-center justify-center"
          aria-label="Back to top of content"
          style={{ transform: 'translateY(-50%)' }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 15l7-7 7 7"
            />
          </svg>
        </button>
      )}

      {/* Back to Top Button for page */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 bg-primary-blue text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-all z-50 flex items-center justify-center"
          aria-label="Back to top"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 15l7-7 7 7"
            />
          </svg>
        </button>
      )}
    </div>
  );
});
