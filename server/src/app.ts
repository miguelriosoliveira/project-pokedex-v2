import cors from 'cors';
import express from 'express';
import morgan from 'morgan';

import { TOTAL_ITEMS_HEADER } from './config/constants';
import { ErrorController } from './controllers';
import { routes } from './routes';

const allowedOrigins = new Set(['http://localhost:5173', 'https://project-pokedex.vercel.app']);

export const app = express();
app.disable('x-powered-by');
app.set('query parser', 'extended');
app.use(
	cors({
		origin: (origin, callback) => {
			callback(null, origin === undefined || allowedOrigins.has(origin));
		},
		exposedHeaders: TOTAL_ITEMS_HEADER,
	}),
);
app.use(morgan('dev'));
app.use(routes);
app.use(ErrorController.handle);
