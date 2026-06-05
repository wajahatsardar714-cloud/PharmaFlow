const Shipment = require('../models/Shipment');
const Inventory = require('../models/Inventory');
const BatchLot = require('../models/BatchLot');
const { sendError, sendSuccess } = require('../utils/response');

exports.getOverview = async (req, res) => {
    try {
        const isAdmin = req.user.role === 'Regulator/Admin';
        const orgFilter = isAdmin ? {} : { orgId: req.user.orgId };
        const shipmentFilter = isAdmin
            ? {}
            : { $or: [{ fromOrgId: req.user.orgId }, { toOrgId: req.user.orgId }] };

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const [shipments, inventory, batches, shipmentsByStatus, shipmentsTrend, inventoryByOrg] = await Promise.all([
            Shipment.countDocuments(shipmentFilter),
            Inventory.countDocuments(orgFilter),
            BatchLot.countDocuments(isAdmin ? {} : { manufacturerOrgId: req.user.orgId }),
            Shipment.aggregate([
                { $match: shipmentFilter },
                { $group: { _id: '$status', count: { $sum: 1 } } },
                { $sort: { _id: 1 } },
            ]),
            Shipment.aggregate([
                { $match: { ...shipmentFilter, createdAt: { $gte: sevenDaysAgo } } },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                        count: { $sum: 1 },
                    },
                },
                { $sort: { _id: 1 } },
            ]),
            isAdmin
                ? Inventory.aggregate([
                      {
                          $group: {
                              _id: '$orgId',
                              itemCount: { $sum: 1 },
                              quantityOnHand: { $sum: '$quantityOnHand' },
                          },
                      },
                      { $sort: { quantityOnHand: -1 } },
                      { $limit: 5 },
                      {
                          $lookup: {
                              from: 'organizations',
                              localField: '_id',
                              foreignField: '_id',
                              as: 'org',
                          },
                      },
                      { $unwind: { path: '$org', preserveNullAndEmptyArrays: true } },
                      {
                          $project: {
                              _id: 0,
                              orgId: '$_id',
                              orgName: { $ifNull: ['$org.name', 'Unknown'] },
                              itemCount: 1,
                              quantityOnHand: 1,
                          },
                      },
                  ])
                : Promise.resolve([]),
        ]);

        return sendSuccess(res, 200, {
            shipments,
            inventoryItems: inventory,
            batches,
            shipmentsByStatus,
            shipmentsTrend,
            inventoryByOrg,
        });
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
