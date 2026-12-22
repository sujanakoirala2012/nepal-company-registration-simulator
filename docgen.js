/* ============================================================
   Nepal Company Registration Simulator: Nepali document engine
   Builds Nepali (Unicode) company documents from what the learner entered
   in the portal phases and in the Document Studio. Runs in the browser only.
   Practice drafts. Check every clause against the Companies Act, 2063
   and the current OCR forms before any real filing.
   ============================================================ */
(function () {
  "use strict";
  var NEDIG = "०१२३४५६७८९";
  function ne(s) { return String(s).replace(/[0-9]/g, function (d) { return NEDIG[d]; }); }
  function grp(x) {
    var n = String(Math.floor(Number(x) || 0));
    if (n.length <= 3) return n;
    return n.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + n.slice(-3);
  }
  function has(v) { return v !== undefined && v !== null && String(v).trim() !== ""; }
  function pick() { for (var i = 0; i < arguments.length; i++) if (has(arguments[i])) return String(arguments[i]).trim(); return ""; }

  var ROLE_NE = { "chairperson": "अध्यक्ष", "chairman": "अध्यक्ष", "director": "सञ्चालक", "managing director": "प्रबन्ध सञ्चालक", "promoter": "संस्थापक", "shareholder": "शेयरधनी", "founder": "संस्थापक", "secretary": "सचिव" };
  function roleNe(r) {
    return String(r || "").split(",").map(function (x) { var k = x.trim(); return ROLE_NE[k.toLowerCase()] || k; }).filter(has).join(", ");
  }

  var KINDS = {
    app:  { label: "Application for incorporation (Schedule 1)",      file: "Company_registration_application", phase: 2 },
    moa:  { label: "Memorandum of Association (प्रबन्धपत्र)",          file: "MOA",                              phase: 2 },
    aoa:  { label: "Articles of Association (नियमावली)",               file: "AOA",                              phase: 2 },
    board:{ label: "Board minute (annual accounts and AGM call)",     file: "Board_minute",                     phase: 3 },
    agm:  { label: "AGM minute (accounts and auditor)",               file: "AGM_minute",                       phase: 3 },
    sec51:{ label: "Section 51 register of shares",                   file: "Section_51_share_register",        phase: 3 },
    ocr:  { label: "Cover letter to the OCR",                         file: "OCR_cover_letter",                 phase: 3 }
  };

  /* ---- the data model: portal data first, Studio overrides win ---- */
  function model() {
    var s = OCR.get(), p1 = s.p1 || {}, p2 = s.p2 || {}, p3 = s.p3 || {}, g = s.gen || {};
    var a = p2.address || {};
    var derivedAddr = [a.tole, a.ward ? ("Ward " + a.ward) : "", a.local, a.dist, a.prov].filter(has).join(", ");
    var people = (p2.people || []).map(function (p) {
      return {
        name: pick(p.ne, p.en), father: p.father || "",
        addr: [p.tole, p.ward ? ("Ward " + p.ward) : "", p.dist].filter(has).join(", "),
        cit: [p.cit, pick(p.citDist, p.dist)].filter(has).join(", "), phone: p.phone || "", email: p.email || "",
        shares: p.shares, role: roleNe(p.role)
      };
    });
    var cap = p2.capital || {};
    var objs = Array.isArray(g.objectives) && g.objectives.length ? g.objectives
      : (p1.objectives || []).map(function (o) { return typeof o === "string" ? o : (o.code + " " + o.en); });
    return {
      single: people.length === 1,
      cNe: pick(g.companyNameNe, p1.companyNameNe), cEn: pick(g.companyNameEn, p1.companyNameEn),
      addr: pick(g.address, derivedAddr),
      nature: pick(g.nature, p1.sectorLabel),
      execDate: pick(g.execDate, p2.docDate),
      auth: pick(g.authCap, cap.auth), issued: pick(g.issuedCap, cap.issued), paid: pick(g.paidCap, cap.paid),
      face: pick(g.faceValue, cap.rate),
      objectives: objs,
      people: people,
      wName: g.witnessName || "", wCit: g.witnessCit || "", wAddr: g.witnessAddr || "",
      aName: pick(g.advocateName, p2.drafter && (p2.drafter.ne || p2.drafter.en)), aLic: pick(g.advocateLic, p2.drafter && p2.drafter.idno),
      boardSize: pick(g.boardSize, p2.bodCount, people.length || ""), boardTerm: g.boardTerm || "",
      agmNotice: pick(g.agmNotice, "21"), quorumPct: pick(g.quorumPct, "51"), boardQuorum: g.boardQuorum || "",
      seal: g.seal === "yes" ? "yes" : "no", transferRule: g.transferRule || "", directorPay: g.directorPay || "",
      regNo: pick(g.regNo, p2.regNo), fiscalYear: pick(g.fiscalYear, p3.fiscalYear), nextFiscalYear: g.nextFiscalYear || "",
      boardDate: g.boardDate || "", agmDate: g.agmDate || "", agmTime: g.agmTime || "",
      auditor: pick(g.auditorName, p3.auditor), ocrRep: g.ocrRep || ""
    };
  }

  function generate(kind) {
    var m = model(), missing = [];
    function V(v, label) { if (has(v)) return String(v).trim(); missing.push(label); return "[" + label + "]"; }
    function amt(v, label) { if (has(v)) return ne(grp(v)); missing.push(label); return "[" + label + "]"; }
    var cName = V(m.cNe, "कम्पनीको नाम"), cEn = V(m.cEn, "Company name in English"), cAddr = V(m.addr, "रजिष्टर्ड कार्यालय ठेगाना");
    var cFull = has(m.cNe) ? (/प्राइभेट|प्रा\.\s*लि/.test(m.cNe) ? m.cNe.trim() : m.cNe.trim() + " प्राइभेट लिमिटेड") : cName;
    var cEnFull = has(m.cEn) ? (/private|pvt/i.test(m.cEn) ? m.cEn.trim() : m.cEn.trim() + " Private Limited") : cEn;
    var bNature = V(m.nature, "व्यवसायको प्रकृति"), eDate = V(m.execDate, "मिति");
    var face = has(m.face) ? ne(m.face) : (missing.push("अंकित मूल्य"), "[अंकित मूल्य]");
    var authCap = amt(m.auth, "अधिकृत पूँजी"), issCap = amt(m.issued, "जारी पूँजी"), paidCap = amt(m.paid, "चुक्ता पूँजी");
    var authShares = (has(m.auth) && Number(m.face) > 0) ? ne(grp(Math.floor(Number(m.auth) / Number(m.face)))) : "[कूल अधिकृत शेयर]";
    var issShares = (has(m.issued) && Number(m.face) > 0) ? ne(grp(Math.floor(Number(m.issued) / Number(m.face)))) : "[कूल जारी शेयर]";
    var wName = V(m.wName, "साक्षीको नाम"), wAddr = V(m.wAddr, "साक्षीको ठेगाना"), wCit = V(m.wCit, "साक्षीको ना.प्र.नं. र जिल्ला");
    var aName = V(m.aName, "मस्यौदाकार अधिवक्ता"), aLic = V(m.aLic, "प्र.प.नं");
    var people = m.people.length ? m.people : [{ name: "", father: "", addr: "", cit: "", phone: "", email: "", shares: "", role: "" }];
    var objs = (m.objectives.length ? m.objectives : [""]).map(function (o, i) {
      if (has(o)) return "   (" + ne(i + 1) + ") " + o.trim();
      missing.push("उद्देश्य " + (i + 1)); return "   (" + ne(i + 1) + ") [उद्देश्य " + (i + 1) + "]";
    }).join("\n");
    var sign = people.map(function (s, i) {
      return "\n" + ne(i + 1) + ". दस्तखत : ______________________\n" +
        "   नाम, थर : " + (s.name || ("[शेयरधनी " + (i + 1) + " नाम]")) + "\n" +
        "   ठेगाना : " + (s.addr || "[ठेगाना]") + "\n" +
        "   ना.प्र.नं. : " + (s.cit || "[ना.प्र.नं. र जिल्ला]") + "\n" +
        "   मोबाईल : " + (s.phone || "[मोबाईल]") + " | इमेल : " + (s.email || "[इमेल]") + "\n" +
        "   शेयर संख्या : " + (has(s.shares) ? ne(grp(s.shares)) : "[शेयर संख्या]") + " थान";
    }).join("\n");
    if (people.some(function (s) { return !s.name; })) missing.push("शेयरधनीको नाम");
    var text = "";

    if (kind === "app") {
      text = "अनुसूची–१\n(दफा ४ को उपदफा (१) सँग सम्बन्धित)\nकम्पनी संस्थापना गर्नको लागि दिने निवेदनको ढाँचा\n\nश्रीमान् रजिष्ट्रारज्यू,\nकम्पनी रजिष्ट्रारको कार्यालय,\nत्रिपुरेश्वर, काठमाडौं ।\n\nविषय : कम्पनी संस्थापना गरी पाऊँ ।\n\nमहोदय,\n\n" +
        "हामीलाई " + cName + " नामको प्राइभेट लिमिटेड कम्पनी संस्थापना गर्ने इच्छा भएको हुँदा कम्पनी ऐन, २०६३ को दफा ४ को उपदफा (१) बमोजिम कम्पनी संस्थापना गर्न तपसिल बमोजिमका कागजातहरु संलग्न राखी यो निवेदन पेश गरेका छौं । उक्त कम्पनी हाम्रो नाममा दर्ता गरी पाऊँ ।\n\n" +
        "तपसिल\n१. प्रबन्धपत्र तथा नियमावली प्रत्येकको दुई/दुई प्रति,\n२. संस्थापकहरुको नागरिकताको प्रमाणपत्रको प्रतिलिपि,\n३. सर्वसम्मत सम्झौता (लागू हुने भएमा),\n४. पूर्व स्वीकृति वा इजाजतपत्र (आवश्यक पर्ने भएमा),\n५. सरकारी वा सार्वजनिक संस्थानहरुलाई बुझाउनु पर्ने बाँकी बक्यौता छैन ।\n६. उपर्युक्त व्यहोरा ठीक साँचो छ, झूटा ठहरे कानून बमोजिम सहुँला बुझाउँला ।\n\n" +
        "मिति : " + eDate + "\n\nनिवेदकहरु :" + sign;
    } else if (kind === "moa" && !m.single) {
      text = "अनुसूची–१०\n(दफा १८ को उपदफा (६) सँग सम्बन्धित)\nएकल बाहेकका अन्य प्राइभेट लिमिटेड कम्पनीको प्रबन्धपत्र\n\nकम्पनी ऐन, २०६३ अन्तर्गत संस्थापित\n" + cFull + " (" + cEnFull + ") को प्रबन्धपत्र\n\n" +
        "१. कम्पनीको नाम : " + cFull + " हुनेछ ।\n२. रजिष्टर्ड कार्यालय रहने ठेगाना : " + cAddr + " ।\n३. व्यवसाय वा कारोवारको प्रकृति : " + bNature + " ।\n४. कम्पनीको उद्देश्य :\n" + objs + "\n" +
        "५. कम्पनीको पूँजीको संरचना :\n   (क) अधिकृत पूँजी : रु. " + authCap + "/- (प्रतिशेयर रु. " + face + "/- दरका " + authShares + " थान साधारण शेयर) ।\n   (ख) तत्काल जारी गर्ने पूँजी : रु. " + issCap + "/- (प्रतिशेयर रु. " + face + "/- दरका " + issShares + " थान साधारण शेयर) ।\n   (ग) संस्थापकहरुले तत्काल चुक्ता गर्न कबुल गरेको पूँजी : रु. " + paidCap + "/- ।\n" +
        "६. शेयरधनीको अधिकतम संख्या : एक सय एक जनाभन्दा बढी नहुने ।\n७. दायित्व सीमित हुने : खरिद गरेको वा कबुल गरेको शेयरको अंकित मूल्यसम्म मात्र सीमित रहने ।\n८. शेयरको किसिम : कम्पनीले साधारण शेयर मात्र जारी गर्नेछ ।\n९. शेयर खरिद, बिक्री तथा हस्तान्तरण सम्बन्धी सीमा : कम्पनीले आफ्ना शेयर वा डिबेञ्चर आम जनतालाई बिक्री गर्ने छैन । शेयरको हस्तान्तरण नियमावलीमा तोकिए बमोजिम मात्र गर्न सकिनेछ ।\n\n" +
        "संस्थापक विवरण र सहीछाप :" + sign + "\n\nसाक्षी : " + wName + ", ठेगाना: " + wAddr + ", ना.प्र.नं.: " + wCit + "\nमस्यौदाकार : " + aName + " (अधिवक्ता) | प्र.प.नं. : " + aLic + "\nमिति : " + eDate;
    } else if (kind === "moa") {
      var s0 = people[0];
      text = "कम्पनी ऐन, २०६३ अन्तर्गत संस्थापित\nएकल शेयरधनी प्राइभेट लिमिटेड कम्पनीको प्रबन्धपत्र\n\n१. कम्पनीको नाम : " + cFull + " (अंग्रेजीमा: " + cEnFull + ") ।\n२. रजिष्टर्ड कार्यालय : " + cAddr + " ।\n३. व्यवसायको प्रकृति : " + bNature + " ।\n४. उद्देश्य :\n" + objs + "\n" +
        "५. पूँजीको संरचना :\n   (क) अधिकृत पूँजी : रु. " + authCap + "/- (" + authShares + " थान साधारण शेयर @ रु. " + face + "/-) ।\n   (ख) जारी पूँजी : रु. " + issCap + "/- ।\n   (ग) चुक्ता पूँजी : रु. " + paidCap + "/- ।\n" +
        "६. संस्थापक उद्घोषण :\n   नाम : " + (s0.name || "[संस्थापकको नाम]") + "\n   बाबुको नाम : " + (s0.father || "[बाबुको नाम]") + "\n   ठेगाना : " + (s0.addr || "[ठेगाना]") + "\n   ना.प्र.नं. र जिल्ला : " + (s0.cit || "[ना.प्र.नं.]") + "\n   शेयर संख्या : " + (has(s0.shares) ? ne(grp(s0.shares)) : "[शेयर संख्या]") + " थान\n" +
        "७. दायित्व सीमित हुने : खरिद गरेको वा कबुल गरेको शेयरको अंकित मूल्यसम्म मात्र सीमित रहने ।\n८. शेयरको किसिम : कम्पनीले साधारण शेयर मात्र जारी गर्नेछ ।\n९. शेयर खरिद, बिक्री तथा हस्तान्तरण सम्बन्धी सीमा : कम्पनीले आफ्ना शेयर वा डिबेञ्चर आम जनतालाई बिक्री गर्ने छैन । शेयरको हस्तान्तरण नियमावलीमा तोकिए बमोजिम मात्र गर्न सकिनेछ ।\n\n" +
        "साक्षी : " + wName + ", ठेगाना: " + wAddr + ", ना.प्र.नं.: " + wCit + "\nमस्यौदाकार : " + aName + " (अधिवक्ता) | प्र.प.नं. : " + aLic + "\nमिति : " + eDate;
    } else if (kind === "aoa" && !m.single) {
      var bSize = has(m.boardSize) ? ne(m.boardSize) : (missing.push("सञ्चालक संख्या"), "[सञ्चालक संख्या]");
      var bTerm = has(m.boardTerm) ? ne(m.boardTerm) : (missing.push("कार्यकाल वर्ष"), "[कार्यकाल वर्ष]");
      var bq = has(m.boardQuorum) ? ne(m.boardQuorum) : (missing.push("गणपूरक संख्या"), "[गणपूरक संख्या]");
      var trf = V(m.transferRule, "शेयर जारी तथा हस्तान्तरण व्यवस्था"), pay = V(m.directorPay, "सञ्चालकको पारिश्रमिक");
      var seal = m.seal === "yes" ? "कम्पनीले छाप प्रयोग गर्नेछ र छापको प्रयोग सञ्चालक समितिको निर्णय बमोजिम हुनेछ ।" : "कम्पनीले छाप प्रयोग गर्ने छैन ।";
      var dirList = people.map(function (s, i) { return "   (" + ne(i + 1) + ") " + (s.name || "[सञ्चालक नाम]") + " (" + (s.role || "सञ्चालक") + ")"; }).join("\n");
      text = "कम्पनी ऐन, २०६३ अन्तर्गत संस्थापित\n" + cFull + " को नियमावली\n\n१. कम्पनीको नाम : " + cFull + " ।\n२. रजिष्टर्ड कार्यालय : " + cAddr + " ।\n३. शेयरको अंकित मूल्य : रु. " + face + "/- ।\n" +
        "४. साधारण सभा : वार्षिक साधारण सभाको सूचना कम्तीमा " + ne(m.agmNotice) + " दिन अगावै दिइनेछ ।\n५. गणपूरक संख्या : बाँडफाँड भएको कूल शेयरको कम्तीमा " + ne(m.quorumPct) + "% प्रतिनिधित्व हुने गरी शेयरधनी उपस्थित हुनुपर्ने ।\n" +
        "६. सञ्चालक समिति :\n   (क) संख्या : " + bSize + " जना ।\n   (ख) कार्यकाल : " + bTerm + " वर्ष ।\n   (ग) प्रथम सञ्चालक समिति :\n" + dirList + "\n" +
        "७. सञ्चालक समितिको गणपूरक संख्या : कम्तीमा " + bq + " जना सञ्चालक उपस्थित भएमा मात्र बैठक सञ्चालन हुनेछ ।\n८. शेयर जारी, माग तथा हस्तान्तरण : " + trf + " ।\n९. सञ्चालकको पारिश्रमिक : " + pay + " ।\n१०. कम्पनीको छाप : " + seal + "\n\n" +
        "साक्षी : " + wName + ", ना.प्र.नं.: " + wCit + "\nमस्यौदाकार : " + aName + " (अधिवक्ता) | प्र.प.नं. : " + aLic + "\nमिति : " + eDate;
    } else if (kind === "aoa") {
      var s1 = people[0];
      text = "कम्पनी ऐन, २०६३ अन्तर्गत संस्थापित\n" + cFull + " (एकल शेयरधनी) को नियमावली\n\n१. कम्पनीको नाम : " + cFull + " (" + cEnFull + ") ।\n२. रजिष्टर्ड कार्यालय : " + cAddr + " ।\n३. शेयरको अंकित मूल्य : रु. " + face + "/- ।\n" +
        "४. साधारण सभा : हुनेछैन; सबै काम एकल शेयरधनीको लिखित निर्णयद्वारा हुनेछ ।\n५. सञ्चालक समिति : रहनेछैन; एकल शेयरधनी आफैंले कार्य सम्पादन गर्नेछ ।\n" +
        "६. संस्थापक : " + (s1.name || "[संस्थापकको नाम]") + " (बाबु: " + (s1.father || "[बाबुको नाम]") + ", ना.प्र.नं.: " + (s1.cit || "[ना.प्र.नं.]") + ", शेयर: " + (has(s1.shares) ? ne(grp(s1.shares)) : "[शेयर संख्या]") + " थान) ।\n" +
        "७. शेयर जारी तथा हस्तान्तरण : एकल शेयरधनीको लिखित निर्णय बमोजिम मात्र हुनेछ ।\n८. सञ्चालकको पारिश्रमिक : एकल शेयरधनीको लिखित निर्णय बमोजिम हुनेछ ।\n९. कम्पनीको छाप : कम्पनीले छाप प्रयोग गरेमा एकल शेयरधनीको निर्णय बमोजिम मात्र प्रयोग गरिनेछ ।\n\n" +
        "साक्षी : " + wName + ", ना.प्र.नं.: " + wCit + "\nमस्यौदाकार : " + aName + " (अधिवक्ता) | प्र.प.नं. : " + aLic + "\nमिति : " + eDate;
    } else {
      var rNo = V(m.regNo, "प्रा.लि.नं"), fy = V(m.fiscalYear, "आ.व."), nfy = V(m.nextFiscalYear, "आगामी आ.व.");
      var bDate = V(m.boardDate, "सञ्चालक बैठक मिति"), aDate = V(m.agmDate, "वार्षिक साधारण सभा मिति"), aTime = V(m.agmTime, "समय");
      var aud = V(m.auditor, "लेखापरीक्षक"), rep = V(m.ocrRep, "अख्तियार प्राप्त व्यक्ति");
      var att = people.map(function (s, i) { return ne(i + 1) + ". " + (s.name || "[नाम]") + " — " + (s.role || "संचालक/शेयरधनी") + " (" + (has(s.shares) ? ne(s.shares) : "०") + " कित्ता)     __________________"; }).join("\n");
      if (kind === "board") {
        text = cFull + " को\nसंचालक समितिको बैठकको निर्णय विवरण (माइन्यूट)\nप्रा.लि.नं. " + rNo + "\n\n१. मिति " + bDate + " गते रजिष्टर्ड कार्यालय (" + cAddr + ") मा बैठक बसी निर्णय अभिलेख गरियो ।\n२. उपस्थिति :\n" + att + "\n३. प्रस्ताव तथा निर्णयहरु :\n   ३.१ आ.व. " + fy + " को लेखापरीक्षित वासलात तथा नाफा नोक्सान हिसाब स्वीकृत गर्ने निर्णय गरियो ।\n   ३.२ वार्षिक साधारण सभा मिति " + aDate + " गते " + aTime + " कम्पनीको रजिष्टर्ड कार्यालयमा बोलाउने निर्णय गरियो ।\n४. बैठक समापन : अध्यक्षज्यूले बैठक विसर्जन भएको घोषणा गर्नुभयो ।";
      } else if (kind === "agm") {
        text = cFull + " को\nवार्षिक साधारण सभाको निर्णय विवरण (माइन्यूट)\nप्रा.लि.नं. " + rNo + "\n\n१. मिति " + aDate + " गते रजिष्टर्ड कार्यालय (" + cAddr + ") मा वार्षिक साधारण सभा सम्पन्न भयो ।\n२. उपस्थिति :\n" + att + "\n३. निर्णयहरु :\n   ३.१ आ.व. " + fy + " को सञ्चालक समितिको वार्षिक प्रतिवेदन पारित गरियो ।\n   ३.२ आ.व. " + fy + " को लेखापरीक्षित वासलात तथा नाफा नोक्सान हिसाब स्वीकृत गरियो ।\n   ३.३ कम्पनी ऐन, २०६३ को दफा १११ (१) बमोजिम आ.व. " + nfy + " को लागि " + aud + " लाई लेखापरीक्षक नियुक्त गरियो ।";
      } else if (kind === "sec51") {
        var shNames = people.map(function (s, i) { return "   (" + ne(i + 1) + ") " + (s.name || "[शेयरधनी नाम]") + " (" + (has(s.shares) ? ne(s.shares) : "०") + " कित्ता)"; }).join("\n");
        text = cFull + " को\n(कम्पनी ऐन, २०६३ को दफा ५१ सँग सम्बन्धित)\nशेयर, डिबेञ्चर र ऋणको लगत\nप्रा.लि.नं. " + rNo + "\n\n१. तत्काल कायम रहेका शेयरधनीहरु :\n" + shNames + "\n२. पूँजी विवरण :\n   (क) अधिकृत पूँजी : रु. " + authCap + "/- (" + authShares + " थान)\n   (ख) जारी शेयर पूँजी : रु. " + issCap + "/-\n   (ग) चुक्ता पूँजी : रु. " + paidCap + "/-\n   (घ) चुक्ता हुन बाँकी रकम : रु. " + ((has(m.issued) && has(m.paid)) ? ne(grp(Math.max(0, Number(m.issued) - Number(m.paid)))) : "[चुक्ता हुन बाँकी रकम]") + "/-\n\nप्रमाणित गर्ने : ______________________\nमिति : " + aDate;
      } else {
        text = "श्री कम्पनी रजिष्ट्रारको कार्यालय\nत्रिपुरेश्वर, काठमाडौं ।\n\nविषय : कम्पनीको वार्षिक विवरण तथा कम्पनी अद्यावधिक गर्ने सम्बन्धमा ।\n\nमहोदय,\n\nयस " + cFull + " (प्रा.लि.नं. " + rNo + ") को मिति " + aDate + " को वार्षिक साधारण सभाबाट स्वीकृत आ.व. " + fy + " को वार्षिक विवरण सम्बन्धी आवश्यक कागजातहरु पेश गरेको छु । उक्त आ.व. सम्म कम्पनी अद्यावधिक गरिदिनु हुन अनुरोध गर्दछु । आवश्यक थपघट गर्न श्री " + rep + " लाई अधिकार दिई पठाएको छु ।\n\nनिजको नमुना दस्तखत : ______________________\n\nभवदीय,\n______________________\nसंचालक, " + cFull;
      }
    }
    /* Missing = placeholders that actually appear in this document's text. */
    var uniq = (text.match(/\[[^\]]+\]/g) || []).map(function (x) { return x.slice(1, -1); })
      .filter(function (x, i, a) { return a.indexOf(x) === i; });
    return { kind: kind, label: (KINDS[kind] || {}).label || kind, text: text, missing: uniq, single: m.single };
  }

  /* ---- downloads and the "My files" tray ---- */
  function save(content, filename, type) {
    var blob = new Blob([content], { type: type });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  }
  function escHtml(s) { return OCR.esc(s); }
  function download(kind, format) {
    var d = generate(kind), base = KINDS[kind].file;
    if (format === "txt") save(d.text, base + ".txt", "text/plain;charset=utf-8");
    else save('<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family:\'Noto Sans Devanagari\',\'Mangal\',sans-serif;white-space:pre-wrap;line-height:1.7;">' + escHtml(d.text) + "</body></html>", base + ".doc", "application/msword;charset=utf-8");
    return d;
  }
  /* Adds the generated document to "My files" so the learner can attach it in the portal. */
  function addToFiles(kind) {
    var d = generate(kind), base = KINDS[kind].file;
    return OCR.addFile({ name: base + ".pdf", kind: kind, source: "generated", complete: d.missing.length === 0, missing: d.missing });
  }
  function highlight(text) { return escHtml(text).replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>'); }

  window.OCRDocs = { KINDS: KINDS, model: model, generate: generate, download: download, addToFiles: addToFiles, highlight: highlight, ne: ne, grp: grp };
})();
