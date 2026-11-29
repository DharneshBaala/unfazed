
import Client from "../models/Client.js";
import Session from "../models/Session.js";
import Payment from "../models/Payment.js";

export const getTherapistDashboard = async (req, res) => {
  try {
    const therapistId = req.user._id;
    const now = new Date();

    const [
      totalClients,
      totalSessions,
      upcomingSessions,
      earningsResult,
      activeClientsResult,
      revenueTrend,
      noShowResult,
    ] = await Promise.all([
      Client.countDocuments({
        therapist: therapistId,
      }),

      Session.countDocuments({
        therapist: therapistId,
      }),

      Session.countDocuments({
        therapist: therapistId,
        sessionDate: { $gte: now },
        status: { $in: ["pending", "confirmed", "rescheduled"] },
      }),

      Payment.aggregate([
        {
          $match: {
            therapist: therapistId,
            paymentStatus: "successful",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]),

      Client.aggregate([
        {
          $match: {
            therapist: therapistId,
            accountStatus: "active",
          },
        },
        {
          $count: "total",
        },
      ]),

      Payment.aggregate([
        {
          $match: {
            therapist: therapistId,
            paymentStatus: "successful",
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            revenue: { $sum: "$amount" },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
        {
          $project: {
            _id: 0,
            year: "$_id.year",
            month: "$_id.month",
            revenue: 1,
          },
        },
      ]),

      Session.aggregate([
        {
          $match: {
            therapist: therapistId,
            status: { $in: ["completed", "no-show"] },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            noShows: {
              $sum: {
                $cond: [{ $eq: ["$status", "no-show"] }, 1, 0],
              },
            },
          },
        },
        {
          $project: {
            _id: 0,
            total: 1,
            noShows: 1,
            noShowRate: {
              $cond: [
                { $gt: ["$total", 0] },
                {
                  $multiply: [
                    { $divide: ["$noShows", "$total"] },
                    100,
                  ],
                },
                0,
              ],
            },
          },
        },
      ]),
    ]);

    const totalEarnings = earningsResult[0]?.total || 0;
    const activeClients = activeClientsResult[0]?.total || 0;

    const noShowAnalytics = noShowResult[0] || {
      total: 0,
      noShows: 0,
      noShowRate: 0,
    };

    return res.status(200).json({
      success: true,
      dashboard: {
        totalClients,
        totalSessions,
        upcomingSessions,
        totalEarnings,
        activeClients,
        revenueTrend,
        noShowRate: Number(noShowAnalytics.noShowRate.toFixed(2)),
        totalNoShowEligibleSessions: noShowAnalytics.total,
        totalNoShows: noShowAnalytics.noShows,
      },
    });
  } catch (error) {
    console.error("Therapist dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load therapist dashboard",
    });
  }
};
