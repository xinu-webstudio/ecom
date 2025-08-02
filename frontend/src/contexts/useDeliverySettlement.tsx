import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { _User } from '@/(___types)';
import { PaginationDetails } from './useNewOrders';
import { useFetchuserByRole } from '@/server-action/api/user';
import { useOutsideClick } from '@/hooks/UseOutsideClick';

interface DeliverySettlementContextType {
  customerDetails: _User[] | null;
  customerDetail: _User | null;
  setcustomerDetail: React.Dispatch<React.SetStateAction<_User | null>>;
  setcustomerDetails: React.Dispatch<React.SetStateAction<_User[] | null>>;
  _setpoints: boolean;
  _setaddpoints: React.Dispatch<React.SetStateAction<boolean>>;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  _assignRef: React.RefObject<HTMLDivElement>;
  openRef: React.RefObject<HTMLDivElement>;
  isLoading: boolean;
  isFetching: boolean;
  pageDetails: PaginationDetails;
  setPaginationDetails: React.Dispatch<React.SetStateAction<PaginationDetails>>;
}

const DeliverySettlementContext =
  createContext<DeliverySettlementContextType | null>(null);

export const DeliverySettlementContextProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [_setpoints, _setaddpoints] = useState(false);
  const [open, setOpen] = useState(false);
  const _assignRef = useOutsideClick(() => _setaddpoints(false));
  const openRef = useOutsideClick(() => setOpen(false));

  const [customerDetails, setcustomerDetails] = useState<_User[] | null>(null);

  const [customerDetail, setcustomerDetail] = useState<_User | null>(null);

  const [paginationDetails, setPaginationDetails] = useState<PaginationDetails>(
    {
      currentPage: 1,
      limit: 10,
    }
  );

  const {
    data: driverData,
    isFetching,
    isLoading,
  } = useFetchuserByRole(
    paginationDetails.currentPage,
    paginationDetails.limit,
    'driver'
  );

  const pageDetails = {
    currentPage: paginationDetails.currentPage,
    limit: paginationDetails.limit,
    totalCount: (driverData as any)?.getUsersByRole?.totalCount as number,
  };

  useEffect(() => {
    if (driverData && driverData?.getUsersByRole?.users?.length > 0) {
      setcustomerDetails(driverData?.getUsersByRole?.users);
    }
  }, [driverData]);

  return (
    <DeliverySettlementContext.Provider
      value={{
        isFetching,
        isLoading,
        customerDetail,
        customerDetails,
        pageDetails,
        setcustomerDetail,
        setcustomerDetails,
        setPaginationDetails,
        _assignRef,
        _setaddpoints,
        _setpoints,
        open,
        openRef,
        setOpen,
      }}
    >
      {children}
    </DeliverySettlementContext.Provider>
  );
};

export const useDeliverySettlementContext = () => {
  const context = useContext(DeliverySettlementContext);
  if (!context) {
    throw new Error(
      'Transaction verify must be used within a CategoryProvider'
    );
  }
  return context;
};
