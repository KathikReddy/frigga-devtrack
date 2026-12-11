const { validationResult } = require('express-validator');

function validate(rules) {
  return async function validateRequest(req, res, next) {
    await Promise.all(rules.map((rule) => rule.run(req)));
    const result = validationResult(req);

    if (!result.isEmpty()) {
      return res.status(400).json({
        error: {
          message: 'Request validation failed.',
          details: result.array().map(({ path, msg, location }) => ({
            field: path,
            location,
            message: msg,
          })),
        },
      });
    }

    return next();
  };
}

module.exports = validate;
