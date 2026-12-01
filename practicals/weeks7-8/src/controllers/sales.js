module.exports = function saleController(service) {
  return {
    record: (req, res) => res.status(201).json(service.record(req.body)),
    daily: (req, res) => res.json(service.daily(req.query.day)),
    customer: (req, res) => res.json(service.customer(req.params.phone)),
  };
};
