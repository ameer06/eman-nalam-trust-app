INSERT INTO funds (id, category, title_en, title_ta, target_inr, raised_inr, disbursed_inr, beneficiaries_count) VALUES
('fund-zakat', 'ZAKAT', 'Zakat Al-Mal Assistance Pool', 'ஜகாத் அல்-மால் நல நிதி', 500000, 410000, 345000, 42),
('fund-medical', 'MEDICAL', 'Emergency Medical Aid Fund', 'அவசர மருத்துவ உதவி நிதி', 350000, 285000, 240000, 19),
('fund-edu', 'EDUCATION', 'Student Scholarship & Books Fund', 'மாணவர் கல்வி உதவித்தொகை நிதி', 300000, 225000, 180000, 36),
('fund-sadaqah', 'SADAQAH', 'Monthly Food Kit & Sadaqah Pool', 'மாதாந்திர உணவு & ஸதகா நிதி', 250000, 195000, 170000, 85);

INSERT INTO members (id, membership_code, full_name, full_name_ta, role, tier, status, city, city_ta, phone, email, joined_date, valid_until, blood_group, subscription_standing) VALUES
('mem-001', 'EM-ADM-001', 'Haji Abdul Rahman', 'ஹாஜி அப்துல் ரஹ்மான்', 'ADMIN', 'PATRON', 'VERIFIED', 'Chennai Central', 'சென்னை மத்திய கிளை', '+91 98400 11223', 'admin@emaniyamottukal.org', '2021-03-15', '2027-03-31', 'O+', 'CURRENT'),
('mem-104', 'EM-MEM-104', 'Mohamed Yusuf', 'முகமது யூசுப்', 'MEMBER', 'REGULAR', 'VERIFIED', 'Tiruchirappalli', 'திருச்சிராப்பள்ளி', '+91 98401 44556', 'yusuf.m@example.org', '2023-07-10', '2027-07-31', 'B+', 'DUE'),
('mem-218', 'EM-DON-218', 'Dr. Fathima Beevi', 'டாக்டர் பாத்திமா பீவி', 'DONOR', 'PATRON', 'VERIFIED', 'Madurai', 'மதுரை', '+91 94432 77889', 'fathima.b@example.org', '2022-11-04', '2027-11-30', 'A+', 'CURRENT'),
('mem-515', 'EM-MEM-515', 'Umar Farooq', 'உமர் பாரூக்', 'MEMBER', 'REGULAR', 'PENDING', 'Thanjavur', 'தஞ்சாவூர்', '+91 98945 22110', 'umar.farooq@example.org', '2026-12-02', '2027-12-31', 'O-', 'DUE');

INSERT INTO subscriptions (id, member_code, member_name, period_en, plan_en, amount_inr, due_date, paid_date, receipt_no, payment_method, status) VALUES
('sub-2026-12', 'EM-MEM-104', 'Mohamed Yusuf', 'December 2026', 'Monthly Member', 500, '2026-12-25', NULL, NULL, NULL, 'DUE'),
('sub-2026-11', 'EM-MEM-104', 'Mohamed Yusuf', 'November 2026', 'Monthly Member', 500, '2026-11-25', '2026-11-18', 'EM-RCP-2026-1104', 'UPI', 'PAID'),
('sub-2026-09-ov', 'EM-MEM-515', 'Umar Farooq', 'Annual Renewal 2026-27', 'Annual Regular', 5500, '2026-12-05', NULL, NULL, NULL, 'OVERDUE');

INSERT INTO donations (id, receipt_no, fund_id, fund_title, category, donor_name, amount_inr, donated_date, method, anonymous) VALUES
('don-001', 'EM-DON-2026-8841', 'fund-medical', 'Emergency Medical Aid Fund', 'MEDICAL', 'Dr. Fathima Beevi', 25000, '2026-12-08', 'NEFT', FALSE),
('don-002', 'EM-DON-2026-8812', 'fund-zakat', 'Zakat Al-Mal Assistance Pool', 'ZAKAT', 'Well-Wisher', 50000, '2026-12-03', 'UPI', TRUE);

INSERT INTO welfare_applications (id, case_code, applicant_name, category, title, description, requested_inr, approved_inr, city, submitted_date, status, reviewer_note) VALUES
('wel-101', 'EM-WLF-2026-101', 'Syed Ibrahim', 'MEDICAL', 'Post-Surgery Dialysis Support', 'Requesting monthly medical assistance for 3 dialysis sessions.', 18000, NULL, 'Coimbatore', '2026-12-09', 'UNDER_REVIEW', 'Hospital prescription verified.'),
('wel-102', 'EM-WLF-2026-102', 'Ruqayyah Banu', 'EDUCATION', 'Nursing College Semester Fee Support', 'First-year B.Sc Nursing tuition gap support.', 22000, 22000, 'Madurai', '2026-11-28', 'APPROVED', 'Approved under Student Scholarship Fund.'),
('wel-104', 'EM-WLF-2026-104', 'Ismail Sheriff', 'EMERGENCY', 'Monsoon Roof Repair Relief', 'Urgent roof sheet replacement after heavy rain.', 12000, NULL, 'Vellore', '2026-12-11', 'PENDING', NULL);

INSERT INTO trust_events (id, event_type, title, summary, event_date, location, spots_total, spots_filled) VALUES
('evt-1', 'DRIVE', 'Monthly Food Kit Distribution Drive', 'Packing and distributing 120 dry-ration kits.', '20 Dec 2026 • 09:30 AM', 'Chennai Central Hall', 40, 28),
('evt-2', 'CAMP', 'Student Scholarship Verification Camp', 'Document verification for 2027 academic scholarships.', '27 Dec 2026 • 10:00 AM', 'Tiruchirappalli Chapter Office', 60, 44);

INSERT INTO volunteer_tasks (id, title, drive_name, city, task_date, hours_estimate, status, assigned_to) VALUES
('vol-t1', 'Ration Kit Packing & Dispatch', 'Chennai Food Kit Drive', 'Chennai Central', '20 Dec 2026', 4, 'OPEN', NULL),
('vol-t2', 'Hospital Verification Visit', 'Medical Aid Assessment', 'Coimbatore', '15 Dec 2026', 3, 'ASSIGNED', 'Aisha Siddiqa');

INSERT INTO notifications (id, category, title_en, title_ta, body_en, body_ta, created_label, is_read) VALUES
('not-01', 'SUBSCRIPTION', 'December Subscription Due', 'டிசம்பர் மாத சந்தா நினைவூட்டல்', 'Monthly member contribution of ₹500 is due by 25 Dec 2026.', 'மாதாந்திர உறுப்பினர் சந்தா ₹500 வரும் 25 டிசம்பர் 2026-க்குள் செலுத்தவும்.', '2h ago', FALSE),
('not-02', 'TRUST', 'New Member Applications Pending', 'புதிய உறுப்பினர் விண்ணப்பங்கள் நிலுவையில்', 'Umar Farooq (Thanjavur) is awaiting admin verification.', 'உமர் பாரூக் (தஞ்சாவூர்) சரிபார்ப்புக்காக காத்திருக்கிறார்.', '5h ago', FALSE);
