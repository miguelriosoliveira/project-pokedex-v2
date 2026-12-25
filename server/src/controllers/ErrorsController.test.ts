import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { AppError } from '../errors';

import { ErrorController } from './ErrorsController';

function createResponse() {
	return {
		status: vi.fn().mockReturnThis(),
		json: vi.fn().mockReturnThis(),
		sendStatus: vi.fn().mockReturnThis(),
	} as unknown as Response;
}

describe('ErrorController', () => {
	const request = {} as Request;
	const next = vi.fn() as NextFunction;

	it('serializes application errors', () => {
		const response = createResponse();

		ErrorController.handle(
			new AppError({ code: StatusCodes.NOT_FOUND, message: 'Missing' }),
			request,
			response,
			next,
		);

		expect(response.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
		expect(response.json).toHaveBeenCalledWith({ error: 'Missing' });
	});

	it('hides unknown errors', () => {
		const response = createResponse();

		ErrorController.handle(new Error('secret'), request, response, next);

		expect(response.sendStatus).toHaveBeenCalledWith(StatusCodes.INTERNAL_SERVER_ERROR);
	});
});
