import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Collaboration API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET /proyectos returns the project list', () => {
    return request(app.getHttpServer())
      .get('/proyectos')
      .expect(200)
      .expect(({ body }) => expect(Array.isArray(body)).toBe(true));
  });

  it('GET /etapas/mis-etapas requires a bearer token', () => {
    return request(app.getHttpServer())
      .get('/etapas/mis-etapas')
      .expect(401);
  });
});
