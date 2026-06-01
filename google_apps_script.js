/**
 * KODE GOOGLE APPS SCRIPT - VERSI OTOMATIS (AUTO-CREATE SHEETS)
 */

function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const data = {
    transactions: getSheetData(getOrCreateSheet(ss, "Transactions")),
    partners: getSheetData(getOrCreateSheet(ss, "Partners")),
    customers: getSheetData(getOrCreateSheet(ss, "Customers"))
  };
  
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let payload;
  try {
    payload = JSON.parse(e.postData.contents);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({status: "error", message: "Invalid JSON"}))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  if (payload.transactions) updateSheet(getOrCreateSheet(ss, "Transactions"), payload.transactions);
  if (payload.partners) updateSheet(getOrCreateSheet(ss, "Partners"), payload.partners);
  if (payload.customers) updateSheet(getOrCreateSheet(ss, "Customers"), payload.customers);
  
  return ContentService.createTextOutput(JSON.stringify({status: "success"}))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet(ss, name) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function getSheetData(sheet) {
  const vals = sheet.getDataRange().getValues();
  if (vals.length < 2) return [];
  const headers = vals[0];
  return vals.slice(1).map(row => {
    let obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });
}

function updateSheet(sheet, data) {
  if (!sheet || !data || data.length === 0) return;
  sheet.clear();
  
  let headers = [];
  const sheetName = sheet.getName();

  // Atur urutan kolom khusus untuk Customers agar rapi
  if (sheetName === "Customers") {
    headers = [
      "name", "phone", "address", "service", "bandwidth", 
      "username", "password", "techInfo", "sn", "routerModel", 
      "installDate", "dueDate", "monthlyFee"
    ];
  } else {
    // Untuk sheet lain, ambil otomatis dari data
    data.forEach(obj => {
      Object.keys(obj).forEach(key => {
        if (headers.indexOf(key) === -1) headers.push(key);
      });
    });
  }

  sheet.appendRow(headers);
  const rows = data.map(obj => headers.map(h => obj[h] || ""));
  sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
}


