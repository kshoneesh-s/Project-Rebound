function onOpen() {
  SpreadsheetApp.getUi().createMenu('Project Rebound')
      .addItem('Generate Readiness Test', 'generateGeminiTest')
      .addToUi();
}

function generateGeminiTest() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();
  const activeRow = sheet.getActiveCell().getRow();
  
  if (activeRow === 1) return;

  const configSheet = ss.getSheetByName("AI_CONFIG");
  const systemInstruction = configSheet ? configSheet.getRange("A1").getValue() : "You are a pedagogical expert.";
  
  const data = {
    name: sheet.getRange(activeRow, 1).getValue(),
    lastGrade: sheet.getRange(activeRow, 2).getValue(),
    gap: sheet.getRange(activeRow, 3).getValue(),
    math: sheet.getRange(activeRow, 4).getValue(),
    english: sheet.getRange(activeRow, 5).getValue(),
    science: sheet.getRange(activeRow, 7).getValue()
  };

  if (!data.name) {
    SpreadsheetApp.getUi().alert("Error: No student name found in Column A.");
    return;
  }

  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  
  const prompt = `System Instructions:
${systemInstruction}

Student Profile:
- Name: ${data.name}
- Last Completed Grade: ${data.lastGrade}
- Years of Gap: ${data.gap}

Historical Performance Ratings:
- Mathematics: ${data.math}
- English: ${data.english}
- Sciences: ${data.science}

Generate a beautifully detailed Readiness Test Template based on this profile. Split every single question, options (A, B, C, D), and answers onto separate lines explicitly so they map cleanly to different rows.`;

  const payload = {
    "contents": [{ "parts": [{ "text": prompt }] }],
    "generationConfig": { "temperature": 0.2 }
  };

  const options = {
    "method": "post",
    "contentType": "application/json",
    "payload": JSON.stringify(payload),
    "muteHttpExceptions": true
  };

  sheet.getRange(activeRow, 10).setValue("Generating...");

  try {
    const response = UrlFetchApp.fetch(url, options);
    const result = JSON.parse(response.getContentText());
    
    if (result.error) throw new Error(result.error.message);
    
    const output = result.candidates[0].content.parts[0].text;
    
    const outputSheet = ss.getSheetByName("Generated_Tests");
    if (!outputSheet) {
      throw new Error("Could not find a tab named 'Generated_Tests'. Please create it.");
    }
    
    const nextRow = outputSheet.getLastRow() + 2; 
    const lines = output.split('\n');
    const outputMatrix = [];
    
    outputSheet.getRange(nextRow, 1, 1, 2)
               .setValues([[`Test for ${data.name}`, `Generated on: ${new Date().toLocaleDateString()}`]])
               .setFontWeight("bold")
               .setBackground("#E0F2F1");
               
    for (let i = 0; i < lines.length; i++) {
      let currentLine = lines[i];
      // Hard check: Truncate any accidental runaway text fragment that breaches 49,000 char per cell
      if (currentLine.length > 49000) {
        currentLine = currentLine.substring(0, 49000) + "... [Truncated due to single row limit]";
      }
      outputMatrix.push([currentLine]);
    }
    
    outputSheet.getRange(nextRow + 1, 1, outputMatrix.length, 1).setValues(outputMatrix);
    
    // Safety update: We write a short, clean note instead of the raw 50k+ text block here
    sheet.getRange(activeRow, 11).setValue(`Test printed to row ${nextRow}`);
    sheet.getRange(activeRow, 10).setValue("Complete");
    
    SpreadsheetApp.getUi().alert(`Success! The test for ${data.name} has been neatly laid out in the 'Generated_Tests' tab starting at Row ${nextRow}.`);
    
  } catch (e) {
    sheet.getRange(activeRow, 10).setValue("Error");
    SpreadsheetApp.getUi().alert("Error details: " + e.message);
  }
}