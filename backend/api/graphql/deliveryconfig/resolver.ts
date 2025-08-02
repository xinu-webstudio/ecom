import {distanceRate, flatRate, freeDelivery, minimumThreshold} from "../../models/delivery.model";

const resolvers = {
  Query: {
    getFlatRates: async () => {
      return flatRate.find().sort('-createdAt');;
    },
    getDistanceRates: async () => {
      return distanceRate.find().sort('-createdAt');;
    },
    getMinimumThresholds: async () => {
      return minimumThreshold.find().sort('-createdAt');;
    },
    getFreeDeliveryThresholds: async () => {
      return freeDelivery.find().sort('-createdAt');;
    },
  },
}
export default resolvers;