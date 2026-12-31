import { AdminLogEntry, ClaimRecord, ItemReport, NotificationItem, UserProfile } from '../types';

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();

export const DEMO_USERS: UserProfile[] = [
  {
    uid: 'demo-student-1',
    name: 'Aarav Sharma',
    email: '23e41a05a2@sicet.ac.in',
    role: 'student',
    rollNumber: '23E41A05A2',
    department: 'CSE',
    yearOrDesignation: 'III Year B.Tech • Sec B',
    phone: '+91 98480 11223',
    preferredTheme: 'midnight',
    emailVerified: true,
    createdAt: hoursAgo(240),
    demoAccount: true
  },
  {
    uid: 'demo-student-2',
    name: 'Niharika Reddy',
    email: '22e41a0548@sicet.ac.in',
    role: 'student',
    rollNumber: '22E41A0548',
    department: 'CSE (AI & ML)',
    yearOrDesignation: 'IV Year B.Tech • Sec A',
    phone: '+91 99120 44556',
    preferredTheme: 'midnight',
    emailVerified: true,
    createdAt: hoursAgo(320),
    demoAccount: true
  },
  {
    uid: 'demo-faculty-1',
    name: 'Dr. Kavitha Rao',
    email: 'kavitha.cse@sicet.ac.in',
    role: 'faculty',
    rollNumber: 'FAC-CSE-014',
    department: 'CSE',
    yearOrDesignation: 'Associate Professor & Exam Cell Coordinator',
    phone: '+91 94401 77889',
    preferredTheme: 'light',
    emailVerified: true,
    createdAt: hoursAgo(500),
    demoAccount: true
  },
  {
    uid: 'demo-admin-1',
    name: 'Campus Lost & Found Desk',
    email: 'admin.desk@sicet.ac.in',
    role: 'admin',
    rollNumber: 'ADMIN-SICET-01',
    department: 'MBA / Administration',
    yearOrDesignation: 'SICET Security & Student Affairs Admin',
    phone: '+91 90000 50151',
    preferredTheme: 'midnight',
    emailVerified: true,
    createdAt: hoursAgo(720),
    demoAccount: true
  }
];

export const SEED_ITEMS: ItemReport[] = [
  {
    id: 'item-casio-found',
    type: 'found',
    title: 'Casio fx-991EX Classwiz Scientific Calculator',
    category: 'Calculators',
    description:
      'Found black Casio fx-991EX Classwiz calculator left on the second floor reading table near the reference section. Has a faint blue sticker mark on the slide-on cover.',
    campusZone: 'Central Library',
    locationDetail: '2nd Floor Reading Hall, Row 4',
    dateOccurred: hoursAgo(5),
    createdAt: hoursAgo(4.5),
    updatedAt: hoursAgo(4.5),
    status: 'found',
    moderationStatus: 'approved',
    featured: true,
    urgent: true,
    anonymous: false,
    reporterId: 'demo-student-2',
    reporterName: 'Niharika Reddy',
    reporterRollNumber: '22E41A0548',
    reporterDepartment: 'CSE (AI & ML)',
    verificationQuestion: 'What color sticker or initials are written inside the sliding protective cover?',
    syncState: 'synced'
  },
  {
    id: 'item-casio-lost',
    type: 'lost',
    title: 'Lost Casio fx-991EX Scientific Calculator before M3 Exam',
    category: 'Calculators',
    description:
      'Misplaced my black Casio fx-991EX scientific calculator after revising for Mathematics-III at the Central Library reading hall. Urgent because exam is tomorrow morning.',
    campusZone: 'Central Library',
    locationDetail: 'Reading Room, Near ECE/CSE Journals',
    dateOccurred: hoursAgo(6),
    createdAt: hoursAgo(5.8),
    updatedAt: hoursAgo(5.8),
    status: 'lost',
    moderationStatus: 'approved',
    urgent: true,
    reporterId: 'demo-student-1',
    reporterName: 'Aarav Sharma',
    reporterRollNumber: '23E41A05A2',
    reporterDepartment: 'CSE',
    verificationHint: 'Blue geometric sticker inside cover + initials A.S.',
    syncState: 'synced'
  },
  {
    id: 'item-idcard-found',
    type: 'found',
    title: 'II-II CSE College ID Card (Lanyard Included)',
    category: 'ID Cards',
    description:
      'Found a Sri Indu College of Engineering & Technology student ID card with royal blue SICET lanyard near the Canteen billing counter.',
    campusZone: 'Canteen & Food Court',
    locationDetail: 'Near Cold Beverage Counter',
    dateOccurred: hoursAgo(3),
    createdAt: hoursAgo(2.8),
    updatedAt: hoursAgo(2.8),
    status: 'found',
    moderationStatus: 'approved',
    featured: true,
    urgent: true,
    anonymous: false,
    reporterId: 'demo-faculty-1',
    reporterName: 'Dr. Kavitha Rao',
    reporterRollNumber: 'FAC-CSE-014',
    reporterDepartment: 'CSE',
    extractedRollNumber: '23E41A05A2',
    extractedName: 'Aarav Sharma',
    privacySensitive: true,
    verificationQuestion: 'Confirm the last 4 digits of your SICET Roll Number and Blood Group printed on the ID card.',
    syncState: 'synced'
  },
  {
    id: 'item-lenovo-charger-lost',
    type: 'lost',
    title: 'Lenovo 65W USB-C Laptop Charger',
    category: 'Chargers & Electronics',
    description:
      'Left my black Lenovo 65W Type-C laptop power adapter plugged into the socket in CSE Lab 304 after the Web Technologies lab session.',
    campusZone: 'CSE / IT Block',
    locationDetail: '3rd Floor, Lab 304 (Row C)',
    dateOccurred: hoursAgo(14),
    createdAt: hoursAgo(13),
    updatedAt: hoursAgo(13),
    status: 'lost',
    moderationStatus: 'approved',
    reporterId: 'demo-student-2',
    reporterName: 'Niharika Reddy',
    reporterRollNumber: '22E41A0548',
    reporterDepartment: 'CSE (AI & ML)',
    verificationHint: 'Velcro cable tie with orange dot label',
    syncState: 'synced'
  },
  {
    id: 'item-lab-record-found',
    type: 'found',
    title: 'DBMS & Operating Systems Spiral Lab Record Book',
    category: 'Lab Records & Notes',
    description:
      'Found a blue spiral-bound SICET Lab Record notebook left on the front row chairs inside the Main Auditorium after the placement orientation seminar.',
    campusZone: 'Auditorium / Seminar Hall',
    locationDetail: 'Front Row, Left Aisle',
    dateOccurred: hoursAgo(18),
    createdAt: hoursAgo(17),
    updatedAt: hoursAgo(17),
    status: 'found',
    moderationStatus: 'pending_review',
    anonymous: true,
    reporterId: 'demo-student-2',
    reporterName: 'Anonymous Finder',
    reporterDepartment: 'SICET Campus',
    verificationQuestion: 'Which subject name and roll number series is written on the index page?',
    syncState: 'synced'
  },
  {
    id: 'item-bottle-found',
    type: 'found',
    title: 'Milton Insulated Steel Water Bottle (Matte Teal)',
    category: 'Bags & Bottles',
    description:
      'Matte teal 1L stainless steel water bottle picked up near the basketball court benches after evening sports practice.',
    campusZone: 'Sports Ground',
    locationDetail: 'Basketball Court Bench #2',
    dateOccurred: hoursAgo(26),
    createdAt: hoursAgo(25),
    updatedAt: hoursAgo(25),
    status: 'found',
    moderationStatus: 'approved',
    reporterId: 'demo-faculty-1',
    reporterName: 'Dr. Kavitha Rao',
    reporterRollNumber: 'FAC-CSE-014',
    reporterDepartment: 'CSE',
    verificationQuestion: 'What sticker or dent mark is on the base of the bottle?',
    syncState: 'synced'
  },
  {
    id: 'item-earbuds-recovered',
    type: 'found',
    title: 'OnePlus Nord Buds 2 Charging Case (White)',
    category: 'Chargers & Electronics',
    description:
      'Found near Bus Bay #7 (Ibrahimpatnam - LB Nagar route stop) during morning arrival. Successfully handed over via 4-digit OTP.',
    campusZone: 'Bus Bay / Main Gate',
    locationDetail: 'Route #7 Boarding Bay',
    dateOccurred: hoursAgo(52),
    createdAt: hoursAgo(50),
    updatedAt: hoursAgo(30),
    status: 'recovered',
    moderationStatus: 'approved',
    reporterId: 'demo-student-1',
    reporterName: 'Aarav Sharma',
    reporterRollNumber: '23E41A05A2',
    reporterDepartment: 'CSE',
    verificationQuestion: 'Describe the protective silicone case color or serial suffix.',
    recoveredAt: hoursAgo(30),
    recoveredClaimId: 'claim-recovered-1',
    syncState: 'synced'
  },
  {
    id: 'item-backpack-lost',
    type: 'lost',
    title: 'Wildcraft Navy Laptop Backpack with Drawing Sheet Tube',
    category: 'Bags & Bottles',
    description:
      'Left a navy blue Wildcraft backpack near the Main Block examination notice board while checking seating allotment.',
    campusZone: 'Main Block',
    locationDetail: 'Ground Floor Exam Notice Board',
    dateOccurred: hoursAgo(9),
    createdAt: hoursAgo(8.5),
    updatedAt: hoursAgo(8.5),
    status: 'lost',
    moderationStatus: 'approved',
    urgent: true,
    reporterId: 'demo-student-1',
    reporterName: 'Aarav Sharma',
    reporterRollNumber: '23E41A05A2',
    reporterDepartment: 'CSE',
    syncState: 'synced'
  }
];

export const SEED_CLAIMS: ClaimRecord[] = [
  {
    id: 'claim-casio-pending',
    itemId: 'item-casio-found',
    itemTitle: 'Casio fx-991EX Classwiz Scientific Calculator',
    itemType: 'found',
    itemCategory: 'Calculators',
    campusZone: 'Central Library',
    matchedCounterpartId: 'item-casio-lost',
    claimantId: 'demo-student-1',
    claimantName: 'Aarav Sharma',
    claimantRollNumber: '23E41A05A2',
    claimantDepartment: 'CSE',
    finderId: 'demo-student-2',
    finderName: 'Niharika Reddy',
    verificationAnswer: 'It has a small blue hexagon sticker and my initials "A.S." written in silver marker inside the cover.',
    additionalNotes: 'I can meet at Central Library Desk at 1:15 PM lunch break.',
    status: 'pending',
    handoverOtp: '4829',
    createdAt: hoursAgo(2),
    updatedAt: hoursAgo(2),
    syncState: 'synced'
  },
  {
    id: 'claim-recovered-1',
    itemId: 'item-earbuds-recovered',
    itemTitle: 'OnePlus Nord Buds 2 Charging Case (White)',
    itemType: 'found',
    itemCategory: 'Chargers & Electronics',
    campusZone: 'Bus Bay / Main Gate',
    claimantId: 'demo-student-2',
    claimantName: 'Niharika Reddy',
    claimantRollNumber: '22E41A0548',
    claimantDepartment: 'CSE (AI & ML)',
    finderId: 'demo-student-1',
    finderName: 'Aarav Sharma',
    verificationAnswer: 'Matte mint silicone sleeve with a tiny crack on the hinge.',
    status: 'recovered',
    handoverOtp: '7391',
    otpVerifiedAt: hoursAgo(30),
    createdAt: hoursAgo(45),
    updatedAt: hoursAgo(30),
    syncState: 'synced'
  }
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    userId: 'demo-student-1',
    title: '94% Smart Match Found!',
    message: 'Your lost Casio fx-991EX matches a Found Calculator reported at Central Library.',
    type: 'match',
    relatedItemId: 'item-casio-found',
    read: false,
    createdAt: hoursAgo(4)
  },
  {
    id: 'notif-2',
    userId: 'demo-student-1',
    title: 'College ID Card Alert (23E41A05A2)',
    message: 'An ID card matching your roll number was found at Canteen & Food Court by Dr. Kavitha Rao.',
    type: 'match',
    relatedItemId: 'item-idcard-found',
    read: false,
    createdAt: hoursAgo(2.5)
  },
  {
    id: 'notif-3',
    userId: 'demo-student-2',
    title: 'New Ownership Claim Received',
    message: 'Aarav Sharma (23E41A05A2) submitted a verification answer for Casio fx-991EX.',
    type: 'claim',
    relatedItemId: 'item-casio-found',
    read: false,
    createdAt: hoursAgo(2)
  }
];

export const SEED_ADMIN_LOGS: AdminLogEntry[] = [
  {
    id: 'log-1',
    actorId: 'demo-admin-1',
    actorName: 'Campus Lost & Found Desk',
    actorRole: 'admin',
    action: 'APPROVED_FOUND_REPORT',
    targetType: 'item',
    targetId: 'item-idcard-found',
    details: 'Verified privacy blur applied on II-II CSE ID Card (23E41A••••) found at Canteen & Food Court.',
    timestamp: hoursAgo(2.7)
  },
  {
    id: 'log-2',
    actorId: 'demo-student-1',
    actorName: 'Aarav Sharma',
    actorRole: 'student',
    action: 'OTP_RECOVERY_CONFIRMED',
    targetType: 'claim',
    targetId: 'claim-recovered-1',
    details: '4-digit handover OTP verified at Bus Bay / Main Gate. OnePlus Nord Buds 2 marked Recovered.',
    timestamp: hoursAgo(30)
  }
];
