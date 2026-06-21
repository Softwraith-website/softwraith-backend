export class ApiResponse {
  constructor(statusCode, data, message = "Success") {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }
}

/**
 * Send a standardised success response.
 * @param {import('express').Response} res
 * @param {number} statusCode
 * @param {*} data
 * @param {string} message
 */
export const sendResponse = (res, statusCode, data, message = "Success") => {
  res.status(statusCode).json(new ApiResponse(statusCode, data, message));
};
