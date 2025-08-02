import {companyModel} from "../../models/company.model";
const resolvers = {
    Query: {
       getCompany: async() => {
           return companyModel.findOne({})
       }
    },
};

export default resolvers;