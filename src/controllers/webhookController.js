const { enqueueDeliveryJob } = require('../queues/deliveryQueue');
const { validatePayload } = require('../validators/deliveryValidator');
const logger = require('../utils/logger');

async function handleDeliveryWebhook(req, res) {
    const start = Date.now();

    try {
        const { error, value } = validatePayload(req.body);

        if (error) {
            logger.info({
                delivery_id: req.body?.delivery_id || null,
                status: req.body?.status || null,
                courier_id: req.headers['x-courier-id'] || null,
                outcome: 'invalid',
                processing_time_ms: Date.now() - start
            });

            return res.status(400).json({
                error: 'VALIDATION_ERROR',
                details: error.details
            });
        }

        await enqueueDeliveryJob({
            ...value,
            courier_id: req.headers['x-courier-id']
        });

        res.status(200).json({ received: true });

        logger.info({
            event: 'delivery_webhook',
            delivery_id: value.delivery_id,
            status: value.status,
            courier_id: req.headers['x-courier-id'],
            outcome: 'success',
            processing_time_ms: Date.now() - start
        });

    } catch (err) {
        logger.error({ error: err.message });

        res.status(500).json({ error: 'INTERNAL_ERROR' });
    }
}

module.exports = { handleDeliveryWebhook };