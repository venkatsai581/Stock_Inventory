// One definition of stock status, used by product filters and the dashboard
const FILTERS = {
    out: { quantity: 0 },
    low: { quantity: { $gt: 0 }, $expr: { $lte: ["$quantity", "$reorderLevel"] } },
    in: { $expr: { $gt: ["$quantity", "$reorderLevel"] }, quantity: { $gt: 0 } }
};

module.exports = FILTERS;
