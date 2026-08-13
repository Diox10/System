function getPagination(req) {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    return {
        page,
        limit,
        offset
    };
}

function getPagingData(rows, count, page, limit) {
    const totalItems = count;
    const totalPages = Math.ceil(totalItems / limit);

    return {
        totalItems,
        totalPages,
        currentPage: page,
        items: rows
    };
}

module.exports = {
    getPagination,
    getPagingData
};
