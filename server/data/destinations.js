/**
 * Offline travel inventory.
 * Every coordinate, price and dish below is realistic mock data, not a live feed.
 * Add a new city by copying one block. The planner finds it by name or alias.
 */

export const ORIGINS = {
  DEL: { code: 'DEL', city: 'Delhi', airport: 'Indira Gandhi International', station: 'New Delhi (NDLS)', lat: 28.5562, lng: 77.1 },
  BOM: { code: 'BOM', city: 'Mumbai', airport: 'Chhatrapati Shivaji Maharaj International', station: 'Mumbai CSMT', lat: 19.0896, lng: 72.8656 },
  BLR: { code: 'BLR', city: 'Bengaluru', airport: 'Kempegowda International', station: 'KSR Bengaluru (SBC)', lat: 13.1986, lng: 77.7066 },
  MAA: { code: 'MAA', city: 'Chennai', airport: 'Chennai International', station: 'Chennai Central (MAS)', lat: 12.9941, lng: 80.1709 },
  HYD: { code: 'HYD', city: 'Hyderabad', airport: 'Rajiv Gandhi International', station: 'Secunderabad Junction', lat: 17.2403, lng: 78.4294 },
  CCU: { code: 'CCU', city: 'Kolkata', airport: 'Netaji Subhas Chandra Bose International', station: 'Howrah Junction', lat: 22.6547, lng: 88.4467 },
  PNQ: { code: 'PNQ', city: 'Pune', airport: 'Pune International', station: 'Pune Junction', lat: 18.5822, lng: 73.9197 },
  AMD: { code: 'AMD', city: 'Ahmedabad', airport: 'Sardar Vallabhbhai Patel International', station: 'Ahmedabad Junction', lat: 23.0714, lng: 72.6266 },
  JAI: { code: 'JAI', city: 'Jaipur', airport: 'Jaipur International', station: 'Jaipur Junction', lat: 26.8242, lng: 75.8122 },
  GOI: { code: 'GOI', city: 'Goa', airport: 'Dabolim Airport', station: 'Madgaon Junction', lat: 15.3808, lng: 73.8314 },
}

export const ORIGIN_ALIASES = [
  ['new delhi', 'DEL'], ['delhi', 'DEL'], ['mumbai', 'BOM'], ['bombay', 'BOM'],
  ['bengaluru', 'BLR'], ['bangalore', 'BLR'], ['chennai', 'MAA'], ['madras', 'MAA'],
  ['hyderabad', 'HYD'], ['kolkata', 'CCU'], ['calcutta', 'CCU'], ['pune', 'PNQ'],
  ['ahmedabad', 'AMD'], ['jaipur', 'JAI'], ['goa', 'GOI'],
]

export const PREFERENCE_TAGS = {
  heritage: ['heritage', 'history', 'historic', 'fort', 'palace', 'architecture', 'monument', 'museum'],
  food: ['street food', 'food', 'cuisine', 'eat', 'foodie', 'local dishes', 'thali', 'cafe'],
  markets: ['market', 'shopping', 'bazaar', 'souvenir', 'crafts', 'handicraft', 'shopping street'],
  beach: ['beach', 'sea', 'coast', 'shack', 'sunset'],
  mountains: ['mountain', 'himalaya', 'hill', 'valley', 'snow', 'trek'],
  adventure: ['adventure', 'trek', 'rafting', 'paragliding', 'zipline', 'bike'],
  temples: ['temple', 'spiritual', 'shrine', 'ghat', 'aarti', 'monastery'],
  nightlife: ['nightlife', 'party', 'club', 'bar', 'live music'],
  nature: ['nature', 'waterfall', 'lake', 'garden', 'wildlife', 'birding'],
  art: ['art', 'craft', 'photography', 'museum', 'puppet', 'painting'],
}

export const DESTINATIONS = [
  {
    id: 'jaipur',
    name: 'Jaipur',
    state: 'Rajasthan',
    aliases: ['jaipur', 'pink city', 'jai pur'],
    gateway: { airport: 'JAI', station: 'Jaipur Junction (JP)', lat: 26.8242, lng: 75.8122 },
    center: { lat: 26.9239, lng: 75.8267 },
    summary:
      'The Pink City pairs sandstone forts with bazaars that smell of cardamom and block-print cotton. Mornings are for forts, afternoons for palaces and markets.',
    tags: ['heritage', 'food', 'markets', 'art'],
    costFactor: 1,
    mealBase: { breakfast: 140, lunch: 380, dinner: 520 },
    localTip: 'Buy a composite ticket for Amber, Nahargarh and Jantar Mantar. It costs less than two single tickets.',
    attractions: [
      { id: 'amber-fort', name: 'Amber Fort', lat: 26.9855, lng: 75.8513, fee: 200, durationMin: 120, area: 'Amber', tags: ['heritage', 'art'], indoor: false, crowd: 'high', slot: 'morning', note: 'Go at 08:00 to beat the tour buses. The mirror palace is the highlight.' },
      { id: 'hawa-mahal', name: 'Hawa Mahal', lat: 26.9239, lng: 75.8267, fee: 50, durationMin: 45, area: 'Badi Choupad', tags: ['heritage', 'art'], indoor: false, crowd: 'high', slot: 'morning', note: 'The best photo is from the chai shop across the road at first light.' },
      { id: 'city-palace', name: 'City Palace', lat: 26.9258, lng: 75.8237, fee: 200, durationMin: 90, area: 'Old City', tags: ['heritage', 'art'], indoor: true, crowd: 'medium', slot: 'any', note: 'The textile gallery has 18th-century block prints you can study before you shop.' },
      { id: 'jantar-mantar', name: 'Jantar Mantar', lat: 26.9247, lng: 75.8246, fee: 50, durationMin: 45, area: 'Old City', tags: ['heritage', 'art'], indoor: false, crowd: 'medium', slot: 'afternoon', note: 'Ask a guide to show the sundial that is accurate to two seconds.' },
      { id: 'nahargarh', name: 'Nahargarh Fort', lat: 26.9373, lng: 75.8153, fee: 50, durationMin: 75, area: 'Aravalli ridge', tags: ['heritage', 'nature'], indoor: false, crowd: 'low', slot: 'evening', note: 'Stay for sunset over the city. The ridge road is 20 minutes from the Old City.' },
      { id: 'albert-hall', name: 'Albert Hall Museum', lat: 26.9117, lng: 75.8195, fee: 40, durationMin: 60, area: 'Ram Niwas Garden', tags: ['heritage', 'art'], indoor: true, crowd: 'medium', slot: 'any', note: 'A cool indoor stop when the afternoon sun is strong. The Egyptian mummy is on the first floor.' },
      { id: 'jal-mahal', name: 'Jal Mahal Viewpoint', lat: 26.953, lng: 75.8464, fee: 0, durationMin: 30, area: 'Amer Road', tags: ['heritage', 'nature'], indoor: false, crowd: 'medium', slot: 'evening', note: 'You cannot enter the palace. The lake edge at sunset is the point.' },
    ],
    restaurants: [
      { id: 'rawat', name: 'Rawat Mishthan Bhandar', meal: 'breakfast', lat: 26.9124, lng: 75.7873, specialty: 'Pyaaz kachori with sweet lassi', price: 120, area: 'Station Road', veg: true, note: 'Order at the counter, then eat standing like the locals.' },
      { id: 'lmb', name: 'Laxmi Misthan Bhandar (LMB)', meal: 'breakfast', lat: 26.9211, lng: 75.827, specialty: 'Ghewar and kachori platter', price: 180, area: 'Johari Bazaar', veg: true, note: 'Old-city institution since 1727. Go before 09:30 to get a table.' },
      { id: 'spice-court', name: 'Spice Court', meal: 'lunch', lat: 26.908, lng: 75.802, specialty: 'Laal maas and ker sangri', price: 550, area: 'Civil Lines', veg: false, note: 'The courtyard tables are quieter than the indoor hall.' },
      { id: 'niros', name: 'Niros', meal: 'lunch', lat: 26.9154, lng: 75.8225, specialty: 'Mutton curry and roomali roti', price: 480, area: 'MI Road', veg: false, note: 'Classic 1949 restaurant. Service is fast, portions are large.' },
      { id: 'masala-chowk', name: 'Masala Chowk', meal: 'lunch', lat: 26.908, lng: 75.8, specialty: 'Street-food plaza: mirchi vada, pav bhaji, kulfi', price: 220, area: 'Ram Niwas Garden', veg: true, note: 'One open-air court with 20 stalls. Cash and UPI both work.' },
      { id: 'handi', name: 'Handi Restaurant', meal: 'dinner', lat: 26.9106, lng: 75.805, specialty: 'Laal maas cooked in a clay handi', price: 650, area: 'MI Road', veg: false, note: 'Book a table after 20:00; the bar next door gets busy.' },
      { id: 'tapri', name: 'Tapri Central', meal: 'breakfast', lat: 26.909, lng: 75.819, specialty: 'Masala chai with keema or paneer bun', price: 200, area: 'C-Scheme', veg: false, note: 'Rooftop seating. Best light for photos in the early morning.' },
      { id: 'sanjay-omelette', name: 'Sanjay Omelette', meal: 'dinner', lat: 26.9106, lng: 75.7905, specialty: 'Masala omelette with butter toast', price: 120, area: 'Station Road', veg: false, note: 'A street cart with a queue after 21:00. Cheap and very good.' },
    ],
    markets: [
      { id: 'bapu-bazaar', name: 'Bapu Bazaar', lat: 26.915, lng: 75.8192, buy: ['mojri shoes', 'block-print bedsheets', 'leather bags'], timing: '10:00–20:00', note: 'Start at the MI Road end and walk south. Bargain to about 60% of the first price.' },
      { id: 'johari-bazaar', name: 'Johari Bazaar', lat: 26.9203, lng: 75.8271, buy: ['kundan jewellery', 'gemstones', 'bandhani fabric'], timing: '11:00–20:30', note: 'For gold and gems, buy only from shops with a hallmark certificate.' },
      { id: 'bangles', name: 'Tripolia Bazaar', lat: 26.9259, lng: 75.8144, buy: ['lac bangles', 'brass utensils', 'bandhej turbans'], timing: '11:00–19:00', note: 'Watch bangles being lacquered at the back of the stalls.' },
    ],
    hotels: [
      { id: 'pearl-palace', name: 'Hotel Pearl Palace', area: 'Hathroi Fort', lat: 26.9066, lng: 75.8035, stars: 3, rating: 4.6, price: 3200, amenities: ['Free breakfast', 'Rooftop café', 'Wi-Fi'], vibe: 'Best value', note: 'A 15-minute auto ride to the Old City and a very good rooftop café.' },
      { id: 'arya-niwas', name: 'Hotel Arya Niwas', area: 'Sansar Chandra Road', lat: 26.9144, lng: 75.806, stars: 3, rating: 4.4, price: 2900, amenities: ['Garden', 'Free breakfast', 'Laundry'], vibe: 'Quiet and central', note: 'A heritage house with a lawn. Good for families and early starts.' },
      { id: 'alsisar', name: 'Alsisar Haveli', area: 'Sansar Chandra Road', lat: 26.9154, lng: 75.8144, stars: 4, rating: 4.7, price: 6200, amenities: ['Courtyard pool', 'Haveli rooms', 'Airport pickup'], vibe: 'Heritage stay', note: 'A 1900s haveli with frescoed courtyards. Walking distance to the walled city.' },
      { id: 'raj-palace', name: 'The Raj Palace', area: 'Zorawar Singh Gate', lat: 26.92, lng: 75.819, stars: 5, rating: 4.8, price: 18500, amenities: ['Palace suites', 'Spa', 'Fine dining'], vibe: 'Splurge', note: 'Museum-hotel with a famous staircase. Only worth it if the budget is generous.' },
    ],
  },
  {
    id: 'udaipur',
    name: 'Udaipur',
    state: 'Rajasthan',
    aliases: ['udaipur', 'lake city', 'city of lakes', 'mewar'],
    gateway: { airport: 'UDR', station: 'Udaipur City (UDZ)', lat: 24.6177, lng: 73.8961 },
    center: { lat: 24.5764, lng: 73.6835 },
    summary:
      'Udaipur wraps a blue lake in white havelis. Most sights sit within a 3 km walk of the old town, which makes a short trip feel unhurried.',
    tags: ['heritage', 'nature', 'food', 'markets'],
    costFactor: 0.95,
    mealBase: { breakfast: 130, lunch: 360, dinner: 500 },
    localTip: 'The old town is best on foot. Use the boat jetty near Rameshwar Ghat for a cheap evening ride.',
    attractions: [
      { id: 'city-palace-udr', name: 'City Palace', lat: 24.5764, lng: 73.6835, fee: 400, durationMin: 120, area: 'Old City', tags: ['heritage', 'art'], indoor: true, crowd: 'high', slot: 'morning', note: 'Enter at 09:00. The Mor Chowk peacock mosaics are near the end of the route.' },
      { id: 'jagdish', name: 'Jagdish Temple', lat: 24.5778, lng: 73.6833, fee: 0, durationMin: 30, area: 'Old City', tags: ['temples', 'heritage'], indoor: false, crowd: 'high', slot: 'morning', note: 'Remove shoes outside. The carving on the rear wall is easy to miss.' },
      { id: 'saheliyon', name: 'Saheliyon ki Bari', lat: 24.601, lng: 73.6867, fee: 100, durationMin: 45, area: 'Fateh Sagar', tags: ['heritage', 'nature'], indoor: false, crowd: 'low', slot: 'afternoon', note: 'Fountains run only in the monsoon. The lotus pools are still pleasant.' },
      { id: 'monsoon-palace', name: 'Sajjangarh Monsoon Palace', lat: 24.6095, lng: 73.6455, fee: 250, durationMin: 90, area: 'Bansdara hills', tags: ['heritage', 'nature'], indoor: false, crowd: 'medium', slot: 'evening', note: 'Sunset is the reason to come. Arrange the return cab before you go up.' },
      { id: 'bagore', name: 'Bagore ki Haveli', lat: 24.5772, lng: 73.6803, fee: 100, durationMin: 60, area: 'Gangaur Ghat', tags: ['heritage', 'art'], indoor: true, crowd: 'medium', slot: 'evening', note: 'The 19:00 folk dance and puppet show is the best hour of the day.' },
      { id: 'ambrai-lake', name: 'Ambrai Ghat', lat: 24.5762, lng: 73.679, fee: 0, durationMin: 40, area: 'Old City', tags: ['nature', 'food'], indoor: false, crowd: 'medium', slot: 'evening', note: 'The classic view of the City Palace across the water, best at 17:30.' },
    ],
    restaurants: [
      { id: 'millets', name: 'Millets of Mewar', meal: 'breakfast', lat: 24.577, lng: 73.681, specialty: 'Millet pancakes and masala chai', price: 210, area: 'Hanuman Ghat', veg: true, note: 'Small terrace. Expect a 15-minute wait at 09:00.' },
      { id: 'natraj', name: 'Natraj Dining Hall', meal: 'lunch', lat: 24.579, lng: 73.682, specialty: 'Unlimited Rajasthani thali', price: 260, area: 'Bapu Bazaar', veg: true, note: 'Sit at 13:00 sharp. Refills are free and fast.' },
      { id: 'ambrai', name: 'Ambrai Restaurant', meal: 'dinner', lat: 24.5762, lng: 73.679, specialty: 'Dal baati churma with a lake view', price: 750, area: 'Amet Haveli', veg: true, note: 'Book a waterfront table a day ahead. It is worth it for the palace view at dusk.' },
      { id: 'jagdish-market-food', name: 'Jagdish Chowk Chaat', meal: 'lunch', lat: 24.5782, lng: 73.6835, specialty: 'Dahi puri and kachori', price: 120, area: 'Old City', veg: true, note: 'Street stall beside the temple. Eat it fresh, not packed.' },
      { id: 'cafeed', name: 'Cafe Edelweiss', meal: 'breakfast', lat: 24.5768, lng: 73.6815, specialty: 'Eggs with hill honey and coffee', price: 240, area: 'Hanuman Ghat', veg: false, note: 'Slow breakfast. Ask for the rooftop table.' },
      { id: 'udai-kothi', name: 'Udaipur Kothi', meal: 'dinner', lat: 24.586, lng: 73.671, specialty: 'Laal maas and smoked ghee roti', price: 620, area: 'Fateh Sagar', veg: false, note: 'A quiet garden restaurant away from the bazaar noise.' },
    ],
    markets: [
      { id: 'hathi-pol', name: 'Hathi Pol', lat: 24.58, lng: 73.685, buy: ['miniature paintings', 'pichwai art', 'silk scarves'], timing: '10:30–19:30', note: 'Artists here paint on spot. Watch a miniature being made before you buy.' },
      { id: 'bada-bazaar', name: 'Bada Bazaar', lat: 24.5782, lng: 73.6842, buy: ['bandhani saris', 'leather bags', 'spices'], timing: '11:00–20:00', note: 'The lane behind Jagdish Temple is cheaper than the lakefront shops.' },
      { id: 'shilpgram', name: 'Shilpgram Craft Village', lat: 24.587, lng: 73.663, buy: ['tribal metalwork', 'handloom', 'pottery'], timing: '11:00–19:00', note: 'A 10-minute drive west of the lake. Good for a slow afternoon.' },
    ],
    hotels: [
      { id: 'dream-heaven', name: 'Dream Heaven Guest House', area: 'Hanuman Ghat', lat: 24.5806, lng: 73.6817, stars: 2, rating: 4.3, price: 2600, amenities: ['Lake rooftop', 'Wi-Fi', 'Café'], vibe: 'Backpacker value', note: 'Rooftop view over the lake for a low price. Basic rooms, friendly staff.' },
      { id: 'jagat-niwas', name: 'Jagat Niwas Palace', area: 'Lal Ghat', lat: 24.5757, lng: 73.681, stars: 4, rating: 4.7, price: 6200, amenities: ['Lake-view rooms', 'Heritage haveli', 'Restaurant'], vibe: 'Heritage stay', note: 'Right on the water, 5 minutes from the City Palace gate.' },
      { id: 'amet', name: 'Amet Haveli', area: 'Hanuman Ghat', lat: 24.5748, lng: 73.68, stars: 4, rating: 4.6, price: 8800, amenities: ['Lake pool', 'Boat pickup', 'Fine dining'], vibe: 'Romantic', note: 'Its restaurant Ambrai is a destination in itself.' },
      { id: 'lakend', name: 'Hotel Lakend', area: 'Fateh Sagar', lat: 24.586, lng: 73.671, stars: 4, rating: 4.4, price: 12000, amenities: ['Lake-front lawn', 'Pool', 'Spa'], vibe: 'Resort', note: 'Better for a relaxed stay by Fateh Sagar than for walking the old town.' },
    ],
  },
  {
    id: 'goa',
    name: 'Goa',
    state: 'North Goa',
    aliases: ['goa', 'north goa', 'calangute', 'baga', 'anjuna', 'panjim', 'panaji'],
    gateway: { airport: 'GOI', station: 'Thivim (THVM)', lat: 15.3808, lng: 73.8314 },
    center: { lat: 15.5439, lng: 73.7553 },
    summary:
      'North Goa is a strip of beach villages joined by one coast road. Keep the base near Baga or Candolim and the shacks, markets and forts are short rides away.',
    tags: ['beach', 'food', 'nightlife', 'markets'],
    costFactor: 1.15,
    mealBase: { breakfast: 180, lunch: 450, dinner: 650 },
    localTip: 'Rent a scooter only if you are licensed and comfortable in traffic. Otherwise use the local buses or app cabs.',
    attractions: [
      { id: 'baga', name: 'Baga Beach', lat: 15.5553, lng: 73.7517, fee: 0, durationMin: 120, area: 'Baga', tags: ['beach', 'nightlife'], indoor: false, crowd: 'high', slot: 'evening', note: 'Water sports touts start at 09:00. Fix the price in writing before you go.' },
      { id: 'aguada', name: 'Fort Aguada', lat: 15.492, lng: 73.773, fee: 25, durationMin: 75, area: 'Sinquerim', tags: ['heritage', 'beach'], indoor: false, crowd: 'medium', slot: 'morning', note: 'The lighthouse is closed on Mondays. The ramparts give the best sea view.' },
      { id: 'bom-jesus', name: 'Basilica of Bom Jesus', lat: 15.5009, lng: 73.9116, fee: 0, durationMin: 60, area: 'Old Goa', tags: ['heritage', 'temples'], indoor: true, crowd: 'high', slot: 'morning', note: 'Cover shoulders and knees. The 1594 church is a short bus ride from Panjim.' },
      { id: 'fontainhas', name: 'Fontainhas Latin Quarter', lat: 15.4989, lng: 73.8278, fee: 0, durationMin: 75, area: 'Panjim', tags: ['heritage', 'art', 'food'], indoor: false, crowd: 'low', slot: 'afternoon', note: 'Walk Rua 31 de Janeiro for the painted houses and small bakeries.' },
      { id: 'anjuna-flea', name: 'Anjuna Flea Market lane', lat: 15.5833, lng: 73.7407, fee: 0, durationMin: 60, area: 'Anjuna', tags: ['markets', 'beach'], indoor: false, crowd: 'medium', slot: 'afternoon', note: 'The full flea market runs on Wednesdays. Otherwise the beach lane shops stay open.' },
      { id: 'chapora', name: 'Chapora Fort', lat: 15.6069, lng: 73.7358, fee: 0, durationMin: 60, area: 'Anjuna', tags: ['heritage', 'beach'], indoor: false, crowd: 'low', slot: 'evening', note: 'A 15-minute uphill walk. Sunset over the Chapora river is the reward.' },
    ],
    restaurants: [
      { id: 'infantaria', name: 'Infantaria', meal: 'breakfast', lat: 15.5417, lng: 73.7575, specialty: 'Goan sausage omelette and custard tart', price: 320, area: 'Calangute', veg: false, note: 'The bakery counter is good for a takeaway pastel de nata.' },
      { id: 'vinayak', name: 'Vinayak Family Restaurant', meal: 'lunch', lat: 15.5452, lng: 73.756, specialty: 'Fish thali with kingfish rava fry', price: 350, area: 'Fugwada', veg: false, note: 'Go early: the fish thali often sells out by 14:30.' },
      { id: 'souza-lobo', name: "Souza Lobo", meal: 'dinner', lat: 15.5551, lng: 73.7512, specialty: 'Prawn balchao and Goan fish curry rice', price: 700, area: 'Calangute beach', veg: false, note: 'Tables on the sand. Ask for the catch of the day before you order.' },
      { id: 'brittos', name: "Britto's", meal: 'lunch', lat: 15.5558, lng: 73.7522, specialty: 'Prawn balchao and rice', price: 650, area: 'Baga beach', veg: false, note: 'Big beach restaurant. The queue at 13:30 moves quickly.' },
      { id: 'fishermans-wharf', name: "Fisherman's Wharf", meal: 'dinner', lat: 15.5211, lng: 73.7663, specialty: 'Goan curry with poi bread', price: 800, area: 'Candolim', veg: false, note: 'Live music on weekends. Reserve if you want a table by the water.' },
      { id: 'bhatti-village', name: 'Bhatti Village', meal: 'dinner', lat: 15.5365, lng: 73.7625, specialty: 'Kingfish recheado and sol kadhi', price: 550, area: 'Nagoa', veg: false, note: 'Small family-run place. Cash is easier than card.' },
      { id: 'goan-corner', name: 'Goan Corner', meal: 'breakfast', lat: 15.539, lng: 73.7605, specialty: 'Poha and filter coffee', price: 140, area: 'Calangute', veg: true, note: 'A cheap local breakfast before the beach gets busy.' },
    ],
    markets: [
      { id: 'mapusa-market', name: 'Mapusa Municipal Market', lat: 15.5937, lng: 73.8143, buy: ['Goan spices', 'fenni', 'dried fish', 'cashews'], timing: '07:00–15:00', note: 'Friday is the biggest market day. Go before 11:00 for the fish section.' },
      { id: 'calangute-market', name: 'Calangute Market', lat: 15.543, lng: 73.755, buy: ['beachwear', 'spices', 'handicrafts'], timing: '10:00–21:00', note: 'Tourist prices. Compare three stalls before you buy.' },
      { id: 'anjuna-market', name: 'Anjuna Flea Market', lat: 15.5808, lng: 73.742, buy: ['silver jewellery', 'tribal textiles', 'leather'], timing: 'Wed 09:00–18:00', note: 'Only on Wednesdays in season. Bring water and small notes.' },
    ],
    hotels: [
      { id: 'candolim-resort', name: 'Candolim Beach Resort', area: 'Candolim', lat: 15.5187, lng: 73.7625, stars: 3, rating: 4.2, price: 4800, amenities: ['Pool', 'Breakfast', 'Beach access'], vibe: 'Beach value', note: 'Quiet end of the beach, 10 minutes by scooter to Baga.' },
      { id: 'casa-severina', name: 'Casa Severina', area: 'Calangute', lat: 15.5415, lng: 73.7604, stars: 4, rating: 4.7, price: 7200, amenities: ['Pool', 'Colonial rooms', 'Breakfast'], vibe: 'Boutique', note: 'A small Portuguese-style villa away from the main road noise.' },
      { id: 'villa-sol', name: 'Villa Sol', area: 'Anjuna', lat: 15.578, lng: 73.7445, stars: 4, rating: 4.5, price: 9500, amenities: ['Private garden', 'Pool', 'Kitchenette'], vibe: 'Villa', note: 'Best for groups who want a garden and a kitchen.' },
      { id: 'taj-aguada', name: 'Taj Fort Aguada', area: 'Sinquerim', lat: 15.4945, lng: 73.7705, stars: 5, rating: 4.8, price: 26000, amenities: ['Private beach', 'Spa', 'Multiple restaurants'], vibe: 'Splurge', note: 'A real splurge. Lovely for a honeymoon, far over a mid-range budget.' },
    ],
  },
  {
    id: 'manali',
    name: 'Manali',
    state: 'Himachal Pradesh',
    aliases: ['manali', 'old manali', 'solang', 'kullu', 'himachal'],
    gateway: { airport: 'KUU', station: 'Joginder Nagar (JDNX)', lat: 32.2396, lng: 77.1887 },
    center: { lat: 32.2432, lng: 77.1892 },
    summary:
      'Manali mixes a busy Mall Road with deodar trails above the Beas river. Old Manali cafés and Hadimba forest are walkable from most hotels.',
    tags: ['mountains', 'adventure', 'nature', 'food'],
    costFactor: 0.9,
    mealBase: { breakfast: 160, lunch: 380, dinner: 480 },
    localTip: 'Solang and Rohtang roads close without warning in snow. Keep one flexible day in the plan.',
    attractions: [
      { id: 'hadimba', name: 'Hadimba Temple', lat: 32.244, lng: 77.179, fee: 0, durationMin: 45, area: 'Dhungri', tags: ['temples', 'nature'], indoor: false, crowd: 'high', slot: 'morning', note: 'A cedar forest surrounds the temple. Go before 10:00 for quiet.' },
      { id: 'solang', name: 'Solang Valley', lat: 32.3145, lng: 77.154, fee: 0, durationMin: 150, area: 'Solang', tags: ['mountains', 'adventure'], indoor: false, crowd: 'high', slot: 'morning', note: 'Activities are priced separately. Paragliding costs about ₹2,500 in season.' },
      { id: 'old-manali', name: 'Old Manali Riverside Walk', lat: 32.247, lng: 77.176, fee: 0, durationMin: 75, area: 'Old Manali', tags: ['nature', 'food'], indoor: false, crowd: 'low', slot: 'afternoon', note: 'Cross the Manalsu bridge and follow the path upstream for cafés.' },
      { id: 'jogini', name: 'Jogini Falls Trail', lat: 32.259, lng: 77.18, fee: 0, durationMin: 120, area: 'Vashisht', tags: ['nature', 'adventure'], indoor: false, crowd: 'medium', slot: 'morning', note: 'A 40-minute uphill walk from Vashisht. Shoes with grip are needed.' },
      { id: 'vashisht', name: 'Vashisht Hot Springs', lat: 32.257, lng: 77.177, fee: 0, durationMin: 60, area: 'Vashisht', tags: ['temples', 'nature'], indoor: false, crowd: 'medium', slot: 'afternoon', note: 'Separate baths for men and women. Carry a towel and quick-dry clothes.' },
      { id: 'mall-road', name: 'Mall Road & Van Vihar', lat: 32.2396, lng: 77.1883, fee: 0, durationMin: 60, area: 'Mall Road', tags: ['markets', 'food'], indoor: false, crowd: 'high', slot: 'evening', note: 'Good for an evening stroll. The Tibetan shops are at the north end.' },
    ],
    restaurants: [
      { id: 'johnsons', name: "Johnson's Cafe", meal: 'breakfast', lat: 32.2473, lng: 77.174, specialty: 'Trout eggs benedict and apple crumble', price: 420, area: 'Old Manali', veg: false, note: 'Garden seating. The service is slow in a good way.' },
      { id: 'cafe-1947', name: 'Cafe 1947', meal: 'lunch', lat: 32.2462, lng: 77.1713, specialty: 'Wood-fired pizza beside the stream', price: 450, area: 'Old Manali', veg: false, note: 'Sit on the stream deck. Carry a jacket after 17:00.' },
      { id: 'chopsticks', name: 'Chopsticks', meal: 'lunch', lat: 32.2395, lng: 77.1885, specialty: 'Tibetan thukpa and momos', price: 300, area: 'Mall Road', veg: true, note: 'A reliable warm lunch on a wet day. The thukpa bowl is large.' },
      { id: 'drifters', name: "Drifters' Cafe", meal: 'dinner', lat: 32.248, lng: 77.176, specialty: 'Trout with lemon butter', price: 550, area: 'Old Manali', veg: false, note: 'Small place. Order the fresh trout a day ahead if you can.' },
      { id: 'ashapuri', name: 'Ashapuri Dhaba', meal: 'dinner', lat: 32.241, lng: 77.187, specialty: 'Siddu with ghee and rajma chawal', price: 260, area: 'Mall Road', veg: true, note: 'Local Himachali food at local prices. Cash only.' },
      { id: 'sunshine', name: 'Sunshine Cafe', meal: 'breakfast', lat: 32.2482, lng: 77.1755, specialty: 'Pancakes and honey-ginger tea', price: 260, area: 'Old Manali', veg: true, note: 'A sunny terrace for a slow morning.' },
    ],
    markets: [
      { id: 'mall-market', name: 'Mall Road Tibetan Market', lat: 32.239, lng: 77.1885, buy: ['Kullu shawls', 'woollen caps', 'pashmina blends'], timing: '10:00–20:00', note: 'Check the weave and ask if it is handloom. Machine shawls are much cheaper.' },
      { id: 'old-manali-market', name: 'Old Manali Market Lane', lat: 32.2475, lng: 77.1758, buy: ['silver jewellery', 'mountain honey', 'apricot jam'], timing: '10:00–19:00', note: 'Small shops between the cafés. Honey is sold by weight.' },
      { id: 'devdhar', name: 'Devdhar Local Bazaar', lat: 32.243, lng: 77.188, buy: ['handwoven wool', 'spices', 'brass bells'], timing: '09:30–18:00', note: 'A short walk downhill from Mall Road. Quiet in the morning.' },
    ],
    hotels: [
      { id: 'apple-country', name: 'Apple Country Resort', area: 'Naggar Road', lat: 32.23, lng: 77.183, stars: 3, rating: 4.3, price: 3800, amenities: ['Apple orchard', 'Breakfast', 'Parking'], vibe: 'Quiet value', note: 'Away from Mall Road noise. You will need a cab to reach town.' },
      { id: 'johnson-lodge', name: 'Johnson Lodge', area: 'Old Manali', lat: 32.247, lng: 77.174, stars: 4, rating: 4.5, price: 5200, amenities: ['Garden', 'Fireplace', 'Café'], vibe: 'Old Manali base', note: 'Walk to Hadimba forest and the riverside cafés. Very good breakfast.' },
      { id: 'manuallaya', name: 'Manuallaya Resort', area: 'Log Huts Road', lat: 32.242, lng: 77.187, stars: 5, rating: 4.4, price: 8600, amenities: ['Spa', 'Indoor pool', 'Restaurant'], vibe: 'Comfortable', note: 'The most comfortable option within a short walk of town.' },
      { id: 'himalayan', name: 'The Himalayan', area: 'Mall Road', lat: 32.237, lng: 77.187, stars: 4, rating: 4.3, price: 10500, amenities: ['Castle-style rooms', 'Restaurant', 'Parking'], vibe: 'Character stay', note: 'A stone castle on the hillside. Rooms differ a lot, so ask for the valley side.' },
    ],
  },
]

export function findDestination(label = '') {
  const key = label.toLowerCase().trim()
  if (!key) return null
  return (
    DESTINATIONS.find((d) => d.id === key || d.name.toLowerCase() === key) ||
    DESTINATIONS.find((d) => d.aliases.some((a) => key.includes(a) || a.includes(key))) ||
    null
  )
}

export function findOrigin(label = '') {
  const key = label.toLowerCase().trim()
  if (!key) return null
  const hit = ORIGIN_ALIASES.find(([alias]) => key.includes(alias) || alias.includes(key))
  return hit ? ORIGINS[hit[1]] : null
}

/**
 * Generic fallback so unknown destinations still produce a plan.
 * It is clearly labelled as a template, never as live inventory.
 */
export function genericDestination(name) {
  const clean = name.charAt(0).toUpperCase() + name.slice(1)
  const hash = [...name.toLowerCase()].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const center = { lat: 20 + (hash % 900) / 100, lng: 72 + (hash % 700) / 100 }
  const p = (dLat, dLng) => ({ lat: center.lat + dLat, lng: center.lng + dLng })
  return {
    id: 'generic-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: clean,
    state: 'Offline template',
    generic: true,
    aliases: [],
    gateway: { airport: 'TBD', station: `${clean} Junction`, ...center },
    center,
    summary: `A generic offline template for ${clean}. Prices and places are sample data. Add real inventory in server/data/destinations.js.`,
    tags: ['heritage', 'food', 'markets'],
    costFactor: 1,
    mealBase: { breakfast: 150, lunch: 400, dinner: 500 },
    localTip: 'This city is not in the offline database, so the plan uses a sample template.',
    attractions: [
      { id: 'g-fort', name: `${clean} Old Fort`, ...p(0.012, 0.008), fee: 100, durationMin: 90, area: 'Old Town', tags: ['heritage'], indoor: false, crowd: 'medium', slot: 'morning', note: 'Sample sight. Swap in real inventory in the data file.' },
      { id: 'g-museum', name: `${clean} City Museum`, ...p(0.003, 0.004), fee: 60, durationMin: 60, area: 'Central', tags: ['heritage', 'art'], indoor: true, crowd: 'low', slot: 'any', note: 'Sample indoor stop.' },
      { id: 'g-lake', name: `${clean} Lakeside Walk`, ...p(-0.006, 0.011), fee: 0, durationMin: 60, area: 'Lakefront', tags: ['nature'], indoor: false, crowd: 'low', slot: 'evening', note: 'Sample outdoor stop.' },
      { id: 'g-temple', name: `${clean} Main Temple`, ...p(0.007, -0.005), fee: 0, durationMin: 45, area: 'Old Town', tags: ['temples'], indoor: false, crowd: 'high', slot: 'morning', note: 'Sample temple stop.' },
      { id: 'g-garden', name: `${clean} Botanical Garden`, ...p(-0.01, -0.003), fee: 40, durationMin: 60, area: 'North', tags: ['nature'], indoor: false, crowd: 'low', slot: 'afternoon', note: 'Sample garden stop.' },
    ],
    restaurants: [
      { id: 'g-b1', name: `${clean} Morning Tiffin`, meal: 'breakfast', ...p(0.002, 0.002), specialty: 'Local breakfast plate and filter coffee', price: 150, area: 'Central', veg: true, note: 'Sample café.' },
      { id: 'g-b2', name: 'The Corner Bakery', meal: 'breakfast', ...p(0.005, 0.006), specialty: 'Bun maska and chai', price: 120, area: 'Old Town', veg: true, note: 'Sample bakery.' },
      { id: 'g-l1', name: `${clean} Heritage Thali`, meal: 'lunch', ...p(0.008, 0.007), specialty: 'Regional thali', price: 380, area: 'Old Town', veg: true, note: 'Sample thali house.' },
      { id: 'g-l2', name: 'Bazaar Kitchen', meal: 'lunch', ...p(0.004, 0.009), specialty: 'Street food platter', price: 260, area: 'Market', veg: false, note: 'Sample street-food kitchen.' },
      { id: 'g-d1', name: `${clean} Terrace Dining`, meal: 'dinner', ...p(-0.002, 0.004), specialty: 'Grilled catch of the day', price: 550, area: 'Lakefront', veg: false, note: 'Sample dinner spot.' },
      { id: 'g-d2', name: 'Old Town Kitchen', meal: 'dinner', ...p(0.006, -0.002), specialty: 'Slow-cooked local curry', price: 480, area: 'Old Town', veg: false, note: 'Sample dinner spot.' },
    ],
    markets: [
      { id: 'g-mkt1', name: `${clean} Central Market`, ...p(0.003, 0.011), buy: ['local handicraft', 'spices', 'textiles'], timing: '10:00–20:00', note: 'Sample market.' },
      { id: 'g-mkt2', name: 'Old Town Bazaar', ...p(0.009, -0.001), buy: ['souvenirs', 'street snacks'], timing: '11:00–19:00', note: 'Sample bazaar.' },
    ],
    hotels: [
      { id: 'g-h1', name: `The ${clean} Courtyard`, area: 'Central', ...p(0.004, 0.003), stars: 3, rating: 4.3, price: 3400, amenities: ['Breakfast', 'Wi-Fi', 'Terrace'], vibe: 'Value', note: 'Sample hotel close to the main sights.' },
      { id: 'g-h2', name: `${clean} Heritage House`, area: 'Old Town', ...p(0.007, 0.006), stars: 4, rating: 4.6, price: 6200, amenities: ['Courtyard', 'Restaurant', 'Airport pickup'], vibe: 'Heritage stay', note: 'Sample heritage hotel.' },
      { id: 'g-h3', name: 'Lakeside Retreat', area: 'Lakefront', ...p(-0.003, 0.012), stars: 4, rating: 4.2, price: 5200, amenities: ['Lake view', 'Pool', 'Breakfast'], vibe: 'Quiet', note: 'Sample lakeside hotel.' },
      { id: 'g-h4', name: `${clean} Grand`, area: 'North', ...p(-0.012, -0.002), stars: 5, rating: 4.5, price: 9800, amenities: ['Spa', 'Pool', 'Fine dining'], vibe: 'Splurge', note: 'Sample premium hotel.' },
    ],
  }
}
