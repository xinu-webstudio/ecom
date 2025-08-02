import { Icon } from '@iconify/react/dist/iconify.js';
import { Text } from '../Text';
import { filterActions } from '@/store/globalFilterStore';
import { memo, useEffect, useState } from 'react';

interface tableHeaderPropTypes {
  onFilterClick?: () => void;
  onSearchChange?: (value: string) => void;
  showButton?: boolean;
  buttonAction?: () => void;
  showDate?: boolean;
  showfilter?: boolean;
  buttonName?: string;
  filterKey?: string | string[];
  originalData?: any[];
  setFilteredData?: (data: any[]) => void;
  setPagination?: (prev: any) => void;
  placeHolder?: string;
  isNumeric?: boolean;
}

export const TableSearchHeader = memo(
  ({
    onFilterClick,
    onSearchChange,
    showButton = false,
    buttonAction,
    showDate,
    showfilter = true,
    buttonName,
    filterKey,
    originalData,
    setFilteredData,
    setPagination,
    placeHolder,
    isNumeric = false,
  }: tableHeaderPropTypes) => {
    const [searchTerm, setSearchTerm] = useState('');

    // Normalize single or multiple filter keys into an array
    const normalizeKeys = (key: string | string[] | undefined): string[] =>
      typeof key === 'string' ? [key] : (key ?? []);

    // Use a consistent filter ID for register/set
    const filterKeyId = 'search';

    const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchTerm(value);

      const keys = normalizeKeys(filterKey);

      if (keys.length && originalData && setFilteredData && setPagination) {
        // Just set the filter value (logic already registered)
        filterActions.setFilter(filterKeyId, value);
        const filtered = filterActions.applyFilters(originalData);
        setFilteredData(value ? filtered : originalData);
        setPagination((prev: any) => ({
          ...prev,
          currentPage: 1,
          limit: value ? 500 : 10,
        }));
      } else if (onSearchChange) {
        onSearchChange(value);
      }
    };

    // Register the filter logic once
    useEffect(() => {
      const keys = normalizeKeys(filterKey);
      if (!keys.length) return;

      filterActions.registerFilter(filterKeyId, (item, val) => {
        if (!val) return true;

        return keys.some((key) => {
          const itemValue = item?.[key];
          if (isNumeric) {
            const searchValue = Number(val);
            const numericItem = Number(itemValue);
            return (
              !isNaN(searchValue) &&
              !isNaN(numericItem) &&
              numericItem === searchValue
            );
          } else {
            return String(itemValue ?? '')
              .toLowerCase()
              .includes(val.toLowerCase());
          }
        });
      });
    }, [filterKey, isNumeric]);

    return (
      <form
        className="flex place-items-center justify-between p-4 border-b border-grey-100 gap-6"
        onSubmit={(e) => e.preventDefault()}
      >
        <section className="flex place-items-center gap-2 border border-border rounded py-2 px-4 w-full shadow-sm">
          <Icon icon="iconamoon:search-light" color="#8695AA" />
          <input
            type="text"
            className="outline-none text-lynch-400 text-sm w-full"
            placeholder={
              placeHolder ??
              (isNumeric ? 'Search exact number...' : 'Search...')
            }
            onChange={handleSearchInput}
            value={searchTerm}
          />
        </section>

        {showfilter && (
          <section
            className="flex border border-grey-200 shadow-sm bg-white place-items-center gap-1 px-4 py-2 rounded cursor-pointer"
            onClick={onFilterClick}
          >
            <Icon icon="fontisto:export" color="#B0B0B0" />
            <Text variant="grey-300" size="body-base-default">
              Filter
            </Text>
          </section>
        )}

        {showButton && (
          <section
            className={`flex border whitespace-nowrap border-grey-200 shadow-sm bg-[#2275FC] place-items-center gap-2 px-3 py-3 rounded cursor-pointer ${
              buttonName ? 'w-[12rem]' : ''
            }`}
            onClick={buttonAction}
          >
            <Icon
              icon="ic:baseline-plus"
              color="white"
              width="24"
              height="24"
            />
            <Text variant="white" size="body-base-default">
              {buttonName ?? 'Add'}
            </Text>
          </section>
        )}

        {showDate && (
          <section>
            <div className="w-fit md:h-[3rem] h-full md:gap-3 gap-2 flex justify-between items-center rounded">
              <button className="border-2 h-full px-2 rounded">
                <Icon icon="mingcute:left-line" width="20" height="20" />
              </button>
              <button className="flex justify-center items-center w-[14rem] border-2 h-full gap-2 px-3 rounded">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: '2-digit',
                })}
                <Icon icon="mingcute:down-line" width="20" height="20" />
              </button>
              <button className="border-2 h-full px-2 rounded">
                <Icon icon="mingcute:right-line" width="20" height="20" />
              </button>
            </div>
          </section>
        )}
      </form>
    );
  }
);
