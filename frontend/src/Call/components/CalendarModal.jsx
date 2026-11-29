import React, { useState } from "react";
import { Modal, Button, Group, Text } from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import "./CalendarModal.css";
import { setDateFilter } from "../../features/callPlayer/callPlayerSlice";
import DatePicker from 'react-datepicker';
import { useDispatch } from 'react-redux'
import { subDays } from 'date-fns'
import 'react-datepicker/dist/react-datepicker.css';

const DEFAULT_ARCHIVE_DAYS = 30;

function CalendarModal(props) {
  const parsedDays = parseInt(props.archive !== undefined ? props.archive : process.env.REACT_APP_ARCHIVE_DAYS, 10);
  const archiveDays = parsedDays > 0 ? parsedDays : DEFAULT_ARCHIVE_DAYS;
  const [startDate, setStartDate] = useState(new Date());
  const dispatch = useDispatch()
  const onClose = props.onClose;

  const handleDateChange = (date) => {
    setStartDate(date);
  }

  const handleClose = () => onClose(false);
  const handleDone = (onClose) => {
    dispatch(setDateFilter(startDate.getTime()));
    onClose(true);
  }




  return (

    <Modal
      opened={!!props.open}
      onClose={handleClose}
      size="md"
      title={<Text fw={700} fz="xl">Select a Date & Time</Text>}
      closeButtonProps={{ "aria-label": "Close" }}
    >
      <DatePicker
        selected={startDate}
        onChange={handleDateChange}
        maxDate={new Date()}
        minDate={subDays(new Date(), archiveDays)}
        showTimeSelect
        timeFormat="HH:mm"
        timeIntervals={15}
        dateFormat="LLL"
        inline
      />
      <Group justify="flex-end" mt="lg">
        <Button onClick={() => handleDone(onClose)} leftSection={<IconCheck size={16} aria-hidden />}>
          Done
        </Button>
      </Group>
    </Modal>

  )
}


export default CalendarModal;
