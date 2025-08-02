import { BrandWise } from '@/components';
import { useSalesReportContext } from '@/contexts/useSalesReport';

export const BrandWisePage = () => {
  const { brandWiseData } = useSalesReportContext();

  return <BrandWise brandWise={brandWiseData?.brandWise} />;
};
