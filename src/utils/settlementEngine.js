// src/utils/balanceEngine.js

function normalizeId(value) {
  if (!value) return null;
  return value._id ? String(value._id) : String(value);
}

function toMoney(num) {
  return Number(Number(num || 0).toFixed(2));
}

/**
 * Compute balances for a group with debug prints
 */
function computeGroupBalances(memberIds = [], expenses = [], settlements = []) {
  const paid = {};
  const owed = {};

  // Initialize members
  memberIds.forEach(id => {
    const uid = String(id);
    paid[uid] = 0;
    owed[uid] = 0;
  });

  console.log("===== STEP 1: Process Expenses =====");

  let totalSpent = 0;

  expenses.forEach(exp => {
    if (!exp.amount || !Array.isArray(exp.participants)) return;

    const amount = Number(exp.amount);
    totalSpent += amount;

    const payer = normalizeId(exp.paidBy);
    const participants = exp.participants.map(p => normalizeId(p)).filter(Boolean);

    const share = amount / participants.length;

    console.log(`Expense: ${amount} by ${payer}, split among ${participants.join(", ")}, share = ${toMoney(share)}`);

    // Add amount paid
    paid[payer] += amount;

    // Add amount owed for each participant
    participants.forEach(uid => {
      owed[uid] += share;
    });
  });

  console.log("\nTotal spent:", toMoney(totalSpent));

  console.log("\nPaid per member:");
  console.table(Object.fromEntries(Object.entries(paid).map(([k, v]) => [k, toMoney(v)])));

  console.log("\nOwed per member:");
  console.table(Object.fromEntries(Object.entries(owed).map(([k, v]) => [k, toMoney(v)])));

  // Apply settlements
  console.log("\n===== STEP 2: Apply Settlements =====");
  settlements.forEach(s => {
    const from = normalizeId(s.fromUser);
    const to = normalizeId(s.toUser);
    const amt = Number(s.amount);

    owed[from] -= amt;
    owed[to] += amt;

    console.log(`Settlement: ${from} pays ${to} amount ${toMoney(amt)}`);
  });

  // Compute net balances
  console.log("\n===== STEP 3: Compute Net Balances =====");
  const balances = {};
  memberIds.forEach(id => {
    const uid = String(id);
    balances[uid] = toMoney(paid[uid] - owed[uid]);
  });

  console.log("Net balances per member:");
  console.table(balances);

  return balances;
}

/**
 * Compute minimal settlements from net balances
 */
function computeMinimalSettlements(balances) {
  const entries = Object.entries(balances).map(([id, amt]) => ({ id, amt: toMoney(amt) }));

  const creditors = entries.filter(e => e.amt > 0).sort((a, b) => b.amt - a.amt);
  const debtors = entries.filter(e => e.amt < 0).map(d => ({ id: d.id, amt: toMoney(-d.amt) }))
    .sort((a, b) => b.amt - a.amt);

  const settlements = [];
  let i = 0, j = 0;

  while (i < creditors.length && j < debtors.length) {
    const credit = creditors[i];
    const debt = debtors[j];

    const transfer = Math.min(credit.amt, debt.amt);

    if (transfer >= 0.01) {
      settlements.push({
        from: debt.id,
        to: credit.id,
        amount: toMoney(transfer)
      });

      // console.log(`Transfer: ${debt.id} pays ${credit.id} amount ${toMoney(transfer)}`);
    }

    credit.amt = toMoney(credit.amt - transfer);
    debt.amt = toMoney(debt.amt - transfer);

    if (credit.amt <= 0.009) i++;
    if (debt.amt <= 0.009) j++;
  }

  return settlements;
}

function settlementEngine(memberIds = [], expenses = [], settlements = []) {

  const balances = computeGroupBalances(memberIds, expenses, settlements);

  // Compute minimal settlements
  console.log("\n===== STEP 4: Compute Minimal Settlements =====");

  const settlementsList = computeMinimalSettlements(balances);

  if (settlementsList.length === 0) {
    console.log("All settlements are done.");
  }

  settlementsList.forEach(s => {
    console.log(`${s.from} should pay ${s.to}: ${s.amount}`);
  });

  return settlementsList;
}

export default settlementEngine;