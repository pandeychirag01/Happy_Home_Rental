/**
 * Computes compatibility score (0-100) between a client lead and a property.
 */
export function calculateMatchScore(client, property) {
  if (!client || !property) return { score: 0, reasons: [], mismatches: [] };

  let score = 0;
  const reasons = [];
  const mismatches = [];

  if (client.budget_max && property.monthly_rent) {
    const rent = Number(property.monthly_rent);
    const budget = Number(client.budget_max);
    if (rent <= budget) {
      score += 25;
      reasons.push(`Rent ₹${rent.toLocaleString('en-IN')} within budget`);
    } else if (rent <= budget * 1.1) {
      score += 15;
      reasons.push('Rent within 10% negotiable range');
    } else {
      mismatches.push(`Rent ₹${rent.toLocaleString('en-IN')} exceeds budget`);
    }
  } else {
    score += 15;
  }

  if (client.preferred_location && property.location) {
    const clientLocs = Array.isArray(client.preferred_location)
      ? client.preferred_location
      : String(client.preferred_location)
          .toLowerCase()
          .split(/[/,\s]+/)
          .filter(w => w.length > 2);

    const propLoc = (property.location || '').toLowerCase();
    const matched = clientLocs.some(loc => {
      const term = typeof loc === 'string' ? loc.toLowerCase() : '';
      return term && propLoc.includes(term);
    });

    if (matched) {
      score += 25;
      reasons.push('Location matches client preference');
    } else {
      mismatches.push('Location does not match preferred areas');
    }
  } else {
    score += 12;
  }

  if (client.bhk_required && property.bhk) {
    if (client.bhk_required === property.bhk) {
      score += 20;
      reasons.push(`Exact ${property.bhk} match`);
    } else if (client.bhk_required === 'Other' || client.bhk_required === 'Not applicable') {
      score += 15;
    } else {
      mismatches.push(`Requires ${client.bhk_required}`);
    }
  } else {
    score += 10;
  }

  if (client.property_preference && property.independent_type) {
    if (
      client.property_preference === 'Both' ||
      client.property_preference === property.independent_type
    ) {
      score += 10;
      reasons.push(`${property.independent_type} fits preference`);
    } else {
      mismatches.push(`Client prefers ${client.property_preference}`);
    }
  } else {
    score += 5;
  }

  if (client.category && property.preferred_tenant) {
    if (property.preferred_tenant === 'Any' || property.preferred_tenant === client.category) {
      score += 10;
      reasons.push(`Owner welcomes ${client.category} tenants`);
    } else {
      mismatches.push(`Owner prefers ${property.preferred_tenant}`);
    }
  } else {
    score += 5;
  }

  if (client.veg_preference && property.veg_policy) {
    if (
      property.veg_policy === 'No Restriction' ||
      property.veg_policy === 'Non-Vegetarian Family Allowed'
    ) {
      score += 5;
      reasons.push('Dietary rules compatible');
    } else if (
      property.veg_policy === 'Vegetarian Family Only' &&
      client.veg_preference.toLowerCase().includes('veg')
    ) {
      score += 5;
      reasons.push('Vegetarian requirement matched');
    }
  } else {
    score += 3;
  }

  if (client.furnishing_preference && property.furnishing) {
    if (
      client.furnishing_preference === 'Any' ||
      client.furnishing_preference.toLowerCase() === property.furnishing.toLowerCase()
    ) {
      score += 5;
      reasons.push(`${property.furnishing} matches`);
    }
  } else {
    score += 2;
  }

  return {
    score: Math.min(100, Math.max(0, score)),
    reasons,
    mismatches
  };
}
