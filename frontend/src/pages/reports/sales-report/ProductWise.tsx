import { ProductWise } from '@/components';
import { useSalesReportContext } from '@/contexts/useSalesReport';

export const ProductWisePage = () => {
  const { productWiseSalesReport } = useSalesReportContext();
  return (
    <ProductWise productWiseReport={productWiseSalesReport?.productWise} />
  );
};
