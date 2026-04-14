export const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'TZS',
});

export const stripHtml = (html: string): string => {
  return html.replace(/<[^>]*>?/gm, '');
};

export const truncate = (input: string, length: number): string => {
  if (input.length > length) {
    return input.substring(0, length) + '...';
  }
  return input;
};

export const getAverageRating = (
  ratings: Array<{rating: number}>,
): number => {
  if (!ratings.length) {
    return 0;
  }

  const average =
    ratings.reduce((total, next) => total + next.rating, 0) / ratings.length;

  return average || 0;
};

export const formatDate = (d: string | number | Date): string => {
  const date = new Date(d);
  let year = date.getFullYear();
  let month: string | number = date.getMonth() + 1;
  let dt: string | number = date.getDate();

  if (dt < 10) {
    dt = '0' + dt;
  }

  if (month < 10) {
    month = '0' + month;
  }

  return `${dt}/${month}/${year}`;
};

export const formatNumber = (
  value: number,
  decPlaces: number = 2,
  decSep: string = '.',
  thouSep: string = ',',
): string => {
  const absoluteDecPlaces = Math.abs(decPlaces);
  const fixedDecPlaces = Number.isNaN(absoluteDecPlaces)
    ? 2
    : absoluteDecPlaces;

  const number = Math.abs(Number(value) || 0);
  const sign = value < 0 ? '-' : '';
  const fixed = number.toFixed(fixedDecPlaces);
  const [integerPart, decimalPart] = fixed.split('.');

  const formattedInteger = integerPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    thouSep,
  );

  return (
    sign +
    formattedInteger +
    (fixedDecPlaces > 0 ? decSep + (decimalPart || '') : '')
  );
};