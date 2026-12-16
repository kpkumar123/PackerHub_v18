// Vehicles and starting fares shown by src/components/FleetTable.astro on every city and area page.
// These are the owner's own figures: change a number here and every page follows on the next build.
// `fare` is a starting fare in rupees (shown with an asterisk and a footnote that the written quote after the free survey is final).
// Leave `fare: null` for a vehicle that is priced per route only: the table then shows "Quote after survey" instead of a number.
export const fleet = [
  { id: 'tata-ace', name: 'Tata Ace', alias: 'Chota Hathi', ideal: '1 RK, bachelor move, a few boxes', capacity: 'Up to 750 kg', body: '7 ft × 4.8 ft', fare: 1499 },
  { id: 'bolero-pickup', name: 'Bolero Pickup', alias: '8 ft', ideal: '1 BHK household', capacity: 'Up to 1,250 kg', body: '8 ft × 5.5 ft', fare: 2499 },
  { id: 'eicher-14ft', name: '14 ft Eicher / Canter', alias: '', ideal: '2 BHK full house', capacity: 'Up to 3,500 kg', body: '14 ft × 6 ft', fare: 4999 },
  { id: 'container-17-19ft', name: '17 ft / 19 ft Closed Container', alias: '', ideal: '3+ BHK, villa, office', capacity: 'Up to 5,000 kg', body: 'Weather-proof sealed body', fare: 7499 },
  { id: 'container-20ft', name: '20 ft Closed Container Truck', alias: '', ideal: '3+ BHK, large office', capacity: 'Up to 7,000 kg', body: 'Weather-proof sealed container body', fare: null },
  { id: 'sxl-24-32ft', name: '24 ft / 32 ft SXL Container Truck', alias: '', ideal: '4+ BHK villa, car + household intercity transport', capacity: 'Up to 9,000 kg', body: 'Weather-proof sealed container body', fare: null },
];
