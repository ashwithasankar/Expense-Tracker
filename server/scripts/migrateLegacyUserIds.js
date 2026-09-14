/**
 * Optional, non-destructive migration.
 *
 * Before this change, Expense.userId stored the user's EMAIL (because the
 * old client sent localStorage's "userId", which was actually the user's
 * email). New expenses now store the user's real _id there instead. This
 * script finds any Expense rows still keyed by email and rewrites them to
 * use the matching user's _id, so old data keeps showing up for that user.
 *
 * This is NOT run automatically. Run it yourself, once, after deploying
 * the new backend:
 *
 *   cd server
 *   node scripts/migrateLegacyUserIds.js
 *
 * It only UPDATES the userId field on existing rows — it never deletes
 * anything. It is safe to run more than once (rows already using a real
 * _id are left untouched).
 */

require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const Expense = require("../models/Expense");

async function migrate() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is not set. Add it to server/.env first.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB.");

  const expenses = await Expense.find({});
  console.log(`Found ${expenses.length} total expense(s).`);

  let migrated = 0;
  let skipped = 0;
  let notFound = 0;

  for (const expense of expenses) {
    // A real Mongo _id is a 24-char hex string. If userId already looks
    // like one, assume it's already migrated and leave it alone.
    if (/^[0-9a-fA-F]{24}$/.test(expense.userId)) {
      skipped++;
      continue;
    }

    // Otherwise, treat it as a legacy email and look up the matching user.
    const matchedUser = await User.findOne({
      email: expense.userId.toLowerCase().trim(),
    }).select("_id");

    if (!matchedUser) {
      console.warn(
        `  No user found for legacy userId "${expense.userId}" on expense ${expense._id}. Left unchanged.`
      );
      notFound++;
      continue;
    }

    expense.userId = String(matchedUser._id);
    await expense.save();
    migrated++;
  }

  console.log("Migration complete.");
  console.log(`  Migrated: ${migrated}`);
  console.log(`  Already using an _id (skipped): ${skipped}`);
  console.log(`  No matching user found: ${notFound}`);

  await mongoose.disconnect();
  process.exit(0);
}

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
