import { Order } from "../../models/order.model";
import { Expense } from "../../models/expense.model";

interface WeeklyCashFlow {
    startDate: string;
    endDate: string;
    totalSales: number;
    totalExpenses: number;
    netCashFlow: number;
}

const getLastWeekDates = () => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 7);

    // Reset time to start and end of day
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    return { startDate, endDate };
};

const getWeeklyCashFlow = async (startDate: Date, endDate: Date) => {
    // Get total sales for the week
    const salesResult = await Order.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate },
            },
        },
        {
            $group: {
                _id: null,
                totalSales: { $sum: "$billDetails.totalBill" },
            },
        },
    ]);

    // Get total expenses for the week with improved date handling
    const expenseResult = await Expense.aggregate([
        {
            $addFields: {
                parsedDate: {
                    $dateFromString: {
                        dateString: "$date",
                        onError: null // Return null for invalid dates instead of throwing error
                    }
                }
            }
        },
        {
            $match: {
                parsedDate: {
                    $ne: null, // Exclude documents with invalid dates
                    $gte: startDate,
                    $lte: endDate
                }
            }
        },
        {
            $group: {
                _id: null,
                totalExpenses: { $sum: "$amount" },
            },
        },
    ]);

    const totalSales = salesResult[0]?.totalSales || 0;
    const totalExpenses = expenseResult[0]?.totalExpenses || 0;
    const netCashFlow = totalSales - totalExpenses;

    return {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        totalSales,
        totalExpenses,
        netCashFlow
    };
};

const resolvers = {
    Query: {
        getWeeklyCashFlow: async (_: any, { startDate, endDate }: { startDate?: string; endDate?: string }) => {
            let start: Date;
            let end: Date;

            if (startDate && endDate) {
                start = new Date(startDate);
                end = new Date(endDate);
                // Set time to start and end of day
                start.setHours(0, 0, 0, 0);
                end.setHours(23, 59, 59, 999);
            } else {
                // Use last week if no dates provided
                const { startDate: lastWeekStart, endDate: lastWeekEnd } = getLastWeekDates();
                start = lastWeekStart;
                end = lastWeekEnd;
            }

            return getWeeklyCashFlow(start, end);
        },
    },
};

export default resolvers;