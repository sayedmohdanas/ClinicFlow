const { Op } = require("sequelize");

class MasterService {
  constructor(models) {
    this.models = models;
    this.entityModelMap = {
      'consultation-services': this.models.ConsultationService,
      'lab-tests': this.models.LabTestMaster,
      'medicines': this.models.Medicine,
      'procedures': this.models.ProcedureMaster
    };
  }

  getModel(entity) {
    const model = this.entityModelMap[entity];
    if (!model) throw new Error("Invalid master entity");
    return model;
  }

  async getAll(entity, filters = {}) {
    const Model = this.getModel(entity);
    const where = {};
    
    if (filters.active !== undefined) {
      where.active = filters.active === 'true' || filters.active === true;
    }
    
    if (filters.search) {
      const searchConditions = [];
      if (entity === 'medicines') {
        searchConditions.push(
          { name: { [Op.iLike]: `%${filters.search}%` } },
          { generic_name: { [Op.iLike]: `%${filters.search}%` } },
          { manufacturer_name: { [Op.iLike]: `%${filters.search}%` } }
        );
      } else if (entity === 'lab-tests') {
        searchConditions.push(
          { name: { [Op.iLike]: `%${filters.search}%` } },
          { code: { [Op.iLike]: `%${filters.search}%` } }
        );
      } else {
        searchConditions.push({ name: { [Op.iLike]: `%${filters.search}%` } });
      }
      where[Op.or] = searchConditions;
    }

    return await Model.findAll({
      where,
      order: [['display_order', 'ASC'], ['name', 'ASC']]
    });
  }

  async getById(entity, id) {
    const Model = this.getModel(entity);
    const record = await Model.findByPk(id);
    if (!record) throw new Error("Record not found");
    return record;
  }

  async create(entity, data, userId) {
    const Model = this.getModel(entity);
    return await Model.create({ ...data, created_by: userId });
  }

  async update(entity, id, data, userId) {
    const Model = this.getModel(entity);
    const record = await Model.findByPk(id);
    if (!record) throw new Error("Record not found");
    return await record.update({ ...data, updated_by: userId });
  }

  async updateStatus(entity, id, active, userId) {
    const Model = this.getModel(entity);
    const record = await Model.findByPk(id);
    if (!record) throw new Error("Record not found");
    return await record.update({ active, updated_by: userId });
  }

  async reorder(entity, items, userId) {
    const Model = this.getModel(entity);
    const transaction = await this.models.ConsultationService.sequelize.transaction();
    try {
      for (const item of items) {
        await Model.update(
          { display_order: item.display_order, updated_by: userId },
          { where: { id: item.id }, transaction }
        );
      }
      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }
}

module.exports = MasterService;
