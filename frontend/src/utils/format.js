export const money = (value) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 })
        .format(Number(value) || 0);

export const count = (value) => new Intl.NumberFormat("en-IN").format(Number(value) || 0);

export const dateTime = (value) =>
    new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

// Must match backend/utils/stockStatus.js
export const stockStatus = ({ quantity, reorderLevel }) => {
    if (quantity === 0) return "out";
    return quantity <= reorderLevel ? "low" : "in";
};
