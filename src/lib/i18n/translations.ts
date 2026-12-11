import { AppLanguage } from "@/types";

export const LANGUAGE_OPTIONS: { code: AppLanguage; nativeName: string; englishName: string }[] = [
  { code: "en", nativeName: "English", englishName: "English" },
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi" },
  { code: "te", nativeName: "తెలుగు", englishName: "Telugu" },
  { code: "ta", nativeName: "தமிழ்", englishName: "Tamil" },
  { code: "kn", nativeName: "ಕನ್ನಡ", englishName: "Kannada" },
];

export type TranslationKeys = {
  brandName: string;
  tagline: string;
  navJobs: string;
  navDashboard: string;
  navApplications: string;
  navSaved: string;
  navProfile: string;
  navNotifications: string;
  navAdmin: string;
  signIn: string;
  signUp: string;
  signOut: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  browseJobs: string;
  popularCategories: string;
  featuredJobs: string;
  howItWorks: string;
  benefitsTitle: string;
  welcomeBack: string;
  totalApplications: string;
  savedJobs: string;
  underReview: string;
  interviewsScheduled: string;
  filters: string;
  clearFilters: string;
  sortBy: string;
  sortLatest: string;
  sortSalary: string;
  sortRelevant: string;
  applyNow: string;
  alreadyApplied: string;
  saveJob: string;
  saved: string;
  shareJob: string;
  noJobsFound: string;
  retry: string;
  profileCompletion: string;
  saveChanges: string;
  markAllRead: string;
  demoModeBanner: string;
};

export const translations: Record<AppLanguage, TranslationKeys> = {
  en: {
    brandName: "BharatJobs",
    tagline: "Find the Right Job. Closer to Home.",
    navJobs: "Find Jobs",
    navDashboard: "Dashboard",
    navApplications: "Applications",
    navSaved: "Saved Jobs",
    navProfile: "Profile",
    navNotifications: "Notifications",
    navAdmin: "Admin",
    signIn: "Sign In",
    signUp: "Create Account",
    signOut: "Sign Out",
    heroTitle: "Find the Right Job. Closer to Home.",
    heroSubtitle:
      "Discover verified local jobs, internships, and tech careers across Tier-2 and Tier-3 cities in India.",
    searchPlaceholder: "Job title, skills, company, or city...",
    browseJobs: "Browse Jobs",
    popularCategories: "Popular Job Categories",
    featuredJobs: "Featured Opportunities",
    howItWorks: "How BharatJobs Works",
    benefitsTitle: "Built for Indian Job Seekers",
    welcomeBack: "Welcome back",
    totalApplications: "Total Applications",
    savedJobs: "Saved Jobs",
    underReview: "Under Review",
    interviewsScheduled: "Interviews Scheduled",
    filters: "Filters",
    clearFilters: "Clear All",
    sortBy: "Sort by",
    sortLatest: "Latest Jobs",
    sortSalary: "Highest Salary",
    sortRelevant: "Most Relevant",
    applyNow: "Apply Now",
    alreadyApplied: "Already Applied",
    saveJob: "Save Job",
    saved: "Saved",
    shareJob: "Share",
    noJobsFound: "No matching jobs found",
    retry: "Retry",
    profileCompletion: "Profile Completion",
    saveChanges: "Save Changes",
    markAllRead: "Mark All Read",
    demoModeBanner: "Demo Mode: Running with sample local data. Configure Supabase env vars for live PostgreSQL & Auth.",
  },
  hi: {
    brandName: "BharatJobs",
    tagline: "सही नौकरी पाएँ, अपने घर के पास।",
    navJobs: "नौकरियाँ खोजें",
    navDashboard: "डैशबोर्ड",
    navApplications: "आवेदन",
    navSaved: "सहेजी गई नौकरियाँ",
    navProfile: "प्रोफ़ाइल",
    navNotifications: "सूचनाएँ",
    navAdmin: "एडमिन",
    signIn: "साइन इन",
    signUp: "खाता बनाएँ",
    signOut: "लॉग आउट",
    heroTitle: "Find the Right Job. Closer to Home.",
    heroSubtitle: "भारत के टियर-2 और टियर-3 शहरों में स्थानीय नौकरियाँ और इंटर्नशिप खोजें।",
    searchPlaceholder: "नौकरी, कौशल, कंपनी या शहर खोजें...",
    browseJobs: "नौकरियाँ देखें",
    popularCategories: "लोकप्रिय श्रेणियाँ",
    featuredJobs: "प्रमुख अवसर",
    howItWorks: "BharatJobs कैसे काम करता है",
    benefitsTitle: "भारतीय नौकरी चाहने वालों के लिए निर्मित",
    welcomeBack: "वापसी पर स्वागत है",
    totalApplications: "कुल आवेदन",
    savedJobs: "सहेजी गई नौकरियाँ",
    underReview: "समीक्षाधीन",
    interviewsScheduled: "निर्धारित इंटरव्यू",
    filters: "फ़िल्टर",
    clearFilters: "सभी साफ़ करें",
    sortBy: "क्रमबद्ध करें",
    sortLatest: "नवीनतम नौकरियाँ",
    sortSalary: "अधिकतम वेतन",
    sortRelevant: "सबसे प्रासंगिक",
    applyNow: "अभी आवेदन करें",
    alreadyApplied: "आवेदन किया जा चुका है",
    saveJob: "नौकरी सहेजें",
    saved: "सहेजा गया",
    shareJob: "साझा करें",
    noJobsFound: "कोई नौकरी नहीं मिली",
    retry: "पुनः प्रयास करें",
    profileCompletion: "प्रोफ़ाइल पूर्णता",
    saveChanges: "बदलाव सहेजें",
    markAllRead: "सभी पढ़ा हुआ मानें",
    demoModeBanner: "डेमो मोड: सैंपल डेटा के साथ चल रहा है। लाइव डेटाबेस के लिए Supabase कॉन्फ़िगर करें।",
  },
  te: {
    brandName: "BharatJobs",
    tagline: "సరైన ఉద్యోగం, మీ ఇంటికి దగ్గరలో.",
    navJobs: "ఉద్యోగాలు",
    navDashboard: "డ్యాష్‌బోర్డ్",
    navApplications: "దరఖాస్తులు",
    navSaved: "సేవ్ చేసినవి",
    navProfile: "ప్రొఫైల్",
    navNotifications: "నోటిఫికేషన్‌లు",
    navAdmin: "అడ్మిన్",
    signIn: "సైన్ ఇన్",
    signUp: "ఖాతా సృష్టించండి",
    signOut: "లాగ్ అవుట్",
    heroTitle: "Find the Right Job. Closer to Home.",
    heroSubtitle: "భారతదేశంలోని టైర్-2 మరియు టైర్-3 నగరాల్లో స్థానిక ఉద్యోగాలు మరియు ఇంటర్న్‌షిప్‌లను కనుగొనండి.",
    searchPlaceholder: "ఉద్యోగం, నైపుణ్యాలు, కంపెనీ లేదా నగరం...",
    browseJobs: "ఉద్యోగాలు చూడండి",
    popularCategories: "ప్రముఖ విభాగాలు",
    featuredJobs: "ప్రధాన అవకాశాలు",
    howItWorks: "BharatJobs ఎలా పనిచేస్తుంది",
    benefitsTitle: "భారతీయ అభ్యర్థుల కోసం రూపొందించబడింది",
    welcomeBack: "తిరిగి స్వాగతం",
    totalApplications: "మొత్తం దరఖాస్తులు",
    savedJobs: "సేవ్ చేసిన ఉద్యోగాలు",
    underReview: "సమీక్షలో ఉన్నాయి",
    interviewsScheduled: "ఇంటర్వ్యూలు షెడ్యూల్",
    filters: "ఫిల్టర్లు",
    clearFilters: "అన్నీ క్లియర్ చేయండి",
    sortBy: "క్రమబద్ధీకరించు",
    sortLatest: "తాజా ఉద్యోగాలు",
    sortSalary: "అధిక జీతం",
    sortRelevant: "అత్యంత సంబంధిత",
    applyNow: "ఇప్పుడే దరఖాస్తు చేయండి",
    alreadyApplied: "ఇప్పటికే దరఖాస్తు చేశారు",
    saveJob: "ఉద్యోగాన్ని సేవ్ చేయండి",
    saved: "సేవ్ చేయబడింది",
    shareJob: "షేర్ చేయండి",
    noJobsFound: "సరిపోయే ఉద్యోగాలు కనుగొనబడలేదు",
    retry: "మళ్లీ ప్రయత్నించండి",
    profileCompletion: "ప్రొఫైల్ పూర్తి శాతం",
    saveChanges: "మార్పులను సేవ్ చేయండి",
    markAllRead: "అన్నీ చదివినట్లు గుర్తించు",
    demoModeBanner: "డెమో మోడ్: నమూనా డేటాతో నడుస్తోంది. లైవ్ PostgreSQL కోసం Supabase env వేరియబుల్స్ సెట్ చేయండి.",
  },
  ta: {
    brandName: "BharatJobs",
    tagline: "சரியான வேலை, உங்கள் வீட்டிற்கு அருகில்.",
    navJobs: "வேலைகள்",
    navDashboard: "டாஷ்போர்டு",
    navApplications: "விண்ணப்பங்கள்",
    navSaved: "சேமித்தவை",
    navProfile: "சுயவிவரம்",
    navNotifications: "அறிவிப்புகள்",
    navAdmin: "நிர்வாகம்",
    signIn: "உள்நுழைக",
    signUp: "கணக்கு உருவாக்கு",
    signOut: "வெளியேறு",
    heroTitle: "Find the Right Job. Closer to Home.",
    heroSubtitle: "இந்தியாவின் Tier-2 மற்றும் Tier-3 நகரங்களில் உள்ளூர் வேலைகள் மற்றும் இன்டர்ன்ஷிப்களைக் கண்டறியுங்கள்.",
    searchPlaceholder: "வேலை, திறன், நிறுவனம் அல்லது நகரம்...",
    browseJobs: "வேலைகளைக் காண்க",
    popularCategories: "பிரபலமான பிரிவுகள்",
    featuredJobs: "சிறப்பு வாய்ப்புகள்",
    howItWorks: "BharatJobs எப்படி செயல்படுகிறது",
    benefitsTitle: "இந்திய வேலை தேடுபவர்களுக்காக உருவாக்கப்பட்டது",
    welcomeBack: "மீண்டும் வருக",
    totalApplications: "மொத்த விண்ணப்பங்கள்",
    savedJobs: "சேமித்த வேலைகள்",
    underReview: "பரிசீலனையில்",
    interviewsScheduled: "திட்டமிட்ட நேர்காணல்கள்",
    filters: "வடிகட்டிகள்",
    clearFilters: "அனைத்தையும் அழி",
    sortBy: "வரிசைப்படுத்து",
    sortLatest: "புதிய வேலைகள்",
    sortSalary: "அதிக சம்பளம்",
    sortRelevant: "மிகவும் பொருத்தமான",
    applyNow: "இப்போதே விண்ணப்பிக்கவும்",
    alreadyApplied: "ஏற்கனவே விண்ணப்பித்தீர்கள்",
    saveJob: "வேலையைச் சேமி",
    saved: "சேமிக்கப்பட்டது",
    shareJob: "பகிர்",
    noJobsFound: "பொருந்தும் வேலைகள் இல்லை",
    retry: "மீண்டும் முயற்சி",
    profileCompletion: "சுயவிவர நிறைவு",
    saveChanges: "மாற்றங்களைச் சேமி",
    markAllRead: "அனைத்தையும் படித்ததாகக் குறி",
    demoModeBanner: "டெமோ பயன்முறை: மாதிரி தரவுடன் இயங்குகிறது. நேரடி தரவுத்தளத்திற்கு Supabase-ஐ உள்ளமைக்கவும்.",
  },
  kn: {
    brandName: "BharatJobs",
    tagline: "ಸರಿಯಾದ ಉದ್ಯೋಗ, ನಿಮ್ಮ ಮನೆಗೆ ಹತ್ತಿರ.",
    navJobs: "ಉದ್ಯೋಗಗಳು",
    navDashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    navApplications: "ಅರ್ಜಿಗಳು",
    navSaved: "ಉಳಿಸಿದವು",
    navProfile: "ಪ್ರೊಫೈಲ್",
    navNotifications: "ಅಧಿಸೂಚನೆಗಳು",
    navAdmin: "ನಿರ್ವಹಣೆ",
    signIn: "ಸೈನ್ ಇನ್",
    signUp: "ಖಾತೆ ರಚಿಸಿ",
    signOut: "ಲಾಗ್ ಔಟ್",
    heroTitle: "Find the Right Job. Closer to Home.",
    heroSubtitle: "ಭಾರತದ ಟೈರ್-2 ಮತ್ತು ಟೈರ್-3 ನಗರಗಳಲ್ಲಿ ಸ್ಥಳೀಯ ಉದ್ಯೋಗಗಳು ಮತ್ತು ಇಂಟರ್ನ್‌ಶಿಪ್‌ಗಳನ್ನು ಹುಡುಕಿ.",
    searchPlaceholder: "ಉದ್ಯೋಗ, ಕೌಶಲ್ಯ, ಕಂಪನಿ ಅಥವಾ ನಗರ...",
    browseJobs: "ಉದ್ಯೋಗಗಳನ್ನು ನೋಡಿ",
    popularCategories: "ಜನಪ್ರಿಯ ವಿಭಾಗಗಳು",
    featuredJobs: "ಪ್ರಮುಖ ಅವಕಾಶಗಳು",
    howItWorks: "BharatJobs ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
    benefitsTitle: "ಭಾರತೀಯ ಉದ್ಯೋಗಾಕಾಂಕ್ಷಿಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ",
    welcomeBack: "ಮತ್ತೆ ಸ್ವಾಗತ",
    totalApplications: "ಒಟ್ಟು ಅರ್ಜಿಗಳು",
    savedJobs: "ಉಳಿಸಿದ ಉದ್ಯೋಗಗಳು",
    underReview: "ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ",
    interviewsScheduled: "ನಿಗದಿತ ಸಂದರ್ಶನಗಳು",
    filters: "ಫಿಲ್ಟರ್‌ಗಳು",
    clearFilters: "ಎಲ್ಲಾ ತೆರವುಗೊಳಿಸಿ",
    sortBy: "ವಿಂಗಡಿಸಿ",
    sortLatest: "ಇತ್ತೀಚಿನ ಉದ್ಯೋಗಗಳು",
    sortSalary: "ಹೆಚ್ಚಿನ ಸಂಬಳ",
    sortRelevant: "ಹೆಚ್ಚು ಸೂಕ್ತ",
    applyNow: "ಈಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ",
    alreadyApplied: "ಈಗಾಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಲಾಗಿದೆ",
    saveJob: "ಉದ್ಯೋಗ ಉಳಿಸಿ",
    saved: "ಉಳಿಸಲಾಗಿದೆ",
    shareJob: "ಹಂಚಿಕೊಳ್ಳಿ",
    noJobsFound: "ಯಾವುದೇ ಉದ್ಯೋಗಗಳು ಸಿಗಲಿಲ್ಲ",
    retry: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    profileCompletion: "ಪ್ರೊಫೈಲ್ ಪೂರ್ಣತೆ",
    saveChanges: "ಬದಲಾವಣೆ ಉಳಿಸಿ",
    markAllRead: "ಎಲ್ಲಾ ಓದಿದಂತೆ ಗುರುತಿಸಿ",
    demoModeBanner: "ಡೆಮೊ ಮೋಡ್: ಮಾದರಿ ಡೇಟಾದೊಂದಿಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿದೆ. ಲೈವ್ ಡೇಟಾಬೇಸ್‌ಗಾಗಿ Supabase ಕಾನ್ಫಿಗರ್ ಮಾಡಿ.",
  },
};
