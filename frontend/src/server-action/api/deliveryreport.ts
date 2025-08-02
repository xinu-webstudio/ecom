import { graphqlClient, gql } from '../utils/GraphQlGateway';
import { useQuery } from '@tanstack/react-query';

const deliveryReport = gql`
  query GetAllDeliveryReports {
    getAllDeliveryReports {
      totalDeliveries
      lateDeliveries
      deliveryPerson
      image
      onTimePercentage
      averageTimeTakenHours
    }
  }
`;

export const useDeliveryReport = () => {
  return useQuery({
    queryKey: [deliveryReport],
    queryFn: async () => {
      const res = await graphqlClient<{ getAllDeliveryReports: any }>(
        deliveryReport
      );
      return res.getAllDeliveryReports;
    },
  });
};
