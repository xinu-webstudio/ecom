import { useParams } from 'react-router-dom';
import { CustomerList } from '../../../components';

export const CustomerViewPage = () => {
  const { customer_id } = useParams();

  console.log(customer_id);
  return <CustomerList />;
};
