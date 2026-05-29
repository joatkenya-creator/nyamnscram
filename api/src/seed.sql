-- ============================================================
--  Seed data — only runs the first time (when categories empty).
--  Mirrors the original static menu so the live site looks
--  identical out of the box, then everything is editable in /admin.
-- ============================================================

-- Categories
WITH c AS (
  INSERT INTO categories (name, color, sort_order) VALUES
    ('Mains',        '#D4AF37', 1),
    ('Street Bites', '#D4AF37', 2),
    ('Sides',        '#16a34a', 3),
    ('Drinks',       '#0891b2', 4)
  RETURNING id, name
)
INSERT INTO menu_items (category_id, name, description, price, image_url, available, featured, spice_level, sort_order)
SELECT c.id, m.name, m.description, m.price, m.image_url, true, m.featured, m.spice_level, m.sort_order
FROM (VALUES
  ('Mains',        'Jerk Chicken Quarter', 'Quarter chicken, rice & peas, coleslaw.',            550,  '/assets/images/about-packaging.jpg', true,  'medium', 1),
  ('Mains',        'Jerk Chicken Half',    'Half chicken, rice & peas, coleslaw.',               950,  '/assets/images/menu-jerk-classics.jpg', false, 'medium', 2),
  ('Mains',        'Jerk Pork Ribs',       'Slow-smoked ribs with festival dumplings.',          1200, '/assets/images/menu-jerk-classics.jpg', false, 'hot',    3),
  ('Mains',        'Jerk Fish',            'Caribbean-style jerk fish with rice & peas.',        750,  '/assets/images/menu-soup.jpg', true,  'medium', 4),
  ('Street Bites', 'Jerk Wings (6 pcs)',         'Crispy jerk-glazed wings. Extra sauce +J$50.', 650, '/assets/images/menu-lemon-wings.jpg', false, 'medium', 1),
  ('Street Bites', 'Honey Sriracha Wings (6 pcs)','Sweet heat wings with a Caribbean kick.',      650, '/assets/images/menu-honey-wings.jpg', false, 'hot',    2),
  ('Street Bites', 'Festival Dumplings',         'Sweet fried dumplings — the soul of street food.',250,'/assets/images/menu-plain-wings.jpg', false, 'none',   3),
  ('Sides',        'Rice & Peas',          'Coconut-infused Jamaican rice and kidney beans.',    200,  NULL, false, 'none', 1),
  ('Sides',        'Fried Plantain',       'Golden caramelised ripe plantain.',                  200,  NULL, false, 'none', 2),
  ('Drinks',       'Jamaican Ginger Beer', 'Spicy island ginger beer.',                          200,  NULL, false, 'none', 1),
  ('Drinks',       'Sorrel Hibiscus',      'Chilled sorrel hibiscus drink.',                     200,  NULL, false, 'none', 2),
  ('Drinks',       'Fresh Coconut Water',  'Straight from the coconut.',                         150,  NULL, false, 'none', 3),
  ('Drinks',       'Soft Drinks',          'Assorted sodas.',                                    100,  NULL, false, 'none', 4)
) AS m(cat, name, description, price, image_url, featured, spice_level, sort_order)
JOIN c ON c.name = m.cat;

-- Announcement
INSERT INTO announcement (text, active) VALUES
  ('Now Open in Point District, Jamaica &nbsp;|&nbsp; Call Ahead Pick Up &nbsp;<a href="tel:+18763464161" class="underline font-bold">876-346-4161</a> &bull; <a href="tel:+18763851984" class="underline font-bold">876-385-1984</a> &nbsp;|&nbsp; <a href="#menu" class="underline font-bold">Order Now &rarr;</a>', true);

-- Opening hours
INSERT INTO opening_hours (day, day_order, open_time, close_time, closed) VALUES
  ('Monday',    0, '11:00', '22:00', false),
  ('Tuesday',   1, '11:00', '22:00', false),
  ('Wednesday', 2, '11:00', '22:00', false),
  ('Thursday',  3, '11:00', '22:00', false),
  ('Friday',    4, '11:00', '23:00', false),
  ('Saturday',  5, '11:00', '23:00', false),
  ('Sunday',    6, '12:00', '21:00', false);

-- Delivery zones
INSERT INTO delivery_zones (name, fee, active, sort_order) VALUES
  ('Kingston & Nearby',          300, true, 1),
  ('Half Way Tree & Liguanea',   300, true, 2),
  ('Constant Spring & Stony Hill',400, true, 3),
  ('Portmore & Spanish Town',    500, true, 4),
  ('St. Andrew & St. Catherine', 500, true, 5);

-- Gallery
INSERT INTO gallery (image_url, alt_text, sort_order) VALUES
  ('/assets/images/menu-jerk-classics.jpg', 'Slow-smoked jerk meat fresh from the grill', 1),
  ('/assets/images/menu-lemon-wings.jpg',   'Lemon pepper chicken wings', 2),
  ('/assets/images/menu-plain-wings.jpg',   'Crispy fried chicken wings', 3),
  ('/assets/images/gallery-salad.jpg',      'Fresh Caribbean coleslaw', 4);

-- Testimonials (blended from the "Feedback from Nyamers" concept)
INSERT INTO testimonials (name, location, rating, text, active, sort_order) VALUES
  ('Marlon B.',  'Kingston',      5, 'The jerk chicken is the real deal — smoky, spicy and packed with flavour. Best on the island!', true, 1),
  ('Keisha P.',  'Portmore',      5, 'Ordered for the family and everything arrived hot and fresh. The festival dumplings are unreal.', true, 2),
  ('Andre W.',   'Half Way Tree', 5, 'Fast delivery and the honey sriracha wings have me hooked. Nyam & Scram is my go-to now.', true, 3);

-- Merch shop products (blended from the "Nyam Shop" concept)
INSERT INTO products (name, description, price, image_url, available, sort_order) VALUES
  ('Nyam & Scram Tee', 'Premium cotton branded t-shirt — wear the island.', 1500, '/assets/images/tshirt_design.jpeg', true, 1),
  ('Jerk Spice Rub',   'Our signature jerk seasoning to take home.',        800,  NULL, true, 2),
  ('Sorrel Bottle',    'Bottled Jamaican sorrel hibiscus drink.',           350,  NULL, true, 3);

-- Settings
INSERT INTO settings (key, value) VALUES
  ('phone_primary',   '876-346-4161'),
  ('phone_secondary', '876-385-1984'),
  ('whatsapp_number', '18763851984'),
  ('email',           'jack@myjackofalltrades.us'),
  ('address',         'Point District, Jamaica'),
  ('instagram',       'yumandscrum'),
  ('facebook_url',    'https://www.facebook.com/share/1E9yR1xds1/'),
  ('min_order',       '500')
ON CONFLICT (key) DO NOTHING;
