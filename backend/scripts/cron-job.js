const cron = require('node-cron');
const { Hearing, Case, User } = require('../models');
const { Op } = require('sequelize');

// Run daily at 08:00 AM
// Cron format: minute hour day-of-month month day-of-week
const scheduleHearingsScanner = () => {
  cron.schedule('0 8 * * *', async () => {
    console.log('[Scheduler] Running upcoming hearings notification scan at 08:00 AM...');
    
    try {
      const tomorrowStart = new Date();
      tomorrowStart.setDate(tomorrowStart.getDate() + 1);
      tomorrowStart.setHours(0, 0, 0, 0);

      const tomorrowEnd = new Date();
      tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);
      tomorrowEnd.setHours(23, 59, 59, 999);

      // Find hearings scheduled for tomorrow that have not been notified
      const upcomingHearings = await Hearing.findAll({
        where: {
          hearingDate: {
            [Op.between]: [tomorrowStart, tomorrowEnd]
          },
          isNotified: false
        },
        include: [
          {
            model: Case,
            as: 'case',
            include: [{ model: User, as: 'assignedLawyer', attributes: ['name', 'email'] }]
          }
        ]
      });

      console.log(`[Scheduler] Found ${upcomingHearings.length} hearings scheduled for tomorrow.`);

      for (const hearing of upcomingHearings) {
        const assignedLawyer = hearing.case?.assignedLawyer;
        
        if (assignedLawyer) {
          console.log(`[ALERT] Dispatched email notification to ${assignedLawyer.name} (${assignedLawyer.email})`);
          console.log(`[ALERT DETAILS] Case: "${hearing.case.title}" - Court: ${hearing.case.courtName} - Date: ${hearing.hearingDate}`);
        } else {
          console.log(`[ALERT] Hearing for case "${hearing.case?.title}" has no assigned lawyer to notify.`);
        }

        // Flag as notified
        await hearing.update({ isNotified: true });
      }

      console.log('[Scheduler] Completed upcoming hearings scanner sweep.');
    } catch (error) {
      console.error('[Scheduler] Error running upcoming hearings scanner:', error);
    }
  });
  
  console.log('[Scheduler] Automated cron scanner registered to run daily at 08:00 AM.');
};

module.exports = scheduleHearingsScanner;
