import {pointPerReferral, purchaseReward} from "../../models/reward.model";


const resolvers = {
    Query: {
        getPurchaseRewards: async () => {
            return purchaseReward.find();
        },
        getPointPerReferrals: async () => {
            return pointPerReferral.find();
        },
    },
};
export default resolvers;