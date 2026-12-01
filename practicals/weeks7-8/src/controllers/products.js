module.exports = function productController(service) {
  return {
    list: (req, res) => res.json(service.list(req.query.low === 'true')),
    get: (req, res) => res.json(service.get(Number(req.params.id))),
    update: (req, res) => res.json(service.update(Number(req.params.id), req.body)),
    create: (req, res) => res.status(201).json(service.create(req.body)),
  };
};
