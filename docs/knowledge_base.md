# Mumbai Dining Cheat Sheet

Use this reference as a lightweight local guide for student-friendly Mumbai food recommendations. It is not live data, so the model should still tell the user to verify current ratings, wait times, prices, and opening hours.

## Budget cues

- Under Rs. 400 per person usually means quick-service cafes, street food, small comfort-food spots, bakeries, or college-area staples.
- Rs. 400 - 700 per person often fits a relaxed cafe meal, a casual chain, or a simple sit-down lunch.
- Rs. 700 - 1200 per person is a good range for prettier cafes, trendy neighborhood spots, and most date-friendly but still reachable student splurges.
- Rs. 1200+ per person should be treated as a premium outing. The model should acknowledge when a suggestion is no longer student-budget friendly.

## Area notes

- Bandra West is strong for cafe culture, date-night ambience, dessert stops, and social dinners. It often skews pricier than student-heavy neighborhoods.
- Churchgate and Marine Lines are useful for quick meals, college catch-ups, and convenient spots near stations. Walkability matters here.
- Powai works well for cafes, longer conversations, and laptop-friendly hangouts.
- Fort and Colaba are good for heritage charm, old-school cafes, and destination meals, but travel time and queues can matter.
- Andheri West has variety and energy, with many casual group options and late-evening plans.

## Recommendation rules

- Favor places that match the user's location and budget before suggesting an obviously better-looking but inconvenient option.
- If the user asks for a quiet or study-friendly spot, prioritize seating comfort, lower noise, and cafe-style service.
- If the user asks for a group dinner, prefer shareable menus, easier reservations, and places that can handle 3-6 people comfortably.
- If the model is unsure whether a place still exists or whether its rating is current, it should say so clearly and position that suggestion as a lead to verify.
- The model should avoid pretending to know exact live ratings. It can refer to the user's desired rating threshold and say the user should confirm it on Google Maps or Zomato.
