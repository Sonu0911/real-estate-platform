// src/middlewares/validate.js - Validation middleware
const ApiResponse = require('../utils/response');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false, // Sabhi errors dikhao
      stripUnknown: true, // Extra fields hata do
    });

    if (error) {
      const errors = error.details.map(detail => detail.message);
      return ApiResponse.error(res, errors.join(', '), 400);
    }

    next();
  };
};

module.exports = validate;