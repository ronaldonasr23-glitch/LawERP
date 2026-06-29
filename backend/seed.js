const { sequelize, User, Client, Case, Hearing, FinancialRecord, Expense } = require('./models');

async function seed() {
  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    console.log('Connection established. Synchronizing schema (Force: true)...');
    await sequelize.sync({ force: true });
    console.log('Database synced. Seeding tables...');

    // 1. Seed Users
    const admin = await User.create({
      name: 'Super Admin (Firm Owner)',
      email: 'admin@aethelgard.com',
      password: 'password123',
      role: 'admin'
    });

    const lawyer = await User.create({
      name: 'Arthur Pendragon, Esq.',
      email: 'lawyer@aethelgard.com',
      password: 'password123',
      role: 'lawyer'
    });

    const employee = await User.create({
      name: 'Guinevere Administrative',
      email: 'employee@aethelgard.com',
      password: 'password123',
      role: 'employee'
    });

    console.log('Seeded Users: admin, lawyer, employee.');

    // 2. Seed Clients
    const client1 = await Client.create({
      fullName: 'Sir Reginald Thorne',
      nationalId: 'NID-998822',
      phoneNumber: '+1-555-1234',
      email: 'reginald@thorne.co',
      address: '12 Thorne Manor, Kensington, London'
    });

    const client2 = await Client.create({
      fullName: 'Al-Noor Industrial Co.',
      nationalId: 'NID-443311',
      phoneNumber: '+966-50-123-4567',
      email: 'info@alnoor.com',
      address: 'Al-Noor Commercial Tower, King Fahd Rd, Riyadh'
    });

    console.log('Seeded Clients.');

    // 3. Seed Cases
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    nextWeek.setHours(9, 30, 0, 0);

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(9, 30, 0, 0);

    const case1 = await Case.create({
      caseNumber: 'C-2026-8871',
      title: 'Civil Property Dispute - Al-Noor Co.',
      courtName: 'Riyadh General Court',
      caseType: 'Civil',
      status: 'open',
      clientId: client2.id,
      assignedLawyerId: lawyer.id
    });

    const case2 = await Case.create({
      caseNumber: 'C-2026-4432',
      title: 'Breach of Contract - Sir Reginald Thorne',
      courtName: 'London High Court',
      caseType: 'Corporate',
      status: 'postponed',
      clientId: client1.id,
      assignedLawyerId: lawyer.id
    });

    const case3 = await Case.create({
      caseNumber: 'C-2026-9011',
      title: 'Intellectual Property Protection',
      courtName: 'Federal Appeals Court',
      caseType: 'Corporate',
      status: 'closed',
      clientId: client2.id,
      assignedLawyerId: lawyer.id
    });

    console.log('Seeded Cases.');

    // 4. Seed Hearings
    await Hearing.create({
      caseId: case1.id,
      hearingDate: tomorrow,
      judgeDecision: null,
      notes: 'Awaiting presentation of title deeds and surveyor records.',
      nextHearingDate: null,
      isNotified: false
    });

    await Hearing.create({
      caseId: case2.id,
      hearingDate: yesterday,
      judgeDecision: 'Adjourned pending further testimony of the primary witness.',
      notes: 'Opposing counsel requested a delay due to witness absence. Next session scheduled.',
      nextHearingDate: nextWeek,
      isNotified: true
    });

    await Hearing.create({
      caseId: case3.id,
      hearingDate: yesterday,
      judgeDecision: 'Final verdict in favor of the plaintiff. Damages awarded.',
      notes: 'Case closed. Opposing party did not file appeal.',
      nextHearingDate: null,
      isNotified: true
    });

    console.log('Seeded Hearings.');

    // 5. Seed Financial Records
    await FinancialRecord.create({
      caseId: case1.id,
      totalFees: 45000.00,
      paidAmount: 15000.00
      // remainingAmount and status calculated via hook
    });

    await FinancialRecord.create({
      caseId: case2.id,
      totalFees: 20000.00,
      paidAmount: 20000.00
    });

    await FinancialRecord.create({
      caseId: case3.id,
      totalFees: 12000.00,
      paidAmount: 0.00
    });

    console.log('Seeded Financial Records.');

    // 6. Seed Expenses
    await Expense.create({
      title: 'Office Premium Rent - Q2',
      amount: 4500.00,
      category: 'rent',
      loggedById: admin.id
    });

    await Expense.create({
      title: 'Court Filing Fees - Riyadh Land Registry',
      amount: 350.00,
      category: 'court fees',
      loggedById: employee.id
    });

    await Expense.create({
      title: 'Express Courier & Document Verification',
      amount: 120.00,
      category: 'utilities',
      loggedById: employee.id
    });

    await Expense.create({
      title: 'High Court Transportation (London)',
      amount: 85.00,
      category: 'travel',
      loggedById: lawyer.id
    });

    console.log('Seeded Expenses.');
    console.log('Database Seeding Completed Successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding database failed:', error);
    process.exit(1);
  }
}

seed();
