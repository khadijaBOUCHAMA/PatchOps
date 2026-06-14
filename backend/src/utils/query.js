const parseSort = (value) => (value ? String(value).split(",").join(" ") : "-createdAt");

export const buildQuery = (model, req, searchable = []) => {
  const {
    page = 1,
    limit = 20,
    sort,
    search,
    fields,
    ...filters
  } = req.query;

  const cleanFilters = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== "" && value !== undefined)
  );

  const mongoFilter = { ...cleanFilters };

  if (search && searchable.length) {
    mongoFilter.$or = searchable.map((field) => ({
      [field]: { $regex: search, $options: "i" }
    }));
  }

  const selectedFields = fields ? String(fields).split(",").join(" ") : undefined;
  const skip = (Number(page) - 1) * Number(limit);

  const query = model
    .find(mongoFilter)
    .select(selectedFields)
    .sort(parseSort(sort))
    .skip(skip)
    .limit(Number(limit));

  return { query, mongoFilter, page: Number(page), limit: Number(limit) };
};

export const paginatedResponse = async (model, req, searchable = []) => {
  const { query, mongoFilter, page, limit } = buildQuery(model, req, searchable);
  const [items, total] = await Promise.all([query, model.countDocuments(mongoFilter)]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1
    }
  };
};
