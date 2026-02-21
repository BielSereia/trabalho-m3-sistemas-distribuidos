// LAMBDA LISTAR

import { DynamoDBClient, ScanCommand } from "@aws-sdk/client-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";

const client = new DynamoDBClient({});

export const handler = async () => {
  let items = [];
  let ExclusiveStartKey = undefined;

  do {
    const resp = await client.send(
      new ScanCommand({
        TableName: "tasks",
        ExclusiveStartKey,
      })
    );

    const batch = resp.Items?.map((i) => unmarshall(i)) || [];
    items = items.concat(batch);

    ExclusiveStartKey = resp.LastEvaluatedKey;
  } while (ExclusiveStartKey);

  return items;
};

// LAMBADA CRIAR

import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient();

export const handler = async (event) => {
  const params = {
    TableName: "tasks",
    Item: {
      tasks: { S: event.tasks },
      titulo: { S: event.titulo },
      descricao: { S: event.descricao },
      data: { S: event.data }
    }
  };

  await client.send(new PutItemCommand(params));

  return {
    statusCode: 200,
    body: "OK"
  };
};

// LAMBDA APAGAR

import { DynamoDBClient, DeleteItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall } from "@aws-sdk/util-dynamodb";

const client = new DynamoDBClient({});

export const handler = async (event) => {
  const { tasks } = event;

  const cmd = new DeleteItemCommand({
    TableName: "tasks",
    Key: marshall({ tasks }),
    ReturnValues: "ALL_OLD",
  });

  const out = await client.send(cmd);
  return out.Attributes;
};

// LAMBDA UPDATE

import { DynamoDBClient, UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall } from "@aws-sdk/util-dynamodb";

const client = new DynamoDBClient({});

export const handler = async (event) => {
  const { tasks, ...data } = event;

  const updateParts = Object.keys(data)
    .map((k, i) => `#f${i} = :v${i}`)
    .join(", ");

  const exprNames = {};
  const exprValues = {};
  Object.keys(data).forEach((k, i) => {
    exprNames[`#f${i}`] = k;
    exprValues[`:v${i}`] = data[k];
  });

  const cmd = new UpdateItemCommand({
    TableName: "tasks",
    Key: marshall({ tasks }),
    UpdateExpression: `SET ${updateParts}`,
    ExpressionAttributeNames: exprNames,
    ExpressionAttributeValues: marshall(exprValues),
    ReturnValues: "ALL_NEW",
  });

  const out = await client.send(cmd);
  return out.Attributes;
};

console.log('olá');
