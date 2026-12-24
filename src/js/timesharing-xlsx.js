/* Builds the time-sharing calendar as an Excel file (.xlsx), entirely in the browser.
   An .xlsx file cannot hold macros, so the workbook uses formulas instead: the Days
   sheet has a dropdown for each date, and the Calendar sheet's colors, totals and
   pie chart follow it. */
(function () {
  'use strict';

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const COLORS = ['2672CF', 'D02FA0', '5E2CA5', 'A85B00', 'DBE2EA'];
  const DAY_MS = 86400000;
  const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const DRAW = 'http://schemas.openxmlformats.org/drawingml/2006/';
  const PACKAGE = 'http://schemas.openxmlformats.org/package/2006/';
  const TYPE = 'application/vnd.openxmlformats-officedocument.';

  // Cell styles, in the order they appear in stylesXml()
  const ST = { base: 0, year: 1, month: 2, weekday: 3, day: 4, head: 5, label: 6, count: 7, percent: 8,
    date: 9, text: 10, choice: 11, note: 12, swatch: 13 /* to 17 */ };

  /* ---- Helpers ---- */
  function esc(text) {
    return String(text)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function colName(n) {
    let s = '';
    for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s;
    return s;
  }
  function excelDate(ms) {
    const serial = (ms - Date.UTC(1899, 11, 30)) / DAY_MS;
    return serial < 61 ? serial - 1 : serial; // Excel wrongly treats 1900 as a leap year
  }

  function Sheet() { this.rows = {}; }
  Sheet.prototype.put = function (row, col, style, xml, type) {
    (this.rows[row] = this.rows[row] || {})[col] =
      '<c r="' + colName(col) + row + '" s="' + style + '"' + (type ? ' t="' + type + '"' : '') + (xml ? '>' + xml + '</c>' : '/>');
  };
  Sheet.prototype.text = function (row, col, style, value) {
    this.put(row, col, style, '<is><t xml:space="preserve">' + esc(value) + '</t></is>', 'inlineStr');
  };
  Sheet.prototype.number = function (row, col, style, value) { this.put(row, col, style, '<v>' + value + '</v>'); };
  Sheet.prototype.formula = function (row, col, style, formula, value) {
    this.put(row, col, style, '<f>' + esc(formula) + '</f><v>' + value + '</v>', value === '' ? 'str' : '');
  };
  Sheet.prototype.xml = function (height) {
    const rows = this.rows;
    const byNumber = function (a, b) { return a - b; };
    return '<sheetData>' + Object.keys(rows).sort(byNumber).map(function (r) {
      return '<row r="' + r + '"' + (height ? ' ht="' + (r === '1' ? 26.25 : height) + '" customHeight="1"' : '') + '>' +
        Object.keys(rows[r]).sort(byNumber).map(function (c) { return rows[r][c]; }).join('') + '</row>';
    }).join('') + '</sheetData>';
  };

  /* ---- Workbook parts ---- */
  function stylesXml() {
    const fill = function (rgb) { return '<fill><patternFill patternType="solid"><fgColor rgb="FF' + rgb + '"/><bgColor indexed="64"/></patternFill></fill>'; };
    const edge = function (side) { return '<' + side + ' style="thin"><color rgb="FF000000"/></' + side + '>'; };
    const xf = function (font, fillId, border, format, align) {
      return '<xf numFmtId="' + format + '" fontId="' + font + '" fillId="' + fillId + '" borderId="' + border + '" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"' +
        (align ? ' applyAlignment="1"><alignment ' + align + '/></xf>' : '/>');
    };
    const center = 'horizontal="center" vertical="center"';
    return XML + '<styleSheet xmlns="' + MAIN + '">' +
      '<numFmts count="3"><numFmt numFmtId="164" formatCode="d"/><numFmt numFmtId="165" formatCode="mmmm\\ d\\,\\ yyyy"/><numFmt numFmtId="166" formatCode="0.0%"/></numFmts>' +
      '<fonts count="5">' +
        '<font><sz val="10"/><name val="Calibri"/><family val="2"/></font>' +
        '<font><b/><sz val="10"/><name val="Calibri"/><family val="2"/></font>' +
        '<font><b/><sz val="20"/><name val="Calibri"/><family val="2"/></font>' +
        '<font><i/><sz val="10"/><name val="Calibri"/><family val="2"/></font>' +
        '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font></fonts>' +
      '<fills count="8"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
        fill('FFCC00') + COLORS.map(fill).join('') + '</fills>' +
      '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>' +
        ['left', 'right', 'top', 'bottom'].map(edge).join('') + '<diagonal/></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="18">' + [
        xf(0, 0, 0, 0), xf(2, 0, 0, 0, center), xf(1, 2, 1, 0, center), xf(1, 0, 1, 0, center),
        xf(0, 0, 1, 164, center), xf(1, 0, 1, 0, 'horizontal="left"'), xf(0, 0, 1, 0), xf(0, 0, 1, 0), xf(0, 0, 1, 166),
        xf(0, 0, 1, 165, 'horizontal="left"'), xf(0, 0, 1, 0), xf(0, 0, 1, 0), xf(3, 0, 0, 0, 'vertical="top" wrapText="1"')
      ].concat(COLORS.map(function (c, i) { return xf(i < 4 ? 4 : 0, 3 + i, 1, 0); })).join('') + '</cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
      '<dxfs count="4">' + COLORS.slice(0, 4).map(function (c) {
        return '<dxf><font><b/><color rgb="FFFFFFFF"/></font><fill><patternFill patternType="solid"><fgColor rgb="FF' + c + '"/><bgColor rgb="FF' + c + '"/></patternFill></fill></dxf>';
      }).join('') + '</dxfs></styleSheet>';
  }

  function chartXml(labels, counts) {
    const points = function (list) {
      return '<c:ptCount val="' + list.length + '"/>' + list.map(function (v, i) { return '<c:pt idx="' + i + '"><c:v>' + esc(v) + '</c:v></c:pt>'; }).join('');
    };
    return XML + '<c:chartSpace xmlns:c="' + DRAW + 'chart" xmlns:a="' + DRAW + 'main" xmlns:r="' + REL + '"><c:roundedCorners val="0"/><c:chart><c:autoTitleDeleted val="1"/>' +
      '<c:view3D><c:rotX val="30"/><c:rotY val="0"/><c:rAngAx val="0"/><c:perspective val="30"/></c:view3D>' +
      '<c:plotArea><c:layout/><c:pie3DChart><c:varyColors val="1"/><c:ser><c:idx val="0"/><c:order val="0"/>' +
      COLORS.map(function (c, i) {
        return '<c:dPt><c:idx val="' + i + '"/><c:bubble3D val="0"/><c:spPr><a:solidFill><a:srgbClr val="' + c + '"/></a:solidFill><a:ln w="6350"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln></c:spPr></c:dPt>';
      }).join('') +
      '<c:cat><c:strRef><c:f>Calendar!$AI$24:$AI$28</c:f><c:strCache>' + points(labels) + '</c:strCache></c:strRef></c:cat>' +
      '<c:val><c:numRef><c:f>Calendar!$AJ$24:$AJ$28</c:f><c:numCache><c:formatCode>General</c:formatCode>' + points(counts) + '</c:numCache></c:numRef></c:val>' +
      '</c:ser></c:pie3DChart></c:plotArea><c:plotVisOnly val="1"/><c:dispBlanksAs val="zero"/></c:chart>' +
      '<c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln><a:noFill/></a:ln></c:spPr></c:chartSpace>';
  }

  // Formulas look days up by name, so two people must not share one.
  function uniqueLabels(names) {
    const used = ['blank'];
    return names.map(function (name) {
      let label = name;
      for (let i = 2; used.includes(label.toLowerCase()); i++) label = name + ' (' + i + ')';
      used.push(label.toLowerCase());
      return label;
    });
  }

  function parts(data) {
    const year = data.year;
    const labels = uniqueLabels(data.labels);
    const all = labels.concat('Blank');
    const total = data.marks.length;
    const last = total + 1;
    const counts = [1, 2, 3, 4, 0].map(function (m) { return data.marks.split(String(m)).length - 1; });
    const marked = total - counts[4];

    /* Calendar sheet: same positions as the original workbook, three months per column block */
    const cal = new Sheet();
    const merges = [];
    const blocks = [];
    cal.number(1, 1, ST.year, year);
    MONTHS.forEach(function (name, m) {
      const left = 3 + 8 * Math.floor(m / 3);
      const top = 2 + 9 * (m % 3);
      const first = new Date(Date.UTC(year, m, 1)).getUTCDay();
      const length = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
      for (let c = 0; c < 7; c++) {
        cal.put(top, left + c, ST.month);
        cal.text(top + 1, left + c, ST.weekday, WEEKDAYS[c][0]);
      }
      cal.text(top, left, ST.month, name);
      merges.push(colName(left) + top + ':' + colName(left + 6) + top);
      blocks.push(colName(left) + (top + 2) + ':' + colName(left + 6) + (top + 7));
      for (let i = 0; i < 42; i++) {
        const row = top + 2 + Math.floor(i / 7);
        const day = i - first + 1;
        if (day < 1 || day > length) cal.put(row, left + i % 7, ST.day);
        else cal.number(row, left + i % 7, ST.day, excelDate(Date.UTC(year, m, day)));
      }
    });

    cal.text(2, 35, ST.note, 'To change a day, open the Days tab and pick from the dropdown. The colors, totals and chart update by themselves.');
    [36, 37, 38].forEach(function (c) { cal.put(2, c, ST.note); });
    merges.push('AI2:AL6');
    ['Time with', 'Overnights', 'Share'].forEach(function (t, i) { cal.text(23, 35 + i, ST.head, t); });
    all.forEach(function (label, i) {
      const row = 24 + i;
      cal.text(row, 35, ST.swatch + i, label);
      if (i < 4) {
        cal.formula(row, 36, ST.count, 'SUMPRODUCT(--(DayWho=AI' + row + '))', counts[i]);
        cal.formula(row, 37, ST.percent, 'IF(SUM(AJ$24:AJ$27)=0,"",AJ' + row + '/SUM(AJ$24:AJ$27))', marked ? counts[i] / marked : '');
      } else {
        cal.formula(row, 36, ST.count, 'ROWS(DayWho)-SUM(AJ24:AJ27)', counts[4]);
      }
    });
    cal.text(29, 35, ST.head, 'Total without blank days');
    cal.formula(29, 36, ST.count, 'SUM(AJ24:AJ27)', marked);
    cal.formula(29, 37, ST.percent, 'IF(AJ29=0,"",SUM(AK24:AK27))', marked ? 1 : '');

    const range = blocks.join(' ');
    const calendar = XML + '<worksheet xmlns="' + MAIN + '" xmlns:r="' + REL + '"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
      '<sheetViews><sheetView showGridLines="0" tabSelected="1" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15.95"/>' +
      '<cols><col min="1" max="1" width="9.6" customWidth="1"/><col min="2" max="33" width="3.7" customWidth="1"/><col min="34" max="34" width="3.7" customWidth="1"/>' +
      '<col min="35" max="35" width="24" customWidth="1"/><col min="36" max="37" width="11" customWidth="1"/><col min="38" max="38" width="6" customWidth="1"/></cols>' +
      cal.xml(15.95) +
      '<mergeCells count="' + merges.length + '">' + merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>' +
      '<conditionalFormatting sqref="' + range + '">' + [0, 1, 2, 3].map(function (i) {
        return '<cfRule type="expression" dxfId="' + i + '" priority="' + (i + 1) + '" stopIfTrue="1"><formula>INDEX(DayWho,MATCH(C4,DayDates,0))=$AI$' + (24 + i) + '</formula></cfRule>';
      }).join('') + '</conditionalFormatting>' +
      '<printOptions horizontalCentered="1" verticalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.75" bottom="0.4" header="0.3" footer="0.3"/>' +
      '<pageSetup orientation="landscape" fitToHeight="1"/><headerFooter><oddHeader>&amp;C&amp;"Calibri,Bold"&amp;18Time Sharing for ' + year + '</oddHeader></headerFooter>' +
      '<drawing r:id="rId1"/></worksheet>';

    /* Days sheet */
    const list = new Sheet();
    ['Date', 'Day', 'Overnight with'].forEach(function (t, i) { list.text(1, 1 + i, ST.head, t); });
    for (let i = 0; i < total; i++) {
      const ms = Date.UTC(year, 0, 1 + i);
      const mark = Number(data.marks[i]);
      list.number(i + 2, 1, ST.date, excelDate(ms));
      list.text(i + 2, 2, ST.text, WEEKDAYS[new Date(ms).getUTCDay()]);
      if (mark) list.text(i + 2, 3, ST.choice, labels[mark - 1]);
      else list.put(i + 2, 3, ST.choice);
    }
    const days = XML + '<worksheet xmlns="' + MAIN + '"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="15"/><cols><col min="1" max="1" width="20" customWidth="1"/><col min="2" max="2" width="13" customWidth="1"/><col min="3" max="3" width="30" customWidth="1"/></cols>' +
      list.xml() +
      '<conditionalFormatting sqref="C2:C' + last + '">' + [0, 1, 2, 3].map(function (i) {
        return '<cfRule type="expression" dxfId="' + i + '" priority="' + (i + 1) + '" stopIfTrue="1"><formula>C2=INDEX(Choices,' + (i + 1) + ')</formula></cfRule>';
      }).join('') + '</conditionalFormatting>' +
      '<dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="Not on the list" error="Pick a name from the dropdown, or clear the cell to leave the day blank." sqref="C2:C' + last + '"><formula1>Choices</formula1></dataValidation></dataValidations></worksheet>';

    const rel = function (id, type, target) { return '<Relationship Id="' + id + '" Type="' + REL + '/' + type + '" Target="' + target + '"/>'; };
    const rels = function (body) { return XML + '<Relationships xmlns="' + PACKAGE + 'relationships">' + body + '</Relationships>'; };
    const override = function (part, type) { return '<Override PartName="/xl/' + part + '" ContentType="' + TYPE + type + '+xml"/>'; };

    return {
      '[Content_Types].xml': XML + '<Types xmlns="' + PACKAGE + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
        override('workbook.xml', 'spreadsheetml.sheet.main') + override('worksheets/sheet1.xml', 'spreadsheetml.worksheet') + override('worksheets/sheet2.xml', 'spreadsheetml.worksheet') +
        override('styles.xml', 'spreadsheetml.styles') + override('drawings/drawing1.xml', 'drawing') + override('charts/chart1.xml', 'drawingml.chart') + '</Types>',
      '_rels/.rels': rels(rel('rId1', 'officeDocument', 'xl/workbook.xml')),
      'xl/workbook.xml': XML + '<workbook xmlns="' + MAIN + '" xmlns:r="' + REL + '"><sheets><sheet name="Calendar" sheetId="1" r:id="rId1"/><sheet name="Days" sheetId="2" r:id="rId2"/></sheets>' +
        '<definedNames><definedName name="_xlnm.Print_Titles" localSheetId="1">Days!$1:$1</definedName><definedName name="Choices">Calendar!$AI$24:$AI$27</definedName>' +
        '<definedName name="DayDates">Days!$A$2:$A$' + last + '</definedName><definedName name="DayWho">Days!$C$2:$C$' + last + '</definedName></definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>',
      'xl/_rels/workbook.xml.rels': rels(rel('rId1', 'worksheet', 'worksheets/sheet1.xml') + rel('rId2', 'worksheet', 'worksheets/sheet2.xml') + rel('rId3', 'styles', 'styles.xml')),
      'xl/worksheets/sheet1.xml': calendar,
      'xl/worksheets/_rels/sheet1.xml.rels': rels(rel('rId1', 'drawing', '../drawings/drawing1.xml')),
      'xl/worksheets/sheet2.xml': days,
      'xl/styles.xml': stylesXml(),
      'xl/drawings/drawing1.xml': XML + '<xdr:wsDr xmlns:xdr="' + DRAW + 'spreadsheetDrawing" xmlns:a="' + DRAW + 'main"><xdr:twoCellAnchor><xdr:from><xdr:col>34</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>7</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>37</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>21</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>' +
        '<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Time-sharing chart" descr="Pie chart of the overnights listed below it"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm>' +
        '<a:graphic><a:graphicData uri="' + DRAW + 'chart"><c:chart xmlns:c="' + DRAW + 'chart" xmlns:r="' + REL + '" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>',
      'xl/drawings/_rels/drawing1.xml.rels': rels(rel('rId1', 'chart', '../charts/chart1.xml')),
      'xl/charts/chart1.xml': chartXml(all, counts)
    };
  }

  /* ---- Zip (stored, no compression) ---- */
  function crc32(bytes) {
    let crc = -1;
    for (const b of bytes) {
      crc ^= b;
      for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
    return (crc ^ -1) >>> 0;
  }

  function zip(files) {
    const encoder = new TextEncoder();
    const chunks = [];
    const directory = [];
    let offset = 0;
    // Each field is [size in bytes, value]
    const record = function (fields) {
      const view = new DataView(new ArrayBuffer(fields.reduce(function (n, f) { return n + f[0]; }, 0)));
      let at = 0;
      fields.forEach(function (f) {
        if (f[0] === 4) view.setUint32(at, f[1], true); else view.setUint16(at, f[1], true);
        at += f[0];
      });
      return new Uint8Array(view.buffer);
    };
    const size = function (list) { return list.reduce(function (n, c) { return n + c.length; }, 0); };

    Object.keys(files).forEach(function (path) {
      const name = encoder.encode(path);
      const body = encoder.encode(files[path]);
      const shared = [[2, 20], [2, 0x0800], [2, 0], [2, 0], [2, 0x21], [4, crc32(body)], [4, body.length], [4, body.length], [2, name.length], [2, 0]];
      const local = [record([[4, 0x04034b50]].concat(shared)), name, body];
      directory.push(record([[4, 0x02014b50], [2, 20]].concat(shared, [[2, 0], [2, 0], [2, 0], [4, 0], [4, offset]])), name);
      chunks.push.apply(chunks, local);
      offset += size(local);
    });
    const count = Object.keys(files).length;
    const end = record([[4, 0x06054b50], [2, 0], [2, 0], [2, count], [2, count], [4, size(directory)], [4, offset], [2, 0]]);
    return new Blob(chunks.concat(directory, [end]), { type: TYPE + 'spreadsheetml.sheet' });
  }

  function fileName(name, year) {
    const safe = name.replace(/[\u0000-\u001F\\/:*?"<>|.]/g, '').trim().replace(/\s+/g, '-');
    return (safe ? safe + '-' : '') + year + '-timeshare-cal.xlsx';
  }

  /* data: { year, name (for the file name), labels (first, second, shared, other), marks } */
  window.downloadTimesharingWorkbook = function (data) {
    const url = URL.createObjectURL(zip(parts(data)));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName(data.name, data.year);
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    return link.download;
  };
}());
