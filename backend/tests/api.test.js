import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { env } from '../src/config/env.js';

const uri = process.env.MONGO_TEST_URI;
env.jwtSecret ||= 'test-secret-test-secret-test-secret';

test('auth, CRUD, validation, ownership and stats', { skip: !uri && 'MONGO_TEST_URI not set' }, async (t) => {
  await mongoose.connect(uri);
  t.after(() => mongoose.disconnect());
  await mongoose.connection.dropDatabase();
  await mongoose.syncIndexes();

  const signup = async (email) => (await request(app).post('/api/auth/register').send({ name: 'Test', email, password: 'password123' }).expect(201)).body.data.token;
  const a = `Bearer ${await signup('a@test.com')}`;
  const b = `Bearer ${await signup('b@test.com')}`;
  await request(app).post('/api/auth/login').send({ email: 'a@test.com', password: 'password123' }).expect(200);
  await request(app).post('/api/auth/login').send({ email: 'a@test.com', password: 'wrongpass1' }).expect(401);
  await request(app).get('/api/monitors').expect(401);
  await request(app).post('/api/monitors').set('Authorization', a).send({ name: 'x', url: 'http://127.0.0.1' }).expect(400);

  const body = { name: 'Public DNS', url: 'http://8.8.8.8' };
  const id = (await request(app).post('/api/monitors').set('Authorization', a).send(body).expect(201)).body.data._id;
  await request(app).get(`/api/monitors/${id}`).set('Authorization', b).expect(404);
  await request(app).delete(`/api/monitors/${id}`).set('Authorization', b).expect(404);
  await request(app).put(`/api/monitors/${id}`).set('Authorization', a).send({ ...body, name: 'Renamed' }).expect(200);
  await request(app).patch(`/api/monitors/${id}/pause`).set('Authorization', a).expect(200);
  const stats = await request(app).get('/api/dashboard/stats').set('Authorization', a).expect(200);
  assert.equal(stats.body.data.total, 1);
  assert.equal(stats.body.data.active, 0);
  await request(app).delete(`/api/monitors/${id}`).set('Authorization', a).expect(200);
});
