import { IProduct } from '@/(___types)';
import { forwardRef, useEffect, useState } from 'react';

interface customProps {
  value: string;
  name: string;
}

interface props {
  setOption: React.Dispatch<React.SetStateAction<boolean>>;
  departureDetail: string;
  setDepartureDetail?: React.Dispatch<React.SetStateAction<string>>;
  data?: IProduct[] | customProps[];
  index?: number;
  handleProductSelection?: (selctedProduct: IProduct, index: number) => void;
  handleSupplierSelection?: (selectedDetails: any) => void;
}

const ShowData = forwardRef<HTMLDivElement, props>(
  (
    {
      data,
      setOption,
      departureDetail,
      setDepartureDetail,
      index,
      handleProductSelection,
      handleSupplierSelection,
    },
    ref
  ) => {
    const [optionList, setOptionList] = useState<(IProduct | customProps)[]>(
      data ?? []
    );

    useEffect(() => {
      const getData = data?.filter((detail) =>
        detail?.name
          ?.toLowerCase()
          .includes(departureDetail?.toLowerCase().trim())
      );
      setOptionList(getData ?? []);
    }, [departureDetail]);

    const selectPlace = (detail: IProduct | customProps) => {
      setOption(false);
      setDepartureDetail?.(detail?.name);

      handleProductSelection?.(detail as IProduct, index ?? 0);
      handleSupplierSelection?.(detail as customProps);
    };

    return (
      <div
        className="flex flex-col bg-white   max-h-96 overflow-scroll gap-5 p-8 rounded-lg"
        ref={ref}
        style={optionList.length <= 0 ? { display: 'none' } : {}}
      >
        {optionList.map((detail: any, index: number) => (
          <div
            className="flex gap-3 place-item-center cursor-pointer"
            key={index}
            onClick={() => selectPlace(detail)}
          >
            <div className="flex flex-col">
              <div className="flex font-semibold gap-2 text-black text-opacity-85">
                <article className="capitalize">{detail.name}</article>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }
);

export default ShowData;
