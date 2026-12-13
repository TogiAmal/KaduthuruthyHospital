/**
 * Kaduthuruthy Co-operative Hospital Ltd. No. K379 (KCH)
 * Static fallback data matching data/site-content.json (strictly aligned with https://cooperativehospitalkdy.com/).
 * Live edits made by the authenticated Admin in admin.html are saved to data/site-content.json via server.js.
 */

window.KCH_DATA = {
  hospital: {
    shortName: "KCH",
    fullName: "Kaduthuruthy Co-operative Hospital",
    legalName: "The Kaduthuruthy Co-operative Hospital Ltd. No. K379",
    welcomeHeading: "Welcome to Kaduthuruthy Co-operative Hospital",
    welcomeSub: "Where Compassionate Care Meets Community Service!",
    motto: "Great medical care with perfect service.",
    established: "October 20, 1972",
    act: "Kerala Co-operative Societies Act 1969 (Act 21 of 1969)",
    overview:
      "THE KADUTHURUTHY CO-OPERATIVE HOSPITAL Ltd No K379, established in 1972 under the Kerala Co-Operative Societies Act 1969, serves Kottayam District with a motto of \"Great medical care with perfect service.\" Committed to serving the poor, it boasts a team of 30 full-time and part-time doctors, along with 50-80 medical-paramedical staff across 22 departments in its 49-bed facility. Operating solely for philanthropic purposes, not for profit making, it offers modern medical facilities to all, especially the disadvantaged. Collaborations with Caritas Hospital and Lakeshore Hospital, including super specialty doctors from these institutions, significantly enhance the range and quality of services offered.",
    mission:
      "Deliver exceptional medical care, prioritizing the underserved, with compassion and dedication, fostering health and well-being for all.",
    vision:
      "To become the premier healthcare provider, recognized for excellence, compassion, and innovation, enhancing lives and communities throughout Kottayam.",
    address: "Co-operative Hospital Kaduthuruthy, Pala Road, Kaduthuruthy P.O, Kottayam, Kerala - 686604",
    phones: {
      mobile: "+91 9495202574",
      mobileHref: "tel:+919495202574",
      landline1: "04829-282574",
      landline1Href: "tel:04829282574",
      landline2: "04829-283590",
      landline2Href: "tel:04829283590",
    },
    emails: ["kchkaduthuruthy@yahoo.co.in", "kchkaduthuruthy@gmail.com"],
    stats: [
      { value: "1972", label: "Established Oct 20, 1972", detail: "Kerala Co-operative Societies Act 1969" },
      { value: "22", label: "Departments", detail: "Centres of excellence & clinics" },
      { value: "30", label: "Doctors", detail: "Full-time and part-time consultants" },
      { value: "49", label: "Bedded Hospital", detail: "Supported by 50-80 medical & paramedical staff" },
      { value: "24 Hrs", label: "Casualty & Trauma Care", detail: "Round-the-clock emergency services" },
    ],
    collaborations: [
      {
        name: "Caritas Hospital",
        role: "Super-Specialty Collaboration",
        description:
          "Visiting super specialty doctors from Caritas Hospital serve patients at KCH, including Cardiology and Gastroenterology clinics.",
      },
      {
        name: "Lakeshore Hospital",
        role: "Super-Specialty Collaboration",
        description:
          "Collaboration with Lakeshore Hospital enhances the range and quality of specialist medical services available to the community.",
      },
    ],
  },

  heroSlides: [
    {
      id: "slide-campus",
      image: "assets/images/kch-building.jpg",
      badge: "Est. 1972 • Reg. No. K379",
      title: "Welcome to Kaduthuruthy Co-operative Hospital",
      caption: "Where Compassionate Care Meets Community Service! • Great medical care with perfect service.",
      active: true,
    },
    {
      id: "slide-welcome",
      image: "assets/images/hero-hospital.jpg",
      badge: "Pala Road, Kaduthuruthy",
      title: "Compassionate Care & Modern Facilities",
      caption: "Committed to serving the community with affordable healthcare and 24 Hours Casualty & Trauma Care.",
      active: true,
    },
    {
      id: "slide-care-team",
      image: "assets/images/care-team.jpg",
      badge: "Caritas & Lakeshore Collaborations",
      title: "30 Doctors & 22 Clinical Departments",
      caption: "49-bedded philanthropic hospital serving Kottayam District with 24 Hours Casualty & Trauma Care.",
      active: true,
    },
  ],

  departments: [
    { id: "medical", name: "Medical", category: "primary", summary: "General medical consultations, outpatient care, and chronic illness management." },
    { id: "paediatric", name: "Paediatric", category: "primary", summary: "Child and infant healthcare consultations Monday through Saturday." },
    { id: "surgical", name: "Surgical", category: "primary", summary: "General surgical consultations and inpatient surgical care." },
    { id: "orthopaedic", name: "Orthopaedic", category: "primary", summary: "Morning and evening orthopaedic clinics for bone, joint, and trauma care." },
    { id: "traumacare", name: "Traumacare", category: "primary", summary: "Specialized care for trauma patients alongside 24-hour casualty services." },
    { id: "dental", name: "Dental", category: "primary", summary: "Advanced dental care services for all age groups Monday to Saturday." },
    { id: "cardiology", name: "Cardiology", category: "super", summary: "Cardiology outpatient clinic in collaboration with Caritas Hospital." },
    { id: "nephrology", name: "Nephrology", category: "super", summary: "Specialist kidney care consultations every Thursday." },
    { id: "neurospine", name: "Neurospine", category: "super", summary: "Neurological and spine specialist consultations every Tuesday." },
    { id: "urology", name: "Urology", category: "super", summary: "Urology specialist outpatient clinic every Tuesday." },
    { id: "gastro", name: "Gastro Enterology", category: "super", summary: "Gastroenterology clinic in collaboration with Caritas Hospital." },
    { id: "pulmonology", name: "Pulmonology", category: "super", summary: "Respiratory and chest care consultations Monday to Friday." },
    { id: "dermatology", name: "Dermatology", category: "specialty", summary: "Dermatology and cosmetology outpatient consultations." },
    { id: "ent", name: "ENT", category: "specialty", summary: "Ear, Nose, and Throat outpatient consultations Monday to Thursday." },
    { id: "ophthalmology", name: "Ophthalmology", category: "specialty", summary: "Eye care consultations on Monday-Wednesday and Saturday." },
    { id: "psychiatry", name: "Psychiatry", category: "specialty", summary: "Mental health and psychiatric consultations on Tuesday & Friday." },
    { id: "anaesthesia", name: "Anaesthesia", category: "allied", summary: "On-call anaesthesiology support for surgical and emergency procedures." },
    { id: "ultrasound", name: "Ultrasound", category: "allied", summary: "High-quality ultrasound scanning services on Tuesday & Friday." },
    { id: "physiotherapy", name: "Physiotherapy", category: "allied", summary: "Rehabilitation and physiotherapy clinic Monday to Saturday." },
    { id: "dietician", name: "Dietician", category: "allied", summary: "Clinical dietician consultations on Wednesday and Friday." },
  ],

  doctors: [
    { id: "doc-1", name: "Dr. Cyriac George", qualification: "MD DTM & H", departmentId: "medical", department: "Medical", scheduleText: "Monday to Saturday • 8.30 a.m. Onwards", days: [1,2,3,4,5,6], dayLabels: ["Mon","Tue","Wed","Thu","Fri","Sat"], affiliation: "KCH Consultant" },
    { id: "doc-2", name: "Dr. Jobin V Joseph", qualification: "MD PGDO", departmentId: "medical", department: "Medical", scheduleText: "Monday to Friday 9 a.m. Onwards • Saturday 9 a.m. to 11 a.m.", days: [1,2,3,4,5,6], dayLabels: ["Mon","Tue","Wed","Thu","Fri","Sat"], affiliation: "KCH Consultant" },
    { id: "doc-3", name: "Dr. V. K. Jose", qualification: "MBBS DCH", departmentId: "paediatric", department: "Paediatric", scheduleText: "Monday to Saturday • 10 a.m. Onwards", days: [1,2,3,4,5,6], dayLabels: ["Mon","Tue","Wed","Thu","Fri","Sat"], affiliation: "KCH Consultant" },
    { id: "doc-4", name: "Dr. Sivasankaran Nair", qualification: "MBBS MS", departmentId: "surgical", department: "Surgical", scheduleText: "Monday to Saturday • 9 a.m. Onwards", days: [1,2,3,4,5,6], dayLabels: ["Mon","Tue","Wed","Thu","Fri","Sat"], affiliation: "KCH Consultant" },
    { id: "doc-5", name: "Dr. Shinto Thomas George", qualification: "MBBS DO", departmentId: "orthopaedic", department: "Orthopaedic", scheduleText: "Monday to Saturday • 9 a.m. to 12.30 p.m.", days: [1,2,3,4,5,6], dayLabels: ["Mon","Tue","Wed","Thu","Fri","Sat"], affiliation: "KCH Consultant" },
    { id: "doc-6", name: "Dr. Balavishnu D", qualification: "Ortho DNB Ortho", departmentId: "orthopaedic", department: "Orthopaedic", scheduleText: "Monday to Saturday • 4 p.m. to 5 p.m.", days: [1,2,3,4,5,6], dayLabels: ["Mon","Tue","Wed","Thu","Fri","Sat"], affiliation: "KCH Consultant" },
    { id: "doc-7", name: "Dr. Baby Stephen", qualification: "MBBS MD", departmentId: "dermatology", department: "Dermatology", scheduleText: "Wednesday • 3 p.m. - 5 p.m.", days: [3], dayLabels: ["Wed"], affiliation: "KCH Consultant" },
    { id: "doc-8", name: "Dr. Ajith Gopinath", qualification: "Cosmetologist", departmentId: "dermatology", department: "Dermatology", scheduleText: "Thursday • 9 a.m. to 11 a.m.", days: [4], dayLabels: ["Thu"], affiliation: "KCH Consultant" },
    { id: "doc-9", name: "Dr. Indu Augustine", qualification: "MBBS MS", departmentId: "ent", department: "ENT", scheduleText: "Monday - Thursday • 10 a.m. to 1 p.m.", days: [1,2,3,4], dayLabels: ["Mon","Tue","Wed","Thu"], affiliation: "KCH Consultant" },
    { id: "doc-10", name: "Dr. Beena Sadique", qualification: "MBBS DO", departmentId: "ophthalmology", department: "Ophthalmology", scheduleText: "Monday - Wednesday & Saturday • 10 a.m. to 12.30 p.m.", days: [1,2,3,6], dayLabels: ["Mon","Tue","Wed","Sat"], affiliation: "KCH Consultant" },
    { id: "doc-11", name: "Dr. Joe Jose Mathew", qualification: "MBBS, MD, DTCD", departmentId: "pulmonology", department: "Pulmonology", scheduleText: "Monday - Friday • 10 a.m. to 12 p.m. Onwards", days: [1,2,3,4,5], dayLabels: ["Mon","Tue","Wed","Thu","Fri"], affiliation: "KCH Consultant" },
    { id: "doc-12", name: "Dr. Rakesh Cherian", qualification: "MBBS MD", departmentId: "psychiatry", department: "Psychiatry", scheduleText: "Tuesday & Friday • 2 p.m. Onwards", days: [2,5], dayLabels: ["Tue","Fri"], affiliation: "KCH Consultant" },
    { id: "doc-13", name: "Dr. Johny Joseph", qualification: "MD DM", departmentId: "cardiology", department: "Cardiology", scheduleText: "Friday • 4 p.m. Onwards", days: [5], dayLabels: ["Fri"], affiliation: "Caritas Hospital" },
    { id: "doc-14", name: "Dr. Jithin S. Kumar", qualification: "MD DM", departmentId: "nephrology", department: "Nephrology", scheduleText: "Thursday • 3 p.m. Onwards", days: [4], dayLabels: ["Thu"], affiliation: "KCH Consultant" },
    { id: "doc-15", name: "Dr. Arun Oommen", qualification: "MS, MCH (Neuro) MRO", departmentId: "neurospine", department: "Neurospine", scheduleText: "Tuesday • 3 p.m. Onwards", days: [2], dayLabels: ["Tue"], affiliation: "KCH Consultant" },
    { id: "doc-16", name: "Dr. Suneendra Prasad Unni", qualification: "MS, MCH", departmentId: "urology", department: "Urology", scheduleText: "Tuesday • 4 p.m. Onwards", days: [2], dayLabels: ["Tue"], affiliation: "KCH Consultant" },
    { id: "doc-17", name: "Dr. Deepak Thomas", qualification: "MBBS, MD, DM", departmentId: "gastro", department: "Gastro Enterology", scheduleText: "Wednesday • 4.30 p.m. Onwards", days: [3], dayLabels: ["Wed"], affiliation: "Caritas Hospital" },
    { id: "doc-18", name: "Dr. Dominic Mathew", qualification: "Anaesthesia", departmentId: "anaesthesia", department: "Anaesthesia", scheduleText: "On call", days: [0,1,2,3,4,5,6], dayLabels: ["On Call"], affiliation: "KCH Consultant", onCall: true },
    { id: "doc-19", name: "Dr. Regi Thomas", qualification: "MBBS DMRD", departmentId: "ultrasound", department: "Ultrasound", scheduleText: "Tuesday & Friday • 10 a.m. to 1 p.m.", days: [2,5], dayLabels: ["Tue","Fri"], affiliation: "KCH Consultant" },
    { id: "doc-20", name: "Ms. Arja Devadas", qualification: "MPT", departmentId: "physiotherapy", department: "Physiotherapy", scheduleText: "Monday to Saturday • 10 a.m. to 1 p.m.", days: [1,2,3,4,5,6], dayLabels: ["Mon","Tue","Wed","Thu","Fri","Sat"], affiliation: "KCH Rehabilitation" },
    { id: "doc-21", name: "Runa Elizabeth Cherian", qualification: "Dietician", departmentId: "dietician", department: "Dietician", scheduleText: "Friday • 10 a.m. to 1 p.m.", days: [5], dayLabels: ["Fri"], affiliation: "KCH Nutrition" },
    { id: "doc-22", name: "Maria Sony", qualification: "Dietician", departmentId: "dietician", department: "Dietician", scheduleText: "Wednesday • 10 a.m. to 1 p.m.", days: [3], dayLabels: ["Wed"], affiliation: "KCH Nutrition" },
    { id: "doc-23", name: "Dr. Elizebeth Antony", qualification: "BDS", departmentId: "dental", department: "Dental", scheduleText: "Monday to Saturday • 10 a.m. to 5.30 p.m.", days: [1,2,3,4,5,6], dayLabels: ["Mon","Tue","Wed","Thu","Fri","Sat"], affiliation: "KCH Dental" },
  ],

  facilities: [
    { title: "24 Hours Casualty", badge: "24/7 Emergency", description: "Round-the-clock emergency services to handle any medical emergency." },
    { title: "Traumacare", badge: "Specialized Care", description: "Specialized care for trauma patients." },
    { title: "MEDISEP Insurance", badge: "Insurance Support", description: "Insurance services to ensure accessible healthcare." },
    { title: "Well Equipped Lab", badge: "Diagnostics", description: "Modern laboratory services for precise medical testing." },
    { title: "Digital X-Ray", badge: "Radiography", description: "State-of-the-art digital radiography for accurate diagnosis." },
    { title: "Ultrasound Scanning", badge: "Imaging", description: "High-quality ultrasound services for various diagnostic needs." },
    { title: "Rehab", badge: "Recovery", description: "Comprehensive rehabilitation services to aid recovery and improve quality of life." },
    { title: "Dental", badge: "Oral Care", description: "Advanced dental care services for all age groups." },
    { title: "Ambulance & Canteen", badge: "Support Services", description: "Prompt and efficient ambulance services for emergencies alongside hospital canteen facilities." },
  ],

  communityPrograms: [
    { title: "Family Welfare Programs", description: "Acting as an agent of the Health Department, we promote family welfare programs to improve community health." },
    { title: "Service Projects", description: "We organize projects such as Family Welfare Clinics, Medical Camps in rural areas, Blood Banks, and Ambulance Services." },
    { title: "Paramedical Courses", description: "We conduct paramedical courses to educate and empower future healthcare professionals." },
    { title: "Free Medical Camps", description: "Regular free medical camps to provide essential healthcare services to underserved populations." },
  ],

  recentEvents: [
    {
      id: "evt-doctors-day",
      title: "St. Michael's HSS Kaduthuruthy Doctor's Day Celebration",
      date: "Community Event",
      description: "Doctor's Day celebration conducted in association with St. Michael's HSS Kaduthuruthy honoring community healthcare service.",
    },
  ],
};
