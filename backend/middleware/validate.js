export function requireFields(fields) {
  return (req, res, next) => {
    const body = req.body || {};
    const missing = fields.filter(
      (f) => body[f] === undefined || body[f] === null || body[f] === ''
    );

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(', ')}`,
      });
    }
    next();
  };
}

export function requirePositiveAmount(field = 'amount') {
  return (req, res, next) => {
    const value = Number(req.body?.[field]);
    if (Number.isNaN(value) || value <= 0) {
      return res.status(400).json({
        success: false,
        message: `${field} must be a positive number`,
      });
    }
    next();
  };
}
