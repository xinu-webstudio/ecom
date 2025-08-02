import { Request } from 'express';

type CustomRequest = Request & {
	id?: string;
	file?: any;
}
