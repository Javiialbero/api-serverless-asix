'use strict';

/**
 * seed.js — Afegeix usuaris de prova a la taula DynamoDB
 * Ús: node seed.js
 * Requereix: AWS credentials configurades i DYNAMODB_TABLE definida
 */

const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');

const client = new DynamoDBClient({ region: process.env.AWS_REGION || 'eu-west-1' });
const dynamo = DynamoDBDocumentClient.from(client);
const TABLE = process.env.DYNAMODB_TABLE;

if (!TABLE) {
  console.error('❌ Cal definir la variable DYNAMODB_TABLE');
  process.exit(1);
}

const usuaris = [
  { userId: uuidv4(), username: 'admin',  email: 'admin@example.com',  role: 'admin' },
  { userId: uuidv4(), username: 'alumne', email: 'alumne@example.com', role: 'user'  },
  { userId: uuidv4(), username: 'profe',  email: 'profe@example.com',  role: 'user'  },
];

(async () => {
  for (const user of usuaris) {
    await dynamo.send(new PutCommand({ TableName: TABLE, Item: user }));
    console.log(`✅ Inserit: ${user.username}`);
  }
  console.log('🎉 Seed completat!');
})();
