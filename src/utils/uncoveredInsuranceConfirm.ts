export const UNCOVERED_INSURANCE_ERROR_KEY = 'insurance.item.notInPriceList';

const getErrorData = (error: any) => {
  const data = error?.data ?? error?.error?.data ?? error;
  if (!data || typeof data !== 'object') {
    return {};
  }

  const properties =
    data.properties && typeof data.properties === 'object' ? data.properties : {};

  return { ...properties, ...data };
};

export const isUncoveredCashCancelled = (error: any): boolean => {
  return Boolean(getErrorData(error)?.userCancelledUncoveredCash);
};

/**
 * The server refused to bill an item that insurance does not cover until the user confirms it as
 * cash (409 insurance.item.notInPriceList); the same request is then sent again with
 * acceptUncoveredAsCash = true.
 */
export const requiresUncoveredCashConfirmation = (error: any): boolean => {
  const data = getErrorData(error);
  const errorKey = `error.${UNCOVERED_INSURANCE_ERROR_KEY}`;
  return (
    Boolean(data?.requiresConfirmation) || data?.messageKey === errorKey || data?.message === errorKey
  );
};

/** The items the server would bill as cash, with their cash price, to show in the confirmation. */
export const uncoveredCashItemsOf = (error: any): any[] => {
  const data = getErrorData(error);
  if (Array.isArray(data?.items) && data.items.length > 0) {
    return data.items;
  }
  return [{ warningMessage: data?.detail || data?.title || null, notCoveredReason: data?.notCoveredReason }];
};
