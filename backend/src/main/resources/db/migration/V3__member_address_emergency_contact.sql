ALTER TABLE members ADD COLUMN address VARCHAR(300);
ALTER TABLE members ADD COLUMN emergency_contact_name VARCHAR(160);
ALTER TABLE members ADD COLUMN emergency_contact_phone VARCHAR(32);

UPDATE members
SET address = '42 Peters Road, Royapettah, Chennai 600014',
    emergency_contact_name = 'Khadija Rahman',
    emergency_contact_phone = '+91 98400 11229'
WHERE id = 'mem-001';

UPDATE members
SET address = '18 Thillai Nagar Main Rd, Tiruchirappalli 620018',
    emergency_contact_name = 'Zainab Yusuf',
    emergency_contact_phone = '+91 98401 44559'
WHERE id = 'mem-104';

UPDATE members
SET address = '7 KK Nagar East, Madurai 625020',
    emergency_contact_name = 'Dr. Ibrahim Ali',
    emergency_contact_phone = '+91 94432 77890'
WHERE id = 'mem-218';

UPDATE members
SET address = '25 Medical College Rd, Thanjavur 613004',
    emergency_contact_name = 'Salma Farooq',
    emergency_contact_phone = '+91 98945 22115'
WHERE id = 'mem-515';
