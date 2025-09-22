export function getFilterValueDisplay(filterValue) {
  if (filterValue === undefined || filterValue === null) return "";
  if (Object.prototype.hasOwnProperty.call(filterValue, "name"))
    return filterValue.name;
  return String(filterValue);
}

export const dateStringToUnix = (val) => {
  const year = String(val).substr(0,4);
  const month = String(val).substr(4);
  return new Date(year).setMonth(month)
}


