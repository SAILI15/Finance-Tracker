const ApiError = require('../utils/ApiError');

// Generic zod-validation middleware: pass a schema, get back Express middleware.
// On success, req.body is replaced with the parsed/coerced data.
module.exports = function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const message = result.error.issues.map((i) => i.message).join(', ');
      return next(new ApiError(400, message));
    }
    req.body = result.data;
    next();
  };
};
