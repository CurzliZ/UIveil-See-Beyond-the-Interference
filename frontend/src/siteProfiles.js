export const quickScanUrls = [
  { label: 'Flash Sale Scam', value: 'https://uiveil-demo.local/shop' },
  { label: 'Urgent Reward', value: 'https://secure-verify-now.live/claim' },
  { label: 'Limited Time Offer', value: 'https://instant-prize-now.xyz/win' },
];

const scamTemplates = [
  {
    name: 'secure-verify-now.live',
    label: 'Secure Verify Now',
    elements: [
      { id: 'headline', text: '🔥 ONLY 2 LEFT!', tag: 'p', features: { kind: 'scarcity' } },
      { id: 'product', text: 'Wireless Earbuds', tag: 'h3', features: { kind: 'product' } },
      { id: 'price', text: '₹1,499', tag: 'p', features: { kind: 'price' } },
      { id: 'insurance', text: '☑ Add Premium Protection — ₹199', tag: 'label', features: { kind: 'sneaking', checked: true } },
      { id: 'buy', text: '[ BUY NOW ]', tag: 'button', features: { kind: 'cta' } },
      { id: 'decline', text: 'No thanks, continue without protection', tag: 'button', features: { kind: 'obstruction' } },
      { id: 'timer', text: 'Offer expires in 04:21', tag: 'p', features: { kind: 'urgency' } },
    ],
  },
  {
    name: 'instant-prize-now.xyz',
    label: 'Instant Prize Now',
    elements: [
      { id: 'headline', text: 'You are selected! Claim now!', tag: 'h2', features: { kind: 'urgency' } },
      { id: 'sub', text: 'Final verification required to unlock your reward.', tag: 'p', features: { kind: 'sneaking' } },
      { id: 'cta', text: 'Claim My Prize', tag: 'button', features: { kind: 'cta' } },
      { id: 'price', text: '₹2,499 reward unlocked', tag: 'p', features: { kind: 'scarcity' } },
      { id: 'skip', text: 'No thanks, not interested', tag: 'button', features: { kind: 'obstruction' } },
    ],
  },
];

export const resolveScanPayload = (inputUrl) => {
  const trimmed = (inputUrl || '').trim();
  if (!trimmed) {
    return { name: 'custom-url', label: 'Custom URL', elements: [] };
  }

  try {
    const parsedUrl = new URL(trimmed);
    const host = parsedUrl.hostname.toLowerCase().replace(/^www\./, '');

    const match = scamTemplates.find((template) => host.includes(template.name) || template.name.includes(host));
    if (match) {
      return {
        name: host,
        label: match.label,
        elements: match.elements.map((element) => ({ ...element })),
      };
    }

    const isDemo = host.includes('uiveil-demo') || host.includes('localhost') || host.includes('127.0.0.1');
    if (isDemo) {
      return {
        name: host,
        label: 'Demo Store',
        elements: [
          { id: 'headline', text: '🔥 ONLY 2 LEFT!', tag: 'p', features: { kind: 'scarcity' } },
          { id: 'product', text: 'Wireless Earbuds', tag: 'h3', features: { kind: 'product' } },
          { id: 'price', text: '₹1,499', tag: 'p', features: { kind: 'price' } },
          { id: 'insurance', text: '☑ Add Premium Protection — ₹199', tag: 'label', features: { kind: 'sneaking', checked: true } },
          { id: 'buy', text: '[ BUY NOW ]', tag: 'button', features: { kind: 'cta' } },
          { id: 'decline', text: 'No thanks, continue without protection', tag: 'button', features: { kind: 'obstruction' } },
          { id: 'timer', text: 'Offer expires in 04:21', tag: 'p', features: { kind: 'urgency' } },
        ],
      };
    }

    return {
      name: host,
      label: 'Custom Site',
      elements: [
        { id: 'headline', text: 'Final verification required', tag: 'h2', features: { kind: 'urgency' } },
        { id: 'cta', text: 'Verify your account', tag: 'button', features: { kind: 'cta' } },
        { id: 'notice', text: 'Limited access available now', tag: 'p', features: { kind: 'scarcity' } },
      ],
    };
  } catch (error) {
    return {
      name: trimmed,
      label: 'Custom URL',
      elements: [
        { id: 'headline', text: 'Final verification required', tag: 'h2', features: { kind: 'urgency' } },
        { id: 'cta', text: 'Verify your account', tag: 'button', features: { kind: 'cta' } },
      ],
    };
  }
};
