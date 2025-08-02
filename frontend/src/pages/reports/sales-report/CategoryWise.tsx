import { CategoryWise } from '@/components';
import { useSalesReportContext } from '@/contexts/useSalesReport';

export const CategoryWisePage = () => {
  const { categoryWiseSalesReport } = useSalesReportContext();

  return <CategoryWise categoryWise={categoryWiseSalesReport?.categoryWise} />;
};
