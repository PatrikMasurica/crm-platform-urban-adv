BEGIN;

INSERT INTO users (full_name, email, role) VALUES
('Arben Krasniqi', 'arben@demo.test', 'admin'),
('Elira Berisha', 'elira@demo.test', 'employee'),
('Dren Gashi', 'dren@demo.test', 'employee')
ON CONFLICT (email) DO NOTHING;

INSERT INTO clients (company_name, contact_person, email, phone, status) VALUES
('City Mall', 'Blerta Hoxha', 'citymall@demo.test', '044000001', 'active'),
('Nova Telecom', 'Luan Gashi', 'nova@demo.test', '044000002', 'active'),
('Fresh Market', 'Era Kelmendi', 'fresh@demo.test', '044000003', 'active'),
('Prime Motors', 'Besnik Rexha', 'prime@demo.test', '044000004', 'inactive');

INSERT INTO campaigns
(client_id, name, description, budget, start_date, end_date, status)
SELECT id, 'City Mall Winter Sale', 'Outdoor billboard campaign',
5000, CURRENT_DATE, CURRENT_DATE + 30, 'active'
FROM clients WHERE company_name = 'City Mall';

INSERT INTO campaigns
(client_id, name, description, budget, start_date, end_date, status)
SELECT id, 'Nova Telecom 5G', 'Digital and outdoor advertising',
8500, CURRENT_DATE, CURRENT_DATE + 45, 'active'
FROM clients WHERE company_name = 'Nova Telecom';

INSERT INTO campaigns
(client_id, name, description, budget, start_date, end_date, status)
SELECT id, 'Fresh Market Opening', 'Promotional campaign',
3200, CURRENT_DATE + 5, CURRENT_DATE + 25, 'planned'
FROM clients WHERE company_name = 'Fresh Market';

INSERT INTO campaigns
(client_id, name, description, budget, start_date, end_date, status)
SELECT id, 'City Mall New Collection', 'Shopping center promotion',
4200, CURRENT_DATE + 10, CURRENT_DATE + 40, 'planned'
FROM clients WHERE company_name = 'City Mall';

INSERT INTO campaigns
(client_id, name, description, budget, start_date, end_date, status)
SELECT id, 'Prime Motors Launch', 'Vehicle launch campaign',
6000, CURRENT_DATE - 30, CURRENT_DATE - 2, 'completed'
FROM clients WHERE company_name = 'Prime Motors';

INSERT INTO tasks
(campaign_id, assigned_to, title, description, priority, status, due_date)
SELECT c.id, u.id, 'Prepare billboard design',
'Finalize the creative materials', 'high', 'pending', CURRENT_DATE + 3
FROM campaigns c CROSS JOIN users u
WHERE c.name = 'City Mall Winter Sale' AND u.email = 'elira@demo.test';

INSERT INTO tasks
(campaign_id, assigned_to, title, priority, status, due_date)
SELECT c.id, u.id, 'Review campaign locations',
'medium', 'in_progress', CURRENT_DATE + 5
FROM campaigns c CROSS JOIN users u
WHERE c.name = 'Nova Telecom 5G' AND u.email = 'dren@demo.test';

INSERT INTO tasks
(campaign_id, assigned_to, title, priority, status, due_date)
SELECT c.id, u.id, 'Approve promotional materials',
'high', 'pending', CURRENT_DATE + 2
FROM campaigns c CROSS JOIN users u
WHERE c.name = 'Fresh Market Opening' AND u.email = 'arben@demo.test';

INSERT INTO notes (client_id, user_id, content)
SELECT c.id, u.id, 'Client requested additional outdoor advertising locations.'
FROM clients c CROSS JOIN users u
WHERE c.company_name = 'City Mall' AND u.email = 'arben@demo.test';

COMMIT;