import {gql} from "apollo-server-express"
export default  gql`
    type WeeklyCashFlow {
        startDate: String!
        endDate: String!
        totalSales: Float!
        totalExpenses: Float!
        netCashFlow: Float!
    }
    extend type Query {
        getWeeklyCashFlow(startDate: String, endDate: String): WeeklyCashFlow!
    }
`
