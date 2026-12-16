import { formatCurrency } from './formatters';

/**
 * Single-property client WhatsApp message generator.
 * Strictly omits private owner/broker contacts and internal notes.
 */
export function buildClientWhatsAppMessage(property) {
  const isRent = (property.status || '').toLowerCase().includes('rent');
  const header = isRent
    ? '🏡 *HAPPY HOME RENTAL — AVAILABLE FOR RENT*'
    : '🏡 *HAPPY HOME RENTAL — PROPERTY DETAILS*';

  const lines = [
    header,
    `➡️ *${property.bhk ? property.bhk + ' ' : ''}${property.property_type || 'Property'}*`,
    `🔖 *Ref ID:* ${property.property_code || property.id?.slice(0, 8) || 'PROP'}`,
    `📍 *Location:* ${property.location || property.locality || 'Location available on inquiry'}`,
    `💰 *Rent:* ${formatCurrency(property.monthly_rent)}`
  ];

  if (property.deposit) {
    lines.push(`🔒 *Security Deposit:* ₹${Number(property.deposit).toLocaleString('en-IN')}`);
  }
  if (property.maintenance) {
    lines.push(`🛠️ *Maintenance:* ₹${Number(property.maintenance).toLocaleString('en-IN')}/month`);
  }
  if (property.furnishing) {
    lines.push(
      `🛋️ *Furnishing:* ${property.furnishing}${property.furnishing_custom ? ` (${property.furnishing_custom})` : ''}`
    );
  }
  if (property.independent_type) {
    lines.push(`🏢 *Property Category:* ${property.independent_type}`);
  }
  if (property.preferred_tenant) {
    lines.push(`👨‍👩‍👧 *Preferred Tenant:* ${property.preferred_tenant}`);
  }
  if (property.veg_policy) {
    lines.push(`🥗 *Dietary / Kitchen Policy:* ${property.veg_policy}`);
  }

  lines.push(
    property.ready_to_move !== false
      ? '✅ *Possession:* Immediate / Ready to Move'
      : '⏳ *Possession:* Available Soon'
  );

  if (property.features) {
    lines.push(`✨ *Key Highlights & Amenities:* ${property.features}`);
  }

  const mediaCount = (property.media || []).length;
  if (mediaCount > 0) {
    lines.push(`📸 *Photos & Walkthrough Videos:* ${mediaCount} file(s) available.`);
  }

  if (typeof window !== 'undefined' && window.location) {
    const origin = window.location.origin;
    const propCode = property.property_code || property.id;
    if (propCode) {
      lines.push('🌐 *View Photo Gallery & Walkthrough Video Online:*');
      lines.push(`${origin}/?gallery=${encodeURIComponent(propCode)}`);
    }
  }

  lines.push('');
  lines.push('📞 *Contact HAPPY HOME RENTAL for scheduled visit & booking!*');
  lines.push('🏢 *HAPPY HOME RENTAL — Property Management Services*');

  return lines.join('\n');
}

export function buildOwnerWhatsAppMessage(property, visitTime = 'today') {
  const code = property.property_code || property.id?.slice(0, 8);
  return `Hello ${property.owner_name || "Sir/Ma'am"},

This is regarding your property (*${code}* - ${property.bhk || ''} ${property.property_type} at ${property.location}).

We have an interested prospective tenant through HAPPY HOME RENTAL who would like to schedule a site visit ${visitTime}. Could you please confirm if the property is accessible and keys are available?

Thank you,
*HAPPY HOME RENTAL Team*`;
}
