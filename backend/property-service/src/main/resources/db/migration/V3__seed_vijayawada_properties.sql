-- Realistic Vijayawada, Andhra Pradesh demonstration seed data (Phase 4)
-- Note: Verification and ownership fields reflect demonstration statuses only; no fabricated approvals or PII.

INSERT INTO properties (
    id, property_code, agent_id, agent_name, agent_email, agent_verified,
    title, description, category, transaction_type, status, verification_status,
    price, negotiable, property_condition, furnishing_status,
    state_name, district, city, locality, full_address, pin_code, latitude, longitude,
    bedrooms, bathrooms, balconies, floor_number, total_floors, parking, facing_direction, property_age,
    society_name, maintenance_charges, monthly_rent, security_deposit, lease_duration_months,
    lift_available, water_supply, security_available,
    survey_number, land_classification, road_access, road_width_ft, land_use, boundary_details,
    nearby_infrastructure, nearby_schools, nearby_hospitals, nearby_transport, nearby_shopping,
    is_featured, archived, version
) VALUES
(
    1001, 'EH-1001', 1, 'Ramesh Babu Koneru', 'ramesh.agent@estatehub.example.com', TRUE,
    'Skyline Residency 2BHK Apartment in Benz Circle',
    'Well-ventilated 2BHK east-facing apartment near MG Road and Benz Circle junction with covered car parking, municipal drinking water connection, and lift access.',
    'APARTMENT', 'BUY', 'ACTIVE', 'VERIFIED',
    4850000.00, TRUE, 'Ready to Move', 'Semi-Furnished',
    'Andhra Pradesh', 'NTR', 'Vijayawada', 'Benz Circle', 'MG Road, Near Benz Circle Flyover, Vijayawada', '520010', 16.5015000, 80.6545000,
    2, 2, 2, 3, 5, '1 Covered Car Parking', 'East', '3 Years',
    'Skyline Residency', 2200.00, NULL, NULL, NULL,
    TRUE, 'Municipal & Borewell', TRUE,
    NULL, NULL, NULL, NULL, NULL, NULL,
    '500m from MG Road commercial corridor', 'Atkinson Senior Secondary School (1.1 km), Nalanda Vidya Niketan (1.4 km)', 'Ramesh Hospitals (0.8 km), Manipal Hospital (3.5 km)', 'Benz Circle Bus Terminal (0.4 km), Vijayawada Railway Station (4.2 km)', 'PVP Square Mall (1.3 km), Trendset Mall (0.9 km)',
    TRUE, FALSE, 0
),
(
    1002, 'EH-1002', 2, 'Srilakshmi Devi Mandala', 'srilakshmi.agent@estatehub.example.com', TRUE,
    'Greenfield Enclave 3BHK Corner Apartment',
    'Spacious 3BHK corner flat in Patamata featuring modular kitchen, two balconies overlooking green avenue, and 24/7 gated security.',
    'APARTMENT', 'BUY', 'ACTIVE', 'VERIFIED',
    6900000.00, FALSE, 'Ready to Move', 'Fully Furnished',
    'Andhra Pradesh', 'NTR', 'Vijayawada', 'Patamata', 'Auto Nagar Main Road, Patamata, Vijayawada', '520007', 16.4947000, 80.6656000,
    3, 3, 2, 4, 6, '1 Covered + 1 Two-Wheeler', 'North', '2 Years',
    'Greenfield Enclave', 2800.00, NULL, NULL, NULL,
    TRUE, 'Municipal & Borewell', TRUE,
    NULL, NULL, NULL, NULL, NULL, NULL,
    'Close to Bandar Road IT & retail belt', 'NSM Public School (0.7 km)', 'Andhra Hospitals Patamata (1.0 km)', 'Patamata Bus Stop (0.5 km)', 'D-Mart Patamata (0.8 km)',
    TRUE, FALSE, 0
),
(
    1003, 'EH-1003', 3, 'Venkateswara Rao P.', 'venkatesh.agent@estatehub.example.com', TRUE,
    'Palm Grove Duplex Independent House in Poranki',
    'Newly constructed G+1 independent duplex house in a calm residential colony of Poranki with private setback garden and rainwater harvesting pit.',
    'INDEPENDENT_HOUSE', 'BUY', 'ACTIVE', 'PENDING_VERIFICATION',
    9500000.00, TRUE, 'New Construction', 'Semi-Furnished',
    'Andhra Pradesh', 'Krishna', 'Vijayawada', 'Poranki', 'Sri Sai Nagar, Poranki, Vijayawada', '521137', 16.4848000, 80.7069000,
    3, 3, 2, 0, 2, '2 Covered Parking', 'East', 'New',
    NULL, NULL, NULL, NULL, NULL,
    FALSE, 'Borewell & Municipal Line', TRUE,
    NULL, NULL, '40ft Blacktop Road', 40.00, NULL, NULL,
    'Rapidly developing residential belt off Bandar Highway', 'Capital Public School (0.9 km)', 'Kamineni Hospital Poranki (1.5 km)', 'Poranki Center (0.8 km)', 'Reliance Smart Poranki (0.7 km)',
    TRUE, FALSE, 0
),
(
    1004, 'EH-1004', 1, 'Ramesh Babu Koneru', 'ramesh.agent@estatehub.example.com', TRUE,
    'Krishna Crest 2BHK Rental Apartment in Moghalrajpuram',
    'Clean, bright 2BHK family apartment on a quiet residential lane in Moghalrajpuram with AC points, wardrobes, and lift access.',
    'APARTMENT', 'RENT', 'ACTIVE', 'VERIFIED',
    18500.00, FALSE, 'Well Maintained', 'Semi-Furnished',
    'Andhra Pradesh', 'NTR', 'Vijayawada', 'Moghalrajpuram', 'Christurajupuram Road, Moghalrajpuram, Vijayawada', '520010', 16.5062000, 80.6480000,
    2, 2, 1, 2, 4, '1 Covered Two-Wheeler + Open Car', 'West', '5 Years',
    'Krishna Crest', 1500.00, 18500.00, 50000.00, 11,
    TRUE, 'Municipal Water', TRUE,
    NULL, NULL, NULL, NULL, NULL, NULL,
    'Walkable to Siddhartha Academy & coaching hubs', 'VP Siddhartha Public School (0.5 km)', 'Time Hospital (0.9 km)', 'Moghalrajpuram Bus Stop (0.4 km)', 'LEPL Centro Mall (1.2 km)',
    FALSE, FALSE, 0
),
(
    1005, 'EH-1005', 4, 'Anitha Chowdary N.', 'anitha.agent@estatehub.example.com', TRUE,
    'Lakeview Gated Community 4BHK Villa in Kanuru',
    'Triplex gated villa in Kanuru with clubhouse access, solar water heater, and landscaped courtyard.',
    'VILLA', 'BUY', 'ACTIVE', 'VERIFIED',
    14500000.00, TRUE, 'Ready to Move', 'Unfurnished',
    'Andhra Pradesh', 'Krishna', 'Vijayawada', 'Kanuru', '100ft Road Enclave, Kanuru, Vijayawada', '520007', 16.4981000, 80.6884000,
    4, 4, 3, 0, 3, '2 Covered Car Bays', 'North-East', '1 Year',
    'Lakeview Villas', 4500.00, NULL, NULL, NULL,
    FALSE, '24/7 Overhead + Municipal', TRUE,
    NULL, NULL, NULL, NULL, NULL, NULL,
    'Adjacent to VR Siddhartha Engineering College zone', 'Delhi Public School Vijayawada (2.5 km)', 'Time & Help Hospitals (2.0 km)', 'Kanuru Junction (0.6 km)', 'PVP Square (4.5 km)',
    FALSE, FALSE, 0
),
(
    1006, 'EH-1006', 3, 'Venkateswara Rao P.', 'venkatesh.agent@estatehub.example.com', TRUE,
    'CRDA Approved East-Facing Residential Plot in Gannavaram',
    'Clear-title 200 sq. yard residential plot in an approved layout near Vijayawada International Airport and Medha IT Park.',
    'RESIDENTIAL_PLOT', 'BUY', 'ACTIVE', 'VERIFIED',
    4200000.00, TRUE, 'Developed Layout', NULL,
    'Andhra Pradesh', 'Krishna', 'Vijayawada', 'Gannavaram', 'Airport Approach Layout, Gannavaram, Vijayawada', '521101', 16.5304000, 80.7968000,
    NULL, NULL, NULL, NULL, NULL, NULL, 'East', NULL,
    NULL, NULL, NULL, NULL, NULL,
    FALSE, NULL, TRUE,
    'RS-214/2B', 'Residential Approved', '30ft BT Road', 30.00, 'Residential', 'Compound wall on North & East sides, corner stones marked',
    '1.8 km from Vijayawada Airport & NH-16', 'St. Johns School Gannavaram (1.2 km)', 'Pinnamaneni Siddhartha Hospital (4.5 km)', 'Gannavaram Bus Station (1.4 km)', 'Local Commercial Complex (1.0 km)',
    FALSE, FALSE, 0
),
(
    1007, 'EH-1007', 2, 'Srilakshmi Devi Mandala', 'srilakshmi.agent@estatehub.example.com', TRUE,
    'Governorpet High-Street Commercial Office Suite',
    'First-floor commercial office space on Eluru Road corridor suitable for clinics, IT teams, or financial branches.',
    'COMMERCIAL_PROPERTY', 'RENT', 'ACTIVE', 'PENDING_VERIFICATION',
    42000.00, TRUE, 'Warm Shell', 'Unfurnished',
    'Andhra Pradesh', 'NTR', 'Vijayawada', 'Governorpet', 'Eluru Road, Governorpet, Vijayawada', '520002', 16.5126000, 80.6295000,
    NULL, 2, NULL, 1, 4, 'Shared Basement Parking', 'North', '4 Years',
    'Governorpet Trade Center', 3000.00, 42000.00, 150000.00, 36,
    TRUE, 'Municipal Supply', TRUE,
    NULL, NULL, NULL, NULL, NULL, NULL,
    'High-visibility commercial hub', 'Maris Stella College (1.8 km)', 'Government General Hospital (1.0 km)', 'PNBS Bus Stand (2.2 km)', 'Besant Road Shopping Street (0.3 km)',
    FALSE, FALSE, 0
),
(
    1008, 'EH-1008', 3, 'Venkateswara Rao P.', 'venkatesh.agent@estatehub.example.com', TRUE,
    'Fertile Canal-Irrigated Agricultural Land near Kankipadu',
    'Level 2.5-acre agricultural parcel with borewell irrigation and direct panchayat road frontage near Kankipadu, Vijayawada.',
    'AGRICULTURAL_LAND', 'BUY', 'ACTIVE', 'PENDING_VERIFICATION',
    7500000.00, TRUE, 'Cultivated', NULL,
    'Andhra Pradesh', 'Krishna', 'Vijayawada', 'Kankipadu', 'Punadipadu Village Road, Kankipadu Mandal, Vijayawada', '521151', 16.4331000, 80.7689000,
    NULL, NULL, NULL, NULL, NULL, NULL, 'South', NULL,
    NULL, NULL, NULL, NULL, NULL,
    FALSE, 'Borewell & Canal', FALSE,
    'RS-88/1A', 'Wet Agricultural', '20ft Panchayat Gravel Road', 20.00, 'Agriculture', 'Live barbed-wire boundary fencing',
    '3 km from Bandar Road NH-65', 'ZPHS Kankipadu (2.5 km)', 'Kankipadu PHC (2.8 km)', 'Kankipadu Bus Stand (2.7 km)', 'Kankipadu Market Yard (3.0 km)',
    FALSE, FALSE, 0
);

INSERT INTO property_measurements (
    property_id, display_unit, carpet_area, built_up_area, super_built_up_area, balcony_area, plot_area, plot_length, plot_width, normalized_sqft
) VALUES
(1001, 'SQ_FT', 960.00, 1090.00, 1180.00, 90.00, NULL, NULL, NULL, 1180.00),
(1002, 'SQ_FT', 1320.00, 1480.00, 1620.00, 140.00, NULL, NULL, NULL, 1620.00),
(1003, 'SQ_FT', 1750.00, 2100.00, NULL, 120.00, 1800.00, 30.00, 60.00, 2100.00),
(1004, 'SQ_FT', 880.00, 990.00, 1080.00, 75.00, NULL, NULL, NULL, 1080.00),
(1005, 'SQ_FT', 2380.00, 2850.00, NULL, 220.00, 2400.00, 40.00, 60.00, 2850.00),
(1006, 'SQ_YARDS', NULL, NULL, NULL, NULL, 200.00, 40.00, 45.00, 1800.00),
(1007, 'SQ_FT', 1240.00, 1450.00, NULL, NULL, NULL, NULL, NULL, 1450.00),
(1008, 'ACRES', NULL, NULL, NULL, NULL, 2.50, NULL, NULL, 108900.00);

INSERT INTO property_images (property_id, image_url, file_name, content_type, file_size_bytes, is_cover, display_order) VALUES
(1001, 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80', 'skyline-exterior.jpg', 'image/jpeg', 180000, TRUE, 0),
(1001, 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80', 'skyline-living.jpg', 'image/jpeg', 165000, FALSE, 1),
(1002, 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80', 'greenfield-living.jpg', 'image/jpeg', 175000, TRUE, 0),
(1003, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80', 'palmgrove-house.jpg', 'image/jpeg', 210000, TRUE, 0),
(1004, 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80', 'krishnacrest-2bhk.jpg', 'image/jpeg', 160000, TRUE, 0),
(1005, 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80', 'lakeview-villa.jpg', 'image/jpeg', 240000, TRUE, 0),
(1006, 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80', 'gannavaram-plot.jpg', 'image/jpeg', 195000, TRUE, 0),
(1007, 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80', 'governorpet-office.jpg', 'image/jpeg', 170000, TRUE, 0),
(1008, 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80', 'kankipadu-land.jpg', 'image/jpeg', 185000, TRUE, 0);

INSERT INTO property_amenities (property_id, amenity_name) VALUES
(1001, 'Covered Parking'), (1001, 'Elevator Lift'), (1001, '24/7 Security'), (1001, 'Power Backup'),
(1002, 'Modular Kitchen'), (1002, 'Gymnasium'), (1002, 'CCTV Surveillance'),
(1005, 'Clubhouse'), (1005, 'Swimming Pool'), (1005, 'Gated Security');

INSERT INTO property_documents (property_id, document_type, document_name, uploaded, verification_status, remarks) VALUES
(1001, 'SALE_DEED', 'Registered Sale Deed (Redacted Demo Reference)', TRUE, 'VERIFIED', 'Demo document record reviewed for showcase'),
(1001, 'ENCUMBRANCE_CERTIFICATE', 'Encumbrance Certificate (EC)', TRUE, 'VERIFIED', 'Demo EC record checked'),
(1001, 'APPROVED_PLAN', 'APCRDA / VMC Approved Building Plan', TRUE, 'VERIFIED', 'Demo building plan record'),
(1001, 'PROPERTY_TAX', 'Municipal Property Tax Receipt', TRUE, 'PENDING_VERIFICATION', 'Uploaded; awaiting verifier review'),
(1003, 'SALE_DEED', 'Sale Deed', TRUE, 'PENDING_VERIFICATION', 'Awaiting verification team review'),
(1006, 'CRDA_APPROVAL', 'APCRDA Layout Approval', TRUE, 'VERIFIED', 'Demo layout reference'),
(1006, 'SURVEY_RECORD', 'Survey & FMB Sketch', TRUE, 'PENDING_VERIFICATION', 'Uploaded by listing agent');

INSERT INTO ownership_records (
    property_id, ownership_history_available, is_newly_developed, previous_transfers_count,
    previous_ownership_period, last_transfer_date, developer_name, land_ownership_info,
    title_status, approvals, documentary_verification_status, current_ownership_status, redacted_summary
) VALUES
(
    1001, TRUE, FALSE, 1,
    '2021 - Present (Demo Record)', '2021-06-15', 'Skyline Builders Vijayawada', 'Freehold urban residential apartment share',
    'Documented Transfer Reference Available', 'VMC Building Plan & Occupancy Reference',
    'VERIFIED_DEMO', 'VERIFIED_DEMO',
    'Demonstration record: 1 prior documented transfer recorded. Personal owner identifiers are redacted; independent legal verification is advised.'
),
(
    1003, TRUE, TRUE, 0,
    NULL, NULL, 'Palm Grove Developers', 'Developer freehold plot conversion',
    'New Property / First Sale (Demo)', 'Panchayat & Layout Reference Pending Review',
    'PENDING_VERIFICATION', 'PENDING_VERIFICATION',
    'New Property / First Sale. Supporting title documents uploaded and pending administrative review.'
),
(
    1008, FALSE, FALSE, NULL,
    NULL, NULL, NULL, NULL,
    NULL, NULL,
    'UNVERIFIED', 'UNVERIFIED',
    'Ownership history has not been provided or verified.'
);
