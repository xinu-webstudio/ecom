import { TransactionVerifyProvider } from '@/contexts/useTransactionVerify';
import { TransactionVerify } from '../../components/ui/transaction/TransactionVerify';

export const TransactionVerifyPage = () => {
  return (
    <TransactionVerifyProvider>
      <TransactionVerify />
    </TransactionVerifyProvider>
  );
};
