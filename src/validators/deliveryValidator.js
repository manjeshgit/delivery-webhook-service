const Joi = require('joi');

const schema = Joi.object({
  delivery_id: Joi.string().required(),
  status: Joi.string().valid(
    'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed'
  ).required(),
  timestamp: Joi.string().isoDate().required()
});

function validatePayload(data) {
  return schema.validate(data);
}

module.exports = { validatePayload };