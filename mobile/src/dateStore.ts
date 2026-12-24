let selectedDate: string | null = null;

export function setGlobalSelectedDate(date: string | null) {
  selectedDate = date;
}

export function getGlobalSelectedDate() {
  return selectedDate;
}
