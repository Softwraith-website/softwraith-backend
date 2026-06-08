export const validate = (schema) => (req, res, next) => {
  const errors = [];

  for (const [field, rules] of Object.entries(schema)) {
    const value = req.body[field];

    if (rules.required && (!value || (typeof value === "string" && !value.trim()))) {
      errors.push(`${rules.label || field} is required`);
      continue;
    }

    if (value && rules.minLength && String(value).length < rules.minLength) {
      errors.push(`${rules.label || field} must be at least ${rules.minLength} characters`);
    }

    if (value && rules.maxLength && String(value).length > rules.maxLength) {
      errors.push(`${rules.label || field} must be at most ${rules.maxLength} characters`);
    }

    if (value && rules.pattern && !rules.pattern.test(String(value))) {
      errors.push(rules.patternMessage || `${rules.label || field} is invalid`);
    }

    if (value !== undefined && rules.isNumber) {
      const num = Number(value);
      if (isNaN(num)) errors.push(`${rules.label || field} must be a number`);
      if (rules.min !== undefined && num < rules.min) errors.push(`${rules.label || field} must be at least ${rules.min}`);
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: errors[0], errors });
  }

  next();
};

export const emailPattern = /^\S+@\S+\.\S+$/;
