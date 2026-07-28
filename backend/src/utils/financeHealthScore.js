// Produces an illustrative 0-100 wellness estimate from four inputs.
// This is NOT a real credit-bureau formula - it's a simplified, transparent
// heuristic meant to give the user directional feedback inside the app.
function calculateFinanceHealthScore({
  creditScore = 650,
  missedEMIs = 0,
  overdueAmount = 0,
  creditUtilization = 0,
}) {
  const creditScoreComponent = Math.max(0, Math.min(40, ((creditScore - 300) / 600) * 40));
  const missedEMIComponent = Math.max(0, 25 - missedEMIs * 5);
  const overdueComponent = Math.max(0, 20 - Math.min(overdueAmount / 1000, 20));
  const utilizationComponent = Math.max(0, 15 - (Math.min(creditUtilization, 100) / 100) * 15);

  const score = Math.round(
    creditScoreComponent + missedEMIComponent + overdueComponent + utilizationComponent
  );

  let label = 'Poor';
  if (score >= 80) label = 'Excellent';
  else if (score >= 60) label = 'Good';
  else if (score >= 40) label = 'Fair';

  return { score, label };
}

module.exports = { calculateFinanceHealthScore };
