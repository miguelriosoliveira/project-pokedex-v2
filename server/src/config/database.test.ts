import { createFakeDb } from '../utils/tests';
import { db } from './database';

describe('db', () => {
	it('connects and disconnects from MongoDB', async () => {
		const fakeDb = await createFakeDb();

		const instance = await db.connect(fakeDb.getUri());
		await db.disconnect();

		expect(instance.connection.readyState).toBe(0);
		await fakeDb.stop();
	});
});
