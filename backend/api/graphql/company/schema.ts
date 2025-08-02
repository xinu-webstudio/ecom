import {gql} from "apollo-server-express"
export default  gql`
    type Company {
        _id:ID
        name: String,
        email: String,
        phone: String,
        logo: String,
        bankQr: [String],
        activeDiscount:String
    }
    extend type Query {
        getCompany: Company
    }
`
