export function formatAOA(amount: number, businessType?: 'venda' | 'arrendamento'): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return 'Sob consulta';
  }

  // Format with dot separators (common in Angola: 150.000.000 Kz)
  const formatted = new Intl.NumberFormat('pt-AO', {
    maximumFractionDigits: 0
  }).format(amount);

  const suffix = businessType === 'arrendamento' ? '/mês' : '';
  return `${formatted} Kz${suffix}`;
}

export function formatDate(isoString: string): string {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat('pt-AO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(d);
  } catch {
    return isoString;
  }
}

export function generateWhatsAppLink(
  rawPhone: string,
  propertyTitle: string,
  price: number,
  businessType: 'venda' | 'arrendamento',
  propertyId: string
): string {
  // Clean phone numbers: remove spaces, +, -, etc.
  let cleanNumber = rawPhone.replace(/[^0-9]/g, '');
  if (!cleanNumber.startsWith('244') && cleanNumber.length === 9) {
    cleanNumber = '244' + cleanNumber;
  }

  const priceText = formatAOA(price, businessType);
  const text = encodeURIComponent(
    `Olá! Vi o seu anúncio no KumbuCasa: "${propertyTitle}" (${priceText}). Gostaria de obter mais informações e verificar a disponibilidade para agendar uma visita. [Ref: ${propertyId}]`
  );

  return `https://wa.me/${cleanNumber}?text=${text}`;
}
