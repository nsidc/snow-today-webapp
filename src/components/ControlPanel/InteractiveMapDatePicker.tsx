import React, { useEffect, useMemo } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import DatePicker from 'react-date-picker';
import { superRegionCogDatesQueryAtom } from '@src/state/server/regionsIndex';
import { selectedSuperRegionIdAtom } from '@src/state/client/selectedSuperRegionId';
import { selectedMapDateAtomFamily } from '@src/state/client/selectedMapDate';
import { INTERACTIVE_MAP_ROW_ID } from '@src/constants/layout';

import 'react-date-picker/dist/DatePicker.css';
import 'react-calendar/dist/Calendar.css';
import '@src/style/MapDatePicker.css';

export const InteractiveMapDatePicker: React.FC = () => {
  const [selectedDate, setSelectedDate] = useAtom(selectedMapDateAtomFamily({row: INTERACTIVE_MAP_ROW_ID, col: 1}))

  const currentRegionId = useAtomValue(selectedSuperRegionIdAtom);
  const { data } = useAtomValue(superRegionCogDatesQueryAtom);

  const latestDate = useMemo(() => {
    if (!data?.dates || data.dates.length === 0) return null;
    const sortedDates = [...data.dates].sort();
    const latestDateStr = sortedDates[sortedDates.length - 1];
    const [year, month, day] = latestDateStr.split('-').map(Number);
    return new Date(year, month-1, day);
  }, [data]);

  const validDateSet = useMemo(() => new Set(data?.dates ?? []), [data]);

  useEffect(() => {
    if (latestDate && !selectedDate) {
      setSelectedDate(latestDate);
    }
  }, [latestDate, currentRegionId, selectedDate, setSelectedDate]);
  
  const isDateEnabled = ({ date }: { date: Date }) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return validDateSet.has(`${year}-${month}-${day}`);
  };

  type DatePickerPart = Date | null;
  type DatePickerValue = DatePickerPart | [DatePickerPart, DatePickerPart];

  const handleDateChange = (value: DatePickerValue) => {
    const targetDate: DatePickerPart = value instanceof Date ? value : Array.isArray(value) ? value[0] : null;

    if (targetDate && !isNaN(targetDate.getTime())) {
      const year = targetDate?.getFullYear();
      const month = String(targetDate?.getMonth() + 1).padStart(2, '0');
      const day = String(targetDate?.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      if (validDateSet.has(dateStr)) {
        setSelectedDate(targetDate);
        return;
      }
    }

    if (latestDate) {
      setSelectedDate(latestDate);
    }
  }

  const elementId = `date-select-interactive-map`;

  return (
    <div className={'MapDatePicker'}>
      <label htmlFor={elementId}>{'Date:'}</label>
      <DatePicker
        id={elementId}
        value={selectedDate}
        onChange={handleDateChange}
        calendarProps={{ tileDisabled: ({ date}) => !isDateEnabled({ date })}}
        clearIcon={null}
      />
    </div>
  );
};

export default InteractiveMapDatePicker;
