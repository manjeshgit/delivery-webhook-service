const { Queue } = require('bullmq');

const queue = new Queue('deliveryQueue', {
  connection: { host: '127.0.0.1', port: 6379 }
});

async function enqueueDeliveryJob(data) {
  await queue.add('delivery-update', data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 }
  });
}

module.exports = { enqueueDeliveryJob };