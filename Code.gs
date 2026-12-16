/**
 * TRAVIX Google Sheets receiver.
 * Receives only limited registration metadata.
 * Never accept passwords, national ID numbers, OTPs, or identity document images here.
 */
const SHEET_NAME = "Registration Requests";
const HEADERS = [
  "Request ID","Submitted At","First Name","Last Name","Phone","Contact Method",
  "Email","Wilaya","Address","ID Type","Identity Provided",
  "Snapchat+ Experience","Digital Business Experience","Seller Recruitment",
  "Expected Weekly Buyers","Ready to Recruit","Terms Accepted","Privacy Accepted","Status"
];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    const required = ["firstName","lastName","phone","contactMethod","email","wilaya","termsAccepted","privacyAccepted"];
    required.forEach(k => { if (!data[k]) throw new Error("Missing required field: " + k); });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }

    const requestId = Utilities.getUuid();
    const row = [
      requestId,
      data.submittedAt || new Date().toISOString(),
      clean_(data.firstName), clean_(data.lastName), clean_(data.phone),
      clean_(data.contactMethod), clean_(data.email), clean_(data.wilaya),
      clean_(data.address), clean_(data.idType), Boolean(data.identityProvided),
      clean_(data.snapExperience), clean_(data.businessExperience),
      clean_(data.sellerRecruitment), clean_(data.weeklyBuyers),
      clean_(data.readyToRecruit), Boolean(data.termsAccepted),
      Boolean(data.privacyAccepted), "Pending review"
    ];
    sheet.appendRow(row);
    return ContentService.createTextOutput(JSON.stringify({ok:true, requestId}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok:false, error:String(err.message || err)}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function clean_(value) {
  const s = String(value == null ? "" : value).trim().slice(0, 500);
  // Prevent spreadsheet formula injection.
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doGet() {
  return ContentService.createTextOutput("TRAVIX registration endpoint is running.");
}
