import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Share,
  Alert,
} from 'react-native';
import {
  FileText,
  Eye,
  Download,
  Share2,
  CheckCircle2,
  X,
  Activity,
  Calendar,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import { useLanguage, Language } from './LanguageContext';

const RoseTheme = {
  bg: '#FDF2F8',
  cardBg: '#FFFFFF',
  cardBorder: '#FBCFE8',
  cardInnerBg: '#FFF5F9',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  primary: '#BE185D',
  dark: '#9D174D',
  soft: '#FCE7F3',
  border: '#F9A8D4',
};

interface DiagnosticReport {
  id: string;
  title: string;
  category: string;
  date: string;
  doctor: string;
  facility: string;
  status: 'Normal' | 'Optimal';
  summary: string;
  metrics: { label: string; value: string; range: string; status: string }[];
  notes: string[];
}

const prenatalReportsByLang: Record<Language, DiagnosticReport[]> = {
  en: [
    {
      id: 'RPT-2026-089',
      title: 'Trimester 2 Anomaly & Fetal Growth Scan',
      category: 'Ultrasound & Biometry',
      date: 'Dec 10, 2026',
      doctor: 'Dr. Ananya Sharma, MD (OB/GYN)',
      facility: 'BloomMom Maternal Diagnostics • Hyderabad',
      status: 'Optimal',
      summary:
        'Singleton intrauterine gestation at 24 weeks 0 days. Fetal cardiac activity, placental perfusion, and amniotic fluid index are well within optimal clinical ranges.',
      metrics: [
        { label: 'Fetal Heart Rate', value: '144 bpm', range: '110–160 bpm', status: 'Normal' },
        { label: 'Estimated Fetal Weight', value: '630 g', range: '540–720 g', status: 'Optimal' },
        { label: 'Amniotic Fluid (AFI)', value: '14.0 cm', range: '8–18 cm', status: 'Normal' },
        { label: 'Umbilical Artery PI', value: '0.96', range: '< 1.25', status: 'Normal' },
      ],
      notes: [
        'Four-chamber cardiac view and outflow tracts visualized without structural abnormalities.',
        'Anterior placenta positioned well clear of the internal cervical os.',
        'Continue daily prenatal iron, folate, calcium, and DHA supplementation.',
      ],
    },
    {
      id: 'RPT-2026-074',
      title: 'Complete Blood Count & Prenatal Micronutrient Panel',
      category: 'Hematology & Nutrition',
      date: 'Nov 28, 2026',
      doctor: 'Dr. Meera Reddy, MD',
      facility: 'Central Maternal Pathology Lab',
      status: 'Normal',
      summary:
        'Maternal hemoglobin and serum ferritin levels show healthy adaptation for second-trimester plasma volume expansion.',
      metrics: [
        { label: 'Hemoglobin (Hb)', value: '12.1 g/dL', range: '≥ 11.0 g/dL', status: 'Optimal' },
        { label: 'Serum Ferritin', value: '42 ng/mL', range: '30–150 ng/mL', status: 'Normal' },
        { label: 'Serum Folate', value: '18.4 ng/mL', range: '> 4.0 ng/mL', status: 'Optimal' },
        { label: 'Vitamin D (25-OH)', value: '36 ng/mL', range: '30–60 ng/mL', status: 'Normal' },
      ],
      notes: [
        'No evidence of iron-deficiency anemia; continue 27 mg elemental iron intake.',
        'Take iron supplements 1 hour apart from calcium-rich dairy meals for peak absorption.',
      ],
    },
    {
      id: 'RPT-2026-061',
      title: 'Gestational Glucose Tolerance & Thyroid Profile',
      category: 'Endocrinology & Metabolic',
      date: 'Nov 14, 2026',
      doctor: 'Dr. Ananya Sharma, MD (OB/GYN)',
      facility: 'BloomMom Maternal Diagnostics • Hyderabad',
      status: 'Optimal',
      summary:
        'Oral glucose challenge and maternal TSH levels are balanced, supporting healthy fetal neurodevelopment.',
      metrics: [
        { label: 'Fasting Plasma Glucose', value: '82 mg/dL', range: '< 92 mg/dL', status: 'Optimal' },
        { label: '1-Hr Post-Glucose', value: '124 mg/dL', range: '< 180 mg/dL', status: 'Normal' },
        { label: 'Maternal TSH', value: '1.85 mIU/L', range: '0.2–3.0 mIU/L', status: 'Optimal' },
        { label: 'Blood Pressure', value: '114/74 mmHg', range: '< 120/80', status: 'Optimal' },
      ],
      notes: [
        'Low risk for gestational diabetes mellitus (GDM); maintain balanced complex carbohydrates.',
        'Next routine glycemic screening scheduled at Week 28.',
      ],
    },
  ],

  hi: [
    {
      id: 'RPT-2026-089',
      title: 'दूसरी तिमाही विसंगति और भ्रूण विकास स्कैन',
      category: 'अल्ट्रासाउंड और बायोमेट्री',
      date: '10 दिसंबर, 2026',
      doctor: 'डॉ. अनन्या शर्मा, एमडी (स्त्री रोग विशेषज्ञ)',
      facility: 'ब्लूममॉम मातृ निदान केंद्र • हैदराबाद',
      status: 'Optimal',
      summary:
        '24 सप्ताह 0 दिन का एकल गर्भ। भ्रूण की हृदय गति, नाल रक्त प्रवाह और एमनियोटिक द्रव स्तर पूरी तरह सामान्य और आदर्श सीमा में हैं।',
      metrics: [
        { label: 'भ्रूण हृदय गति', value: '144 bpm', range: '110–160 bpm', status: 'सामान्य' },
        { label: 'अनुमानित भ्रूण वजन', value: '630 ग्राम', range: '540–720 ग्राम', status: 'उत्तम' },
        { label: 'एमनियोटिक द्रव (AFI)', value: '14.0 सेमी', range: '8–18 सेमी', status: 'सामान्य' },
        { label: 'नाभि धमनी PI', value: '0.96', range: '< 1.25', status: 'सामान्य' },
      ],
      notes: [
        'भ्रूण के हृदय के चारों कक्ष बिना किसी संरचनात्मक असामान्यता के स्पष्ट देखे गए।',
        'नाल (प्लेसेंटा) की स्थिति पूरी तरह सुरक्षित और सामान्य है।',
        'दैनिक आयरन, फोलेट, कैल्शियम और डीएचए सप्लीमेंट जारी रखें।',
      ],
    },
    {
      id: 'RPT-2026-074',
      title: 'पूर्ण रक्त गणना (CBC) और प्रसवपूर्व पोषक तत्व जांच',
      category: 'हेमेटोलॉजी और पोषण',
      date: '28 नवंबर, 2026',
      doctor: 'डॉ. मीरा रेड्डी, एमडी',
      facility: 'सेंट्रल मैटरनल पैथोलॉजी लैब',
      status: 'Normal',
      summary:
        'दूसरी तिमाही के लिए मातृ हीमोग्लोबिन और सीरम फेरिटिन का स्तर स्वस्थ और संतुलित है।',
      metrics: [
        { label: 'हीमोग्लोबिन (Hb)', value: '12.1 g/dL', range: '≥ 11.0 g/dL', status: 'उत्तम' },
        { label: 'सीरम फेरिटिन', value: '42 ng/mL', range: '30–150 ng/mL', status: 'सामान्य' },
        { label: 'सीरम फोलेट', value: '18.4 ng/mL', range: '> 4.0 ng/mL', status: 'उत्तम' },
        { label: 'विटामिन डी (25-OH)', value: '36 ng/mL', range: '30–60 ng/mL', status: 'सामान्य' },
      ],
      notes: [
        'आयरन की कमी (एनीमिया) का कोई संकेत नहीं; 27 मिलीग्राम आयरन का सेवन जारी रखें।',
        'बेहतर अवशोषण के लिए आयरन की गोली कैल्शियम युक्त भोजन से 1 घंटे के अंतर पर लें।',
      ],
    },
    {
      id: 'RPT-2026-061',
      title: 'गर्भकालीन ग्लूकोज सहिष्णुता और थायराइड प्रोफ़ाइल',
      category: 'एंडोक्रिनोलॉजी और मेटाबोलिक',
      date: '14 नवंबर, 2026',
      doctor: 'डॉ. अनन्या शर्मा, एमडी (स्त्री रोग विशेषज्ञ)',
      facility: 'ब्लूममॉम मातृ निदान केंद्र • हैदराबाद',
      status: 'Optimal',
      summary:
        'रक्त शर्करा (ग्लूकोज) और थायराइड (TSH) का स्तर संतुलित है, जो शिशु के मस्तिष्क विकास में सहायक है।',
      metrics: [
        { label: 'फास्टिंग प्लाज्मा ग्लूकोज', value: '82 mg/dL', range: '< 92 mg/dL', status: 'उत्तम' },
        { label: '1-घंटे बाद ग्लूकोज', value: '124 mg/dL', range: '< 180 mg/dL', status: 'सामान्य' },
        { label: 'मातृ TSH स्तर', value: '1.85 mIU/L', range: '0.2–3.0 mIU/L', status: 'उत्तम' },
        { label: 'रक्तचाप (BP)', value: '114/74 mmHg', range: '< 120/80', status: 'उत्तम' },
      ],
      notes: [
        'गर्भकालीन मधुमेह (GDM) का जोखिम कम है; संतुलित आहार जारी रखें।',
        'अगली नियमित शुगर जांच सप्ताह 28 में निर्धारित है।',
      ],
    },
  ],

  te: [
    {
      id: 'RPT-2026-089',
      title: 'రెండవ త్రైమాసికం అనామలీ & పిండం ఎదుగుదల స్కాన్',
      category: 'అల్ట్రాసౌండ్ & బయోమెట్రీ',
      date: 'డిసెంబర్ 10, 2026',
      doctor: 'డాక్టర్ అనన్య శర్మ, MD (OB/GYN)',
      facility: 'బ్లూమ్‌మామ్ మెటర్నల్ డయాగ్నోస్టిక్స్ • హైదరాబాద్',
      status: 'Optimal',
      summary:
        '24 వారాల 0 రోజుల గర్భం. శిశువు హృదయ స్పందన, మావి రక్త ప్రవాహం మరియు ఉమ్మనీరు స్థాయిలు పూర్తిగా సాధారణంగా, ఆరోగ్యకరంగా ఉన్నాయి.',
      metrics: [
        { label: 'శిశువు హృదయ స్పందన', value: '144 bpm', range: '110–160 bpm', status: 'సాధారణం' },
        { label: 'అంచనా వేసిన శిశువు బరువు', value: '630 గ్రా', range: '540–720 గ్రా', status: 'ఉత్తమం' },
        { label: 'ఉమ్మనీరు (AFI)', value: '14.0 సెం.మీ', range: '8–18 సెం.మీ', status: 'సాధారణం' },
        { label: 'బొడ్డు తాడు ధమని PI', value: '0.96', range: '< 1.25', status: 'సాధారణం' },
      ],
      notes: [
        'శిశువు గుండె నాలుగు గదులు ఎటువంటి లోపాలు లేకుండా స్పష్టంగా కనిపించాయి.',
        'మావి (ప్లాసెంటా) సురక్షితమైన స్థానంలో ఉంది.',
        'రోజువారీ ఐరన్, ఫోలేట్, కాల్షియం మరియు DHA మాత్రలను కొనసాగించండి.',
      ],
    },
    {
      id: 'RPT-2026-074',
      title: 'పూర్తి రక్త గణన (CBC) & గర్భధారణ సూక్ష్మపోషకాల పరీక్ష',
      category: 'హెమటాలజీ & పోషకాహారం',
      date: 'నవంబర్ 28, 2026',
      doctor: 'డాక్టర్ మీరా రెడ్డి, MD',
      facility: 'సెంట్రల్ మెటర్నల్ పాథాలజీ ల్యాబ్',
      status: 'Normal',
      summary:
        'రెండవ త్రైమాసికానికి తల్లి హిమోగ్లోబిన్ మరియు సీరం ఫెర్రిటిన్ స్థాయిలు ఆరోగ్యకరంగా ఉన్నాయి.',
      metrics: [
        { label: 'హిమోగ్లోబిన్ (Hb)', value: '12.1 g/dL', range: '≥ 11.0 g/dL', status: 'ఉత్తమం' },
        { label: 'సీరం ఫెర్రిటిన్', value: '42 ng/mL', range: '30–150 ng/mL', status: 'సాధారణం' },
        { label: 'సీరం ఫోలేట్', value: '18.4 ng/mL', range: '> 4.0 ng/mL', status: 'ఉత్తమం' },
        { label: 'విటమిన్ D (25-OH)', value: '36 ng/mL', range: '30–60 ng/mL', status: 'సాధారణం' },
      ],
      notes: [
        'రక్తహీనత (అనీమియా) లక్షణాలు లేవు; రోజుకు 27 mg ఐరన్ తీసుకోవడం కొనసాగించండి.',
        'మెరుగైన శోషణ కోసం ఐరన్ మాత్రలను పాలు/కాల్షియం ఆహారానికి 1 గంట వ్యవధిలో తీసుకోండి.',
      ],
    },
    {
      id: 'RPT-2026-061',
      title: 'గర్భధారణ గ్లూకోజ్ టాలరెన్స్ & థైరాయిడ్ ప్రొఫైల్',
      category: 'ఎండోక్రినాలజీ & మెటబాలిక్',
      date: 'నవంబర్ 14, 2026',
      doctor: 'డాక్టర్ అనన్య శర్మ, MD (OB/GYN)',
      facility: 'బ్లూమ్‌మామ్ మెటర్నల్ డయాగ్నోస్టిక్స్ • హైదరాబాద్',
      status: 'Optimal',
      summary:
        'రక్తంలో చక్కెర (గ్లూకోజ్) మరియు థైరాయిడ్ (TSH) స్థాయిలు సమతుల్యంగా ఉండి, శిశువు మెదడు ఎదుగుదలకు తోడ్పడుతున్నాయి.',
      metrics: [
        { label: 'ఫాస్టింగ్ ప్లాస్మా గ్లూకోజ్', value: '82 mg/dL', range: '< 92 mg/dL', status: 'ఉత్తమం' },
        { label: '1-గంట తర్వాత గ్లూకోజ్', value: '124 mg/dL', range: '< 180 mg/dL', status: 'సాధారణం' },
        { label: 'తల్లి TSH స్థాయి', value: '1.85 mIU/L', range: '0.2–3.0 mIU/L', status: 'ఉత్తమం' },
        { label: 'రక్తపోటు (BP)', value: '114/74 mmHg', range: '< 120/80', status: 'ఉత్తమం' },
      ],
      notes: [
        'గర్భధారణ మధుమేహం (GDM) ప్రమాదం తక్కువగా ఉంది; సమతుల్య ఆహారం కొనసాగించండి.',
        'తదుపరి షుగర్ పరీక్ష 28వ వారంలో చేయబడుతుంది.',
      ],
    },
  ],
};

export function ReportsScreen() {
  const { t, language } = useLanguage();
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const reportsList = prenatalReportsByLang[language] || prenatalReportsByLang.en;
  const selectedReport =
    reportsList.find((r) => r.id === selectedReportId) || null;

  const handleDownloadPdf = (report: DiagnosticReport) => {
    Alert.alert(
      t.downloadPdfBtn,
      `"${report.title}" (${report.id}.pdf) has been saved to your device Downloads folder.`
    );
  };

  const handleShareReport = async (report: DiagnosticReport) => {
    try {
      await Share.share({
        title: report.title,
        message: `${t.appName} — ${report.title} (${report.date})\n${report.doctor}\n${report.summary}`,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.headerBlock}>
          <Text style={styles.headerTitle}>{t.reportsHeaderTitle}</Text>
          <Text style={styles.headerSubtitle}>{t.reportsHeaderSubtitle}</Text>
        </View>

        {/* REPORT CARDS */}
        {reportsList.map((report) => (
          <View key={report.id} style={styles.reportCard}>
            <View style={styles.cardTopRow}>
              <View style={styles.docIconBox}>
                <FileText size={20} color={RoseTheme.primary} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={styles.metaBadgeRow}>
                  <Text style={styles.reportIdText}>{report.id}</Text>
                  <View style={styles.verifiedBadge}>
                    <CheckCircle2 size={11} color={RoseTheme.primary} />
                    <Text style={styles.verifiedBadgeText}>{t.verifiedStatus}</Text>
                  </View>
                </View>
                <Text style={styles.reportTitle}>{report.title}</Text>
                <View style={styles.dateRow}>
                  <Calendar size={12} color={RoseTheme.textSecondary} />
                  <Text style={styles.dateText}>
                    {report.date} • {report.category}
                  </Text>
                </View>
              </View>
            </View>

            {/* MINI KEY METRICS STRIP */}
            <View style={styles.miniMetricsStrip}>
              {report.metrics.slice(0, 2).map((m, idx) => (
                <View key={idx} style={styles.miniMetricPill}>
                  <Text style={styles.miniMetricLabel}>{m.label}</Text>
                  <Text style={styles.miniMetricVal}>{m.value}</Text>
                </View>
              ))}
            </View>

            {/* DEEP ROSE (#BE185D) ACTION BUTTONS */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.previewBtn}
                activeOpacity={0.85}
                onPress={() => setSelectedReportId(report.id)}
              >
                <Eye size={15} color="#FFFFFF" />
                <Text style={styles.previewBtnText}>{t.previewReportBtn}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryBtn}
                activeOpacity={0.85}
                onPress={() => handleDownloadPdf(report)}
              >
                <Download size={15} color="#FFFFFF" />
                <Text style={styles.secondaryBtnText}>{t.downloadPdfBtn}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.iconOnlyBtn}
                activeOpacity={0.85}
                onPress={() => handleShareReport(report)}
              >
                <Share2 size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* FULL REPORT PREVIEW MODAL */}
      <Modal
        visible={selectedReport !== null}
        animationType="slide"
        transparent
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            {selectedReport && (
              <>
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <View style={styles.modalTagRow}>
                      <ShieldCheck size={14} color={RoseTheme.primary} />
                      <Text style={styles.modalIdTag}>
                        {selectedReport.id} • {t.verifiedStatus}
                      </Text>
                    </View>
                    <Text style={styles.modalTitle}>{selectedReport.title}</Text>
                    <Text style={styles.modalDoctor}>
                      {selectedReport.doctor} • {selectedReport.date}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.closeBtn}
                    onPress={() => setSelectedReportId(null)}
                  >
                    <X size={20} color={RoseTheme.textSecondary} />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 20 }}
                >
                  {/* CLINICAL SUMMARY */}
                  <View style={styles.summaryBox}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Sparkles size={15} color={RoseTheme.primary} />
                      <Text style={styles.summaryTitle}>{t.clinicalExecSummary}</Text>
                    </View>
                    <Text style={styles.summaryBody}>{selectedReport.summary}</Text>
                  </View>

                  {/* BIOMARKERS GRID */}
                  <Text style={styles.sectionLabel}>{t.keyBiomarkers}</Text>
                  <View style={styles.biomarkerGrid}>
                    {selectedReport.metrics.map((item, i) => (
                      <View key={i} style={styles.biomarkerCard}>
                        <Text style={styles.biomarkerName}>{item.label}</Text>
                        <Text style={styles.biomarkerValue}>{item.value}</Text>
                        <Text style={styles.biomarkerRange}>Ref: {item.range}</Text>
                        <View style={styles.statusChip}>
                          <Text style={styles.statusChipText}>{item.status}</Text>
                        </View>
                      </View>
                    ))}
                  </View>

                  {/* OBSERVATIONS */}
                  <Text style={styles.sectionLabel}>{t.detailedObservations}</Text>
                  <View style={styles.notesCard}>
                    {selectedReport.notes.map((note, idx) => (
                      <View key={idx} style={styles.noteRow}>
                        <Activity size={14} color={RoseTheme.primary} style={{ marginTop: 2 }} />
                        <Text style={styles.noteText}>{note}</Text>
                      </View>
                    ))}
                  </View>

                  {/* MODAL FOOTER DEEP ROSE ACTIONS */}
                  <View style={styles.modalFooterActions}>
                    <TouchableOpacity
                      style={styles.modalDownloadBtn}
                      activeOpacity={0.85}
                      onPress={() => handleDownloadPdf(selectedReport)}
                    >
                      <Download size={16} color="#FFFFFF" />
                      <Text style={styles.modalDownloadText}>{t.downloadPdfBtn}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.modalShareBtn}
                      activeOpacity={0.85}
                      onPress={() => handleShareReport(selectedReport)}
                    >
                      <Share2 size={16} color="#FFFFFF" />
                      <Text style={styles.modalShareText}>{t.shareBtn}</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: RoseTheme.bg,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 110,
    gap: 14,
  },
  headerBlock: {
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: RoseTheme.textPrimary,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: RoseTheme.textSecondary,
    marginTop: 2,
  },
  reportCard: {
    backgroundColor: RoseTheme.cardBg,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
    shadowColor: RoseTheme.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  docIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: RoseTheme.soft,
    borderWidth: 1,
    borderColor: RoseTheme.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metaBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  reportIdText: {
    fontSize: 11,
    fontWeight: '700',
    color: RoseTheme.textSecondary,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: RoseTheme.soft,
    borderWidth: 1,
    borderColor: RoseTheme.border,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  verifiedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: RoseTheme.dark,
  },
  reportTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: RoseTheme.textPrimary,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  dateText: {
    fontSize: 11,
    color: RoseTheme.textSecondary,
    fontWeight: '500',
  },
  miniMetricsStrip: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  miniMetricPill: {
    flex: 1,
    backgroundColor: RoseTheme.cardInnerBg,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  miniMetricLabel: {
    fontSize: 10,
    color: RoseTheme.textSecondary,
    fontWeight: '600',
  },
  miniMetricVal: {
    fontSize: 13,
    fontWeight: '800',
    color: RoseTheme.textPrimary,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  previewBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: RoseTheme.primary,
    paddingVertical: 10,
    borderRadius: 12,
  },
  previewBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  secondaryBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: RoseTheme.dark,
    paddingVertical: 10,
    borderRadius: 12,
  },
  secondaryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  iconOnlyBtn: {
    width: 40,
    borderRadius: 12,
    backgroundColor: RoseTheme.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    maxHeight: '88%',
    borderTopWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  modalTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  modalIdTag: {
    fontSize: 11,
    fontWeight: '700',
    color: RoseTheme.primary,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: RoseTheme.textPrimary,
  },
  modalDoctor: {
    fontSize: 12,
    color: RoseTheme.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: RoseTheme.cardInnerBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  summaryBox: {
    backgroundColor: RoseTheme.soft,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: RoseTheme.border,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: RoseTheme.dark,
  },
  summaryBody: {
    fontSize: 12,
    color: RoseTheme.textPrimary,
    lineHeight: 18,
    marginTop: 6,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: RoseTheme.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  biomarkerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  biomarkerCard: {
    flexBasis: '48%',
    backgroundColor: RoseTheme.cardInnerBg,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  biomarkerName: {
    fontSize: 11,
    fontWeight: '600',
    color: RoseTheme.textSecondary,
  },
  biomarkerValue: {
    fontSize: 16,
    fontWeight: '800',
    color: RoseTheme.textPrimary,
    marginTop: 4,
  },
  biomarkerRange: {
    fontSize: 10,
    color: RoseTheme.textMuted,
    marginTop: 2,
  },
  statusChip: {
    backgroundColor: RoseTheme.soft,
    borderWidth: 1,
    borderColor: RoseTheme.border,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: RoseTheme.dark,
  },
  notesCard: {
    backgroundColor: RoseTheme.cardInnerBg,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
    gap: 10,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    color: RoseTheme.textPrimary,
    lineHeight: 17,
  },
  modalFooterActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  modalDownloadBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: RoseTheme.primary,
    paddingVertical: 13,
    borderRadius: 14,
  },
  modalDownloadText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  modalShareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: RoseTheme.dark,
    paddingVertical: 13,
    borderRadius: 14,
  },
  modalShareText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});