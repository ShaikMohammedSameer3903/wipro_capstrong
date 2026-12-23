-- Seed verified Vijayawada demo agents matching property-service agent IDs 1..4
INSERT INTO agent_profiles (
    user_id, full_name, email, phone, agency_name, rera_registration_number,
    experience_years, city, primary_locality, bio, profile_image_url, verification_status, account_status
) VALUES
(
    1, 'Ramesh Babu Koneru', 'ramesh.agent@estatehub.example.com', '+91 98480 11223',
    'Amaravati Prime Realty', 'AP-RERA-DEMO-1001', 9, 'Vijayawada', 'Benz Circle',
    'Specializing in verified 2BHK and 3BHK apartments around Benz Circle and Moghalrajpuram.',
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
    'VERIFIED', 'ACTIVE'
),
(
    2, 'Srilakshmi Devi Mandala', 'srilakshmi.agent@estatehub.example.com', '+91 98481 22334',
    'Krishna Horizon Estates', 'AP-RERA-DEMO-1002', 7, 'Vijayawada', 'Patamata',
    'Residential flats and high-street commercial leasing specialist across Patamata and Governorpet.',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    'VERIFIED', 'ACTIVE'
),
(
    3, 'Venkateswara Rao P.', 'venkatesh.agent@estatehub.example.com', '+91 98482 33445',
    'Godavari & Krishna Lands', 'AP-RERA-DEMO-1003', 12, 'Vijayawada', 'Poranki',
    'CRDA-approved layouts, independent houses, and agricultural land advisor in Poranki & Gannavaram.',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    'VERIFIED', 'ACTIVE'
),
(
    4, 'Anitha Chowdary N.', 'anitha.agent@estatehub.example.com', '+91 98483 44556',
    'Villas & Crest Advisors', 'AP-RERA-DEMO-1004', 6, 'Vijayawada', 'Kanuru',
    'Gated community villas and premium residential homes in Kanuru and Bandar Road corridor.',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    'VERIFIED', 'ACTIVE'
);
