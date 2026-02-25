import axios from 'axios';

describe('Coach API', () => {
    let createdCoachId: string;

    describe('POST /api/admin/coach', () => {
        it('should create a new coach', async () => {
            const coach = {
                firstName: 'John',
                lastName: 'Doe',
            };

            const res = await axios.post('/api/admin/coach', coach);

            expect(res.status).toBe(201);
            expect(res.data).toMatchObject(coach);
            expect(res.data._id).toBeDefined();

            createdCoachId = res.data._id;
        });

        it('should fail to create coach without firstName', async () => {
            const coach = {
                lastName: 'Doe',
            };

            await expect(axios.post('/api/admin/coach', coach)).rejects.toMatchObject({
                response: { status: 400 },
            });
        });

        it('should fail to create coach without lastName', async () => {
            const coach = {
                firstName: 'John',
            };

            await expect(axios.post('/api/admin/coach', coach)).rejects.toMatchObject({
                response: { status: 400 },
            });
        });
    });

    describe('GET /api/admin/coach', () => {
        it('should return all coaches', async () => {
            const res = await axios.get('/api/admin/coach');

            expect(res.status).toBe(200);
            expect(Array.isArray(res.data)).toBe(true);
            expect(res.data.length).toBeGreaterThan(0);
        });
    });

    describe('GET /api/public/coach', () => {
        it('should return all coaches (public)', async () => {
            const res = await axios.get('/api/public/coach');

            expect(res.status).toBe(200);
            expect(Array.isArray(res.data)).toBe(true);
        });
    });

    describe('GET /api/admin/coach/:id', () => {
        it('should return a coach by id', async () => {
            const res = await axios.get(`/api/admin/coach/${createdCoachId}`);

            expect(res.status).toBe(200);
            expect(res.data._id).toBe(createdCoachId);
            expect(res.data.firstName).toBe('John');
            expect(res.data.lastName).toBe('Doe');
        });

        it('should fail with invalid id', async () => {
            await expect(axios.get('/api/admin/coach/invalid-id')).rejects.toMatchObject({
                response: { status: 400 },
            });
        });
    });

    describe('PATCH /api/admin/coach/:id', () => {
        it('should update a coach', async () => {
            const update = {
                firstName: 'Jane',
            };

            const res = await axios.patch(`/api/admin/coach/${createdCoachId}`, update);

            expect(res.status).toBe(200);
            expect(res.data.firstName).toBe('Jane');
            expect(res.data.lastName).toBe('Doe');
        });

        it('should update multiple fields', async () => {
            const update = {
                firstName: 'Bob',
                lastName: 'Smith',
            };

            const res = await axios.patch(`/api/admin/coach/${createdCoachId}`, update);

            expect(res.status).toBe(200);
            expect(res.data.firstName).toBe('Bob');
            expect(res.data.lastName).toBe('Smith');
        });
    });

    describe('DELETE /api/admin/coach/:id', () => {
        it('should delete a coach', async () => {
            const res = await axios.delete(`/api/admin/coach/${createdCoachId}`);

            expect(res.status).toBe(200);
        });

        it('should verify coach is deleted', async () => {
            const res = await axios.get('/api/admin/coach');
            const deletedCoach = res.data.find((c: { _id: string }) => c._id === createdCoachId);

            expect(deletedCoach).toBeUndefined();
        });
    });
});
