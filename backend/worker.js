import 'dotenv/config';
import {
  DeleteMessageCommand,
  ReceiveMessageCommand,
  SQSClient,
} from '@aws-sdk/client-sqs';
import { SendEmailCommand, SESv2Client } from '@aws-sdk/client-sesv2';
import prisma from './config/prisma.js';

const awsRegion = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'ap-south-1';
const sqs = new SQSClient({ region: awsRegion });
const ses = new SESv2Client({ region: awsRegion });

const pollWaitSeconds = 20;
const visibilityTimeoutSeconds = 110;
const reservationBatchSize = 250;
let isRunning = true;

const log = (event, details = {}) => {
  console.log(JSON.stringify({
    service: 'vastra-worker',
    event,
    timestamp: new Date().toISOString(),
    ...details,
  }));
};

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

const parseMessage = (message) => {
  try {
    return JSON.parse(message.Body || '{}');
  } catch {
    throw new Error('Queue message body must be valid JSON');
  }
};

export const releaseExpiredInventoryReservations = async () => {
  const now = new Date();
  const reservations = await prisma.inventoryReservation.findMany({
    where: {
      status: 'active',
      expiresAt: { lte: now },
    },
    select: {
      id: true,
      variantId: true,
      locationId: true,
      quantity: true,
    },
    orderBy: { expiresAt: 'asc' },
    take: reservationBatchSize,
  });

  let released = 0;
  let stockMismatches = 0;

  for (const reservation of reservations) {
    const result = await prisma.$transaction(async (tx) => {
      const currentReservation = await tx.inventoryReservation.findFirst({
        where: {
          id: reservation.id,
          status: 'active',
          expiresAt: { lte: now },
        },
        select: {
          id: true,
          variantId: true,
          locationId: true,
          quantity: true,
        },
      });

      if (!currentReservation) return { released: false, stockMismatch: false };

      let stockMismatch = false;
      if (currentReservation.locationId) {
        const stockUpdate = await tx.inventoryStock.updateMany({
          where: {
            variantId: currentReservation.variantId,
            locationId: currentReservation.locationId,
            reserved: { gte: currentReservation.quantity },
          },
          data: {
            reserved: { decrement: currentReservation.quantity },
          },
        });

        stockMismatch = stockUpdate.count !== 1;
      }

      await tx.inventoryReservation.update({
        where: { id: currentReservation.id },
        data: {
          status: 'expired',
          releasedAt: now,
        },
      });

      return { released: true, stockMismatch };
    });

    if (result.released) released += 1;
    if (result.stockMismatch) {
      stockMismatches += 1;
      log('inventory.reservation.stock_mismatch', {
        reservationId: reservation.id,
        variantId: reservation.variantId,
        locationId: reservation.locationId,
      });
    }
  }

  log('inventory.reservation.cleanup.completed', {
    scanned: reservations.length,
    released,
    stockMismatches,
  });
};

const sendEmail = async ({ from, to, subject, text, html, replyTo = [] }) => {
  if (!from || !to || !subject || (!text && !html)) {
    throw new Error('email.send requires from, to, subject, and text or html');
  }

  await ses.send(
    new SendEmailCommand({
      FromEmailAddress: from,
      Destination: { ToAddresses: Array.isArray(to) ? to : [to] },
      ReplyToAddresses: Array.isArray(replyTo) ? replyTo : [replyTo],
      Content: {
        Simple: {
          Subject: { Data: subject, Charset: 'UTF-8' },
          Body: {
            ...(text ? { Text: { Data: text, Charset: 'UTF-8' } } : {}),
            ...(html ? { Html: { Data: html, Charset: 'UTF-8' } } : {}),
          },
        },
      },
    })
  );
};

const processOrderEvent = async (event) => {
  switch (event.type) {
    case 'inventory.reservation.cleanup':
      await releaseExpiredInventoryReservations();
      return;
    default:
      throw new Error(`Unsupported order event type: ${event.type || 'missing'}`);
  }
};

const processEmailEvent = async (event) => {
  if (event.type !== 'email.send') {
    throw new Error(`Unsupported email event type: ${event.type || 'missing'}`);
  }

  await sendEmail(event);
  log('email.sent', { recipients: Array.isArray(event.to) ? event.to.length : 1 });
};

const pollQueue = async ({ name, queueUrl, processEvent }) => {
  while (isRunning) {
    try {
      const response = await sqs.send(
        new ReceiveMessageCommand({
          QueueUrl: queueUrl,
          MaxNumberOfMessages: 10,
          WaitTimeSeconds: pollWaitSeconds,
          VisibilityTimeout: visibilityTimeoutSeconds,
          AttributeNames: ['ApproximateReceiveCount'],
        })
      );

      for (const message of response.Messages || []) {
        try {
          const event = parseMessage(message);
          await processEvent(event);
          await sqs.send(
            new DeleteMessageCommand({
              QueueUrl: queueUrl,
              ReceiptHandle: message.ReceiptHandle,
            })
          );
          log('queue.message.processed', {
            queue: name,
            messageId: message.MessageId,
            type: event.type,
          });
        } catch (error) {
          log('queue.message.failed', {
            queue: name,
            messageId: message.MessageId,
            error: error.message,
          });
        }
      }
    } catch (error) {
      log('queue.poll.failed', { queue: name, error: error.message });
      await wait(5000);
    }
  }
};

const shutdown = (signal) => {
  log('worker.shutdown.requested', { signal });
  isRunning = false;
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

const queues = [
  {
    name: 'order-events',
    queueUrl: process.env.ORDER_EVENTS_QUEUE_URL,
    processEvent: processOrderEvent,
  },
  {
    name: 'email',
    queueUrl: process.env.EMAIL_QUEUE_URL,
    processEvent: processEmailEvent,
  },
].filter(({ queueUrl }) => Boolean(queueUrl));

if (queues.length === 0) {
  throw new Error('No queue URLs configured. Set ORDER_EVENTS_QUEUE_URL or EMAIL_QUEUE_URL.');
}

log('worker.started', { region: awsRegion, queues: queues.map(({ name }) => name) });

await Promise.all(queues.map(pollQueue));
await prisma.$disconnect();
