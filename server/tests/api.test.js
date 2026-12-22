const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');

let mongod;
let serviceId;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  await require('../models/Service').init();
}, 120000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  // clear collections
  const cols = await mongoose.connection.db.collections();
  for (const c of cols) await c.deleteMany({});
});

test('create service, get it, add cost entry, check dashboard', async () => {
  // create service with team missing (missing owner flag) and budget
  let res = await request(app).post('/api/services').send({
    name: 'EC2',
    provider: 'AWS',
    team: '',
    monthlyBudget: 1000,
  });
  expect(res.status).toBe(201);
  serviceId = res.body._id;

  // create service with team
  res = await request(app).post('/api/services').send({
    name: 'S3',
    provider: 'AWS',
    team: 'Storage',
    monthlyBudget: 100000,
  });
  expect(res.status).toBe(201);

  // add costs: EC2 months 1-4 (spike on month 4 since prev avg 1000, 4000>1300)
  res = await request(app).post('/api/costs').send({ serviceId, month: '2026-01', amount: 1000 });
  expect(res.status).toBe(201);
  res = await request(app).post('/api/costs').send({ serviceId, month: '2026-02', amount: 1000 });
  expect(res.status).toBe(201);
  res = await request(app).post('/api/costs').send({ serviceId, month: '2026-03', amount: 1000 });
  expect(res.status).toBe(201);
  res = await request(app).post('/api/costs').send({ serviceId, month: '2026-04', amount: 4000 });
  expect(res.status).toBe(201);

  // over budget: 4000 > 1000 for EC2
  // missing owner: EC2 team is empty

  // GET /api/costs
  res = await request(app).get('/api/costs');
  expect(res.status).toBe(200);
  expect(res.body.length).toBe(4);

  // dashboard for month 2026-04
  res = await request(app).get('/api/dashboard?month=2026-04');
  expect(res.status).toBe(200);
  expect(res.body.totalSpend).toBe(4000);
  expect(res.body.totalBudget).toBe(101000);

  // check EC2 flags
  const ec2 = res.body.services.find((s) => s.service.name === 'EC2');
  expect(ec2.spike).toBe(true);
  expect(ec2.overBudget).toBe(true);
  expect(ec2.missingOwner).toBe(true);

  // S3 no flags
  const s3 = res.body.services.find((s) => s.service.name === 'S3');
  expect(s3.spike).toBe(false);
  expect(s3.overBudget).toBe(false);
  expect(s3.missingOwner).toBe(false);
});

test('unique service names are case-insensitive', async () => {
  let res = await request(app).post('/api/services').send({
    name: 'EC2',
    provider: 'AWS',
    monthlyBudget: 1000,
  });
  expect(res.status).toBe(201);
  res = await request(app).post('/api/services').send({
    name: 'ec2',
    provider: 'AWS',
    monthlyBudget: 1000,
  });
  expect(res.status).toBe(400);
});
