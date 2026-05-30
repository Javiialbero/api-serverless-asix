'use strict';

const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
} = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');

const client = new DynamoDBClient({});
const dynamo = DynamoDBDocumentClient.from(client);
const TABLE = process.env.DYNAMODB_TABLE;

// ─── Helpers ────────────────────────────────────────────────────────────────

const response = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  },
  body: JSON.stringify(body),
});

// ─── /login  POST ────────────────────────────────────────────────────────────

module.exports.login = async (event) => {
  console.log('LOGIN event:', JSON.stringify(event));

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return response(400, { error: 'JSON invàlid al cos de la petició' });
  }

  const { username, password } = body;

  if (!username || !password) {
    return response(400, { error: 'Calen username i password' });
  }

  // Autenticació simulada — en producció validar contra BD o IdP
  const MOCK_USERS = {
    admin: 'admin123',
    alumne: 'asix2024',
  };

  if (MOCK_USERS[username] && MOCK_USERS[username] === password) {
    const token = `mock-jwt-${uuidv4()}`;
    console.log(`LOGIN ok per a l'usuari: ${username}`);
    return response(200, {
      message: 'Login correcte',
      token,
      user: { username, role: username === 'admin' ? 'admin' : 'user' },
    });
  }

  console.warn(`LOGIN fallat per a l'usuari: ${username}`);
  return response(401, { error: 'Credencials incorrectes' });
};

// ─── /users  GET ─────────────────────────────────────────────────────────────

module.exports.users = async (event) => {
  console.log('USERS event:', JSON.stringify(event));

  try {
    const result = await dynamo.send(new ScanCommand({ TableName: TABLE }));
    console.log(`Usuaris recuperats: ${result.Items.length}`);
    return response(200, {
      users: result.Items,
      count: result.Items.length,
    });
  } catch (err) {
    console.error('Error DynamoDB:', err);
    return response(500, { error: 'Error en consultar la base de dades' });
  }
};

// ─── /health  GET ────────────────────────────────────────────────────────────

module.exports.health = async (event) => {
  console.log('HEALTH check');
  return response(200, {
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: process.env.AWS_LAMBDA_FUNCTION_NAME || 'local',
    stage: process.env.STAGE || 'dev',
  });
};
