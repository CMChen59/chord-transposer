/**
 * 單元測試腳本：驗證 T1-1 核心樂理解析器 (music-theory.js)
 * 測試範圍涵蓋：
 * 1. 《償還》全曲方框級數和弦 (Am 原調 -> 轉女調 Cm / 男調 Fm)
 * 2. 《川の流れのように》全曲紅色英文和弦 (含華文前置升降記號 bE，C 原調 -> 轉 D 調)
 * 3. 各類延伸音、變化音、分數轉位與組成音計算驗證
 */

const assert = require('assert');
const MusicTheory = require('../js/music-theory.js');
const PianoVisualizer = require('../js/piano-visualizer.js');
const SheetParser = require('../js/sheet-parser.js');
const SheetExporter = require('../js/sheet-exporter.js');

console.log('=== 開始執行 T1-1 核心樂理解析器測試 ===\n');

// 1. 測試《償還》譜面出現的所有方框級數和弦 (原調 Am -> 目標女調 Cm)
const changHuanCases = [
  { raw: '6m',      expectedEngCm: 'Cm',       expectedNumCm: '1m',       expectedEngFm: 'Fm',       expectedNotesCm: ['C', 'Eb', 'G'] },
  { raw: '2m',      expectedEngCm: 'Fm',       expectedNumCm: '4m',       expectedEngFm: 'Bbm',      expectedNotesCm: ['F', 'Ab', 'C'] },
  { raw: '37',      expectedEngCm: 'G7',       expectedNumCm: '57',       expectedEngFm: 'C7',       expectedNotesCm: ['G', 'B', 'D', 'F'] },
  { raw: '37-9+5',  expectedEngCm: 'G7(b9#5)', expectedNumCm: '57-9+5',   expectedEngFm: 'C7(b9#5)', expectedNotesCm: ['G', 'B', 'D#', 'F', 'Ab'] },
  { raw: '6',       expectedEngCm: 'C',        expectedNumCm: '1',        expectedEngFm: 'F',        expectedNotesCm: ['C', 'E', 'G'] },
  { raw: '67',      expectedEngCm: 'C7',       expectedNumCm: '17',       expectedEngFm: 'F7',       expectedNotesCm: ['C', 'E', 'G', 'Bb'] },
  { raw: '67+5',    expectedEngCm: 'C7(#5)',   expectedNumCm: '17+5',     expectedEngFm: 'F7(#5)',   expectedNotesCm: ['C', 'E', 'G#', 'Bb'] },
  { raw: '77',      expectedEngCm: 'D7',       expectedNumCm: '27',       expectedEngFm: 'G7',       expectedNotesCm: ['D', 'F#', 'A', 'C'] },
  { raw: '2m7',     expectedEngCm: 'Fm7',      expectedNumCm: '4m7',      expectedEngFm: 'Bbm7',     expectedNotesCm: ['F', 'Ab', 'C', 'Eb'] },
  { raw: '57',      expectedEngCm: 'Bb7',      expectedNumCm: 'b77',      expectedEngFm: 'Eb7',      expectedNotesCm: ['Bb', 'D', 'F', 'Ab'] },
  { raw: '1',       expectedEngCm: 'Eb',       expectedNumCm: 'b3',       expectedEngFm: 'Ab',       expectedNotesCm: ['Eb', 'G', 'Bb'] },
  { raw: '7b',      expectedEngCm: 'Db',       expectedNumCm: 'b2',       expectedEngFm: 'Gb',       expectedNotesCm: ['Db', 'F', 'Ab'] },
  { raw: '5m6/7b',  expectedEngCm: 'Bbm6/Db',  expectedNumCm: 'b7m6/b2',  expectedEngFm: 'Ebm6/Gb',  expectedNotesCm: ['Bb', 'Db', 'F', 'G'] },
  { raw: '/5',      expectedEngCm: '/Bb',      expectedNumCm: '/b7',      expectedEngFm: '/Eb',      expectedNotesCm: ['Bb'] },
  { raw: '4M7',     expectedEngCm: 'AbM7',     expectedNumCm: 'b6M7',     expectedEngFm: 'DbM7',     expectedNotesCm: ['Ab', 'C', 'Eb', 'G'] }
];

console.log('【測試組 1】《償還》簡譜級數和弦解析與轉調 (原調 Am ➔ 女調 Cm / 男調 Fm)：');
for (const tc of changHuanCases) {
  const resCm = MusicTheory.transposeChord(tc.raw, 'Am', 'Cm');
  const resFm = MusicTheory.transposeChord(tc.raw, 'Am', 'Fm');

  assert(resCm !== null, `解析失敗: ${tc.raw}`);
  assert.strictEqual(resCm.englishChord, tc.expectedEngCm, `${tc.raw} 轉 Cm 英文和弦錯誤: 預期 ${tc.expectedEngCm}, 實際 ${resCm.englishChord}`);
  assert.strictEqual(resCm.fixedNumberChord, tc.expectedNumCm, `${tc.raw} 轉 Cm 固定調數字錯誤: 預期 ${tc.expectedNumCm}, 實際 ${resCm.fixedNumberChord}`);
  assert.strictEqual(resFm.englishChord, tc.expectedEngFm, `${tc.raw} 轉 Fm 英文和弦錯誤: 預期 ${tc.expectedEngFm}, 實際 ${resFm.englishChord}`);
  assert.deepStrictEqual(resCm.notes.english, tc.expectedNotesCm, `${tc.raw} 轉 Cm 組成音錯誤`);

  console.log(`  ✔ 原譜 [${tc.raw.padEnd(7)}] ➔ 女調(Cm): ${resCm.englishChord.padEnd(9)} | 數字: ${resCm.fixedNumberChord.padEnd(8)} | 男調(Fm): ${resFm.englishChord.padEnd(9)} | Cm組成音: ${resCm.notes.english.join('-')} (${resCm.notes.fixedNumber.join('-')})`);
}

// 2. 測試《川の流れのように》譜面出現的所有紅色英文和弦 (原調 C -> 建議調 D)
const kawaCases = [
  { raw: 'C',     expectedD: 'D',     expectedNumD: '2',     expectedNotesD: ['D', 'F#', 'A'] },
  { raw: 'Am',    expectedD: 'Bm',    expectedNumD: '7m',    expectedNotesD: ['B', 'D', 'F#'] },
  { raw: 'Em',    expectedD: 'F#m',   expectedNumD: '#4m',   expectedNotesD: ['F#', 'A', 'C#'] },
  { raw: 'Dm',    expectedD: 'Em',    expectedNumD: '3m',    expectedNotesD: ['E', 'G', 'B'] },
  { raw: 'G',     expectedD: 'A',     expectedNumD: '6',     expectedNotesD: ['A', 'C#', 'E'] },
  { raw: 'F',     expectedD: 'G',     expectedNumD: '5',     expectedNotesD: ['G', 'B', 'D'] },
  { raw: 'Fm',    expectedD: 'Gm',    expectedNumD: '5m',    expectedNotesD: ['G', 'Bb', 'D'] },
  { raw: 'Gsus4', expectedD: 'Asus4', expectedNumD: '6sus4', expectedNotesD: ['A', 'D', 'E'] },
  { raw: 'CM7',   expectedD: 'DM7',   expectedNumD: '2M7',   expectedNotesD: ['D', 'F#', 'A', 'C#'] },
  { raw: 'C7',    expectedD: 'D7',    expectedNumD: '27',    expectedNotesD: ['D', 'F#', 'A', 'C'] },
  { raw: 'bE',    expectedD: 'F',     expectedNumD: '4',     expectedNotesD: ['F', 'A', 'C'] },
  { raw: 'D7',    expectedD: 'E7',    expectedNumD: '37',    expectedNotesD: ['E', 'G#', 'B', 'D'] }
];

console.log('\n【測試組 2】《川の流れのように》英文與前置升降號和弦解析與轉調 (原調 C ➔ 目標調 D)：');
for (const tc of kawaCases) {
  const resD = MusicTheory.transposeChord(tc.raw, 'C', 'D');
  assert(resD !== null, `解析失敗: ${tc.raw}`);
  assert.strictEqual(resD.englishChord, tc.expectedD, `${tc.raw} 轉 D 英文和弦錯誤: 預期 ${tc.expectedD}, 實際 ${resD.englishChord}`);
  assert.strictEqual(resD.fixedNumberChord, tc.expectedNumD, `${tc.raw} 轉 D 固定調數字錯誤: 預期 ${tc.expectedNumD}, 實際 ${resD.fixedNumberChord}`);
  assert.deepStrictEqual(resD.notes.english, tc.expectedNotesD, `${tc.raw} 轉 D 組成音錯誤`);

  console.log(`  ✔ 原譜 [${tc.raw.padEnd(6)}] ➔ D調: ${resD.englishChord.padEnd(6)} | 數字: ${resD.fixedNumberChord.padEnd(6)} | D調組成音: ${resD.notes.english.join('-')} (${resD.notes.fixedNumber.join('-')})`);
}

// 3. 測試新調性升降記號與音階資訊查詢 (getKeySignatureDetails)
console.log('\n【測試組 3】新調性升降記號、音階與導音提示驗證：');
const keyTestCases = [
  { key: 'Am', expectedType: 'none',  expectedCount: 0, expectedAccEng: [],                       expectedAccNum: [] },
  { key: 'Cm', expectedType: 'flat',  expectedCount: 3, expectedAccEng: ['Bb', 'Eb', 'Ab'],       expectedAccNum: ['b7', 'b3', 'b6'] },
  { key: 'Fm', expectedType: 'flat',  expectedCount: 4, expectedAccEng: ['Bb', 'Eb', 'Ab', 'Db'], expectedAccNum: ['b7', 'b3', 'b6', 'b2'] },
  { key: 'D',  expectedType: 'sharp', expectedCount: 2, expectedAccEng: ['F#', 'C#'],             expectedAccNum: ['#4', '#1'] },
  { key: 'G',  expectedType: 'sharp', expectedCount: 1, expectedAccEng: ['F#'],                   expectedAccNum: ['#4'] },
  { key: 'bE', expectedType: 'flat',  expectedCount: 3, expectedAccEng: ['Bb', 'Eb', 'Ab'],       expectedAccNum: ['b7', 'b3', 'b6'] }
];

for (const kt of keyTestCases) {
  const details = MusicTheory.getKeySignatureDetails(kt.key);
  assert.strictEqual(details.accidentalType, kt.expectedType);
  assert.strictEqual(details.accidentalCount, kt.expectedCount);
  assert.deepStrictEqual(details.accidentalsEnglish, kt.expectedAccEng);
  assert.deepStrictEqual(details.accidentalsFixedNumber, kt.expectedAccNum);

  console.log(`  ✔ [${details.keyLabel}] ➔ ${details.badgeText}：${details.detailText}`);
  console.log(`     音階: ${details.scaleEnglish.join('-')} (${details.scaleFixedNumber.join('-')})${details.harmonicMinorNote ? ' | 💡 ' + details.harmonicMinorNote : ''}`);
}

// 4. 測試 T1-3 互動式鋼琴鍵盤狀態模型與 SVG 渲染 (PianoVisualizer)
console.log('\n【測試組 4】T1-3 鋼琴鍵盤視覺化模組 (左右手分區、黑白鍵判定與雙語標籤)：');
const pianoSamples = [
  { raw: '6m',     src: 'Am', tgt: 'Cm', desc: '《償還》主和弦 6m 轉 Cm' },
  { raw: '37-9+5', src: 'Am', tgt: 'Cm', desc: '《償還》變化屬七 37-9+5 轉 G7(b9#5)' },
  { raw: '5m6/7b', src: 'Am', tgt: 'Cm', desc: '《償還》轉位和弦 5m6/7b 轉 Bbm6/Db' }
];

for (const ps of pianoSamples) {
  const transposed = MusicTheory.transposeChord(ps.raw, ps.src, ps.tgt);
  const kbState = PianoVisualizer.buildKeyboardState(transposed);
  const svgStr = PianoVisualizer.renderPianoSVG(transposed);

  assert(kbState.keys.length === 36, '預設應產生 3 個八度共 36 個琴鍵');
  assert(kbState.highlightedKeys.length === 1 + transposed.notes.english.length, '標亮琴鍵數應等於 1 個左手低音 + 右手組成音數量');
  assert(svgStr.startsWith('<svg') && svgStr.endsWith('</svg>'), '應正確輸出 SVG 向量標籤');

  const keySummary = kbState.highlightedKeys.map(k => {
    const bw = k.isBlack ? '黑鍵' : '白鍵';
    return `[${k.intervalLabel}] ${k.displayEng}(${k.displayNum})(${bw}, MIDI:${k.midi})`;
  }).join(' | ');

  console.log(`  ✔ ${ps.desc} ➔ 標亮琴鍵: ${keySummary}`);
}

// 5. 測試 T2-2 Gemini Vision 樂譜解析過濾器與快取座標 (SheetParser)
console.log('\n【測試組 5】T2-2 樂譜視覺辨識過濾器 (過濾 R1~R8/Fill/Main 雜訊) 與內建實譜座標快取驗證：');
const mockAiRawList = [
  { raw: '[6m]',     xPercent: 11.8, yPercent: 41.2, line: 4 },
  { raw: 'R1',       xPercent: 32.0, yPercent: 12.0, line: 1 }, // 應被過濾
  { raw: 'Main A',   xPercent: 18.0, yPercent: 41.0, line: 4 }, // 應被過濾
  { raw: 'Fill B',   xPercent: 78.0, yPercent: 50.0, line: 5 }, // 應被過濾
  { raw: '37-9+5',   xPercent: 87.6, yPercent: 52.4, line: 5 },
  { raw: '5m6/7b',   xPercent: 89.6, yPercent: 14.6, line: 1 },
  { raw: 'bE',       xPercent: 91.5, yPercent: 44.8, line: 5 },
  { raw: 'R3.6',     xPercent: 25.0, yPercent: 45.0, line: 5 }  // 應被過濾
];

const filteredChords = SheetParser.sanitizeAndValidateChords(mockAiRawList, 1);
assert.strictEqual(filteredChords.length, 4, '應精準保留 4 個合法和弦並剔除 4 個電子琴控制標記');
assert.deepStrictEqual(
  filteredChords.map(c => c.raw),
  ['6m', '37-9+5', '5m6/7b', 'bE'],
  '清洗後的和弦字串應完全正確'
);
console.log(`  ✔ 雜訊過濾測試通過：輸入 8 項含 R1/Main A/Fill B/R3.6 雜訊，精準保留 [${filteredChords.map(c => c.raw).join(', ')}]`);

// 驗證內建範例譜座標快取中的所有和弦皆可 100% 轉調
const sampleKeys = Object.keys(SheetParser.BUILTIN_SAMPLE_RECOGNITION);
assert.strictEqual(sampleKeys.length, 3, '應包含《償還》第 1、2 頁與《川の流れ》共 3 頁預校對座標快取');
for (const sk of sampleKeys) {
  const pageData = SheetParser.BUILTIN_SAMPLE_RECOGNITION[sk];
  assert(pageData.chords.length > 0);
  pageData.chords.forEach(ch => {
    const tr = MusicTheory.transposeChord(ch.raw, pageData.detectedSourceKey, pageData.detectedTargetKey);
    assert(tr !== null, `${sk} 中的和弦 ${ch.raw} 轉調失敗`);
  });
  console.log(`  ✔ 預載快取 [${sk}] 共 ${pageData.chords.length} 個和弦座標與轉調驗證 100% 通過`);
}

// 6. 測試 T3-1 & T3-2 匯出標籤文字格式化與配色主題定義 (SheetExporter)
console.log('\n【測試組 6】T3-1 & T3-2 琴譜匯出標籤文字格式化與 4 種視覺主題驗證：');
assert.strictEqual(SheetExporter.formatTransposedTagText('37-9+5', 'Am', 'Cm', 'english'), 'G7(b9#5)');
assert.strictEqual(SheetExporter.formatTransposedTagText('37-9+5', 'Am', 'Cm', 'number'), '57-9+5');
assert.strictEqual(SheetExporter.formatTransposedTagText('37-9+5', 'Am', 'Cm', 'practice'), '37-9+5➔G7(b9#5)');
assert.deepStrictEqual(Object.keys(SheetExporter.TAG_THEME_STYLES), ['red-box', 'clean-cover', 'blue-box', 'yellow-box']);
console.log('  ✔ 匯出標籤三種模式格式化 (英文 / 固定調數字 / 練功對照) 與 4 種匯出配色主題驗證 100% 通過');

// 7. 測試實測可用視覺模型清單、額度統計函式與金鑰池管理 (防止未定義函式回歸錯誤)
console.log('\n【測試組 7】可用視覺模型配置、額度統計 (getTokenUsageStats) 與金鑰池防護驗證：');
assert(Array.isArray(SheetParser.AVAILABLE_VISION_MODELS), 'AVAILABLE_VISION_MODELS 應為陣列');
assert.strictEqual(SheetParser.getModelName(), 'gemini-3.6-flash', '預設模型應為實測最穩定快速的 gemini-3.6-flash');
assert(!SheetParser.AVAILABLE_VISION_MODELS.includes('gemini-3.8-pro'), '不應包含不存在的 gemini-3.8-pro');
const quotaStats = SheetParser.getTokenUsageStats();
assert.strictEqual(typeof quotaStats.remainingRequests, 'number', 'remainingRequests 應為有效數值');
assert.strictEqual(quotaStats.freeDailyRequestLimit, 20, '單組 Key 每日基礎額度應為 20 次');
const poolInfo = SheetParser.getApiKeyPoolInfo();
assert.strictEqual(typeof poolInfo.total, 'number', '金鑰池統計應正常回傳');
console.log(`  ✔ 預設模型 [${SheetParser.getModelName()}]、備援清單 [${SheetParser.AVAILABLE_VISION_MODELS.join(', ')}] 與額度統計驗證 100% 通過`);

// 7.5 反覆／跳躍記號與跳房子標記過濾 (ISSUE-014，樣本《Last Christmas》)
console.log('\n【測試組 7.5】反覆／跳躍記號過濾與和弦文法白名單 (ISSUE-014)：');
const navMarks = ['Coda', 'D.S. al Coda', '6th time to Coda', '1.3.5', '1.', '2.', 'Fine', 'D.C.', 'DS', 'DC', 'N.C.', 'Segno', 'To Coda', '%', 'Oh'];
const realChords = ['F♯m', 'F#m', 'A', 'Bm', 'Bm7', 'Em', 'Em7', 'E7', 'bE', 'Gsus4', 'CM7', 'Cmaj7', 'Dm7b5', 'Cadd9', 'C/E', '6m', '37-9+5', '5m6/7b', '/5', '7b', '4M7'];
const navResult = SheetParser.sanitizeAndValidateChords(
  [...navMarks, ...realChords].map((c, i) => ({ raw: c, xPercent: 5 + i, yPercent: 20 })), 1
).map(c => c.raw);
navMarks.forEach(m => assert(!navResult.includes(m), `導航／反覆記號 "${m}" 不應被當成和弦`));
const expectedReal = realChords.map(c => c.replace(/♯/g, '#'));
assert.deepStrictEqual(navResult, expectedReal, '合法和弦應全數保留且順序不變');
console.log(`  ✔ 過濾 ${navMarks.length} 種反覆／跳躍記號雜訊，並完整保留 ${realChords.length} 個合法和弦（含 F♯m 上標升記號）`);

// 7.6 單一數字方框和弦「1」保留 (ISSUE-016)
console.log('\n【測試組 7.6】方框單一數字和弦「1」與方框符號清洗 (ISSUE-016)：');
const boxedInputs = ['1', 1, '[1]', '【1】', '□1', '⬚1', '□6m', '⬚5m6/7b'];
const boxedResult = SheetParser.sanitizeAndValidateChords(
  boxedInputs.map((c, i) => ({ raw: c, xPercent: 5 + i, yPercent: 20 })), 1
).map(c => c.raw);
assert.deepStrictEqual(boxedResult, ['1', '1', '1', '1', '1', '1', '6m', '5m6/7b'], '方框符號應清除後保留和弦');
assert.strictEqual(SheetParser.sanitizeAndValidateChords([{ raw: '□', xPercent: 5, yPercent: 5 }], 1).length, 0, '只有方框符號應排除');
console.log(`  ✔ ${boxedInputs.length} 種方框寫法皆正確保留`);

// 7.7 兩軸混合尺度：X 為百分比、Y 為 0~1000 (ISSUE-016)
const mixed = SheetParser.sanitizeAndValidateChords([
  { raw: '3m', xPercent: 30, yPercent: 66 },
  { raw: '3m', xPercent: 71, yPercent: 148 }
], 2);
assert.deepStrictEqual(mixed.map(c => [c.xPercent, c.yPercent]), [[30, 6.6], [71, 14.8]], '兩軸應各自判定尺度');
console.log('\n【測試組 7.7】✔ X/Y 混合座標尺度各自正規化');

// 模擬 503 High Demand 跨模型自動備援測試
(async () => {
  const origFetch = global.fetch;
  const calledEndpoints = [];
  global.fetch = async (url) => {
    calledEndpoints.push(url);
    if (url.includes('gemini-3.8-flash')) {
      return {
        ok: false,
        status: 503,
        json: async () => ({ error: { message: 'This model is currently experiencing high demand.' } })
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 50, totalTokenCount: 150 },
        candidates: [{
          content: {
            parts: [{
              text: JSON.stringify({
                detectedSourceKey: 'Am',
                detectedTargetKey: 'Cm',
                chords: [{ raw: '6m', xPercent: 12.5, yPercent: 40.0, line: 1 }]
              })
            }]
          }
        }]
      })
    };
  };

  try {
    const res = await SheetParser.recognizeSheetPage('data:image/jpeg;base64,AA==', {
      fileName: 'mock_failover_test.pdf',
      pageNumber: 99,
      forceRefresh: true,
      apiKey: 'TEST_KEY_123',
      model: 'gemini-3.8-flash',
      retryDelaysMs: [0]
    });
    assert.strictEqual(res.usedModel, 'gemini-3.6-flash', '當 3.8-flash 發生 503 High Demand 時，應自動備援切換至 gemini-3.6-flash');
    assert.strictEqual(res.chords.length, 1, '備援模型應成功解析出 1 個和弦');
    console.log(`  ✔ 跨模型防塞車自動備援驗證通過：模擬 gemini-3.8-flash 發生 503 High Demand ➔ 自動秒切 [${res.usedModel}] 完成辨識`);

    // 模擬多頁 PDF (第 1 頁 + 第 2 頁) 連續辨識：驗證第 2 頁遭遇 JSON 格式雜訊或 RPM 限流時能自動容錯並完成第 2 頁辨識
    let page2Attempt = 0;
    global.fetch = async (url) => {
      page2Attempt++;
      if (page2Attempt === 1) {
        // 模擬第 2 頁第一次呼叫回傳截斷或無效 JSON，驗證備援迴圈能自動切換下一個模型完成第 2 頁
        return {
          ok: true,
          status: 200,
          json: async () => ({
            usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 20, totalTokenCount: 120 },
            candidates: [{ content: { parts: [{ text: 'INVALID_TRUNCATED_JSON_{' }] } }]
          })
        };
      }
      // 第二個備援模型回傳前後帶有額外說明文字的 JSON，驗證大括號萃取器與第 2 頁解析成功
      return {
        ok: true,
        status: 200,
        json: async () => ({
          usageMetadata: { promptTokenCount: 110, candidatesTokenCount: 60, totalTokenCount: 170 },
          candidates: [{
            content: {
              parts: [
                { thought: true, text: 'thinking trace...' },
                {
                  text: '以下是第 2 頁辨識結果：\n{"detectedSourceKey":null,"chords":[{"raw":"2m7","xPercent":22.4,"yPercent":18.6,"line":1},{"raw":"57","xPercent":54.1,"yPercent":18.6,"line":1}]}\n完成。'
                }
              ]
            }
          }]
        })
      };
    };

    const resPage2 = await SheetParser.recognizeSheetPage('data:image/jpeg;base64,BB==', {
      fileName: 'mock_multipage_test.pdf',
      pageNumber: 2,
      forceRefresh: true,
      apiKey: 'TEST_KEY_123',
      model: 'gemini-3.6-flash'
    });
    assert.strictEqual(resPage2.chords.length, 2, '第 2 頁應透過備援與 JSON 萃取成功辨識出 2 個和弦');
    assert.strictEqual(resPage2.chords[0].raw, '2m7');
    assert.strictEqual(resPage2.chords[1].raw, '57');
    console.log(`  ✔ 多頁 PDF 第 2 頁連續辨識容錯驗證通過：成功攔截格式異常並自動備援解析出第 2 頁共 ${resPage2.chords.length} 個和弦`);

    // 驗證 Gemini 0~1000 空間座標自動正規化為 0~100%，以及舊版被壓在 98% 或 50% 的異常快取自動清除機制
    const scaledChords = SheetParser.sanitizeAndValidateChords([
      { raw: '6m', xPercent: 254, yPercent: 162, line: 1 },
      { raw: '2m7', xPercent: 512, yPercent: 284, line: 2 },
      { raw: '37', xPercent: 760, yPercent: 284, line: 2 }
    ], 2);
    assert.strictEqual(scaledChords[0].xPercent, 25.4, '0~1000 座標 254 應自動正規化為 25.4%');
    assert.strictEqual(scaledChords[0].yPercent, 16.2, '0~1000 座標 162 應自動正規化為 16.2%');

    const corrupted98 = Array.from({ length: 19 }, (_, idx) => ({
      id: `bad_${idx}`,
      raw: '6m',
      xPercent: 98,
      yPercent: 98,
      line: 1
    }));
    assert.strictEqual(SheetParser.isCoordinateCacheCorrupted(corrupted98), true, '19 個被壓在 98% 的異常標籤應被判定為損毀快取');
    SheetParser.saveCachedRecognition('corrupted_test.pdf', 2, { chords: corrupted98 });
    assert.strictEqual(SheetParser.getCachedRecognition('corrupted_test.pdf', 2), null, '讀取損毀座標快取時應自動清除並回傳 null 以重新辨識');
    console.log('  ✔ 0~1000 空間座標自動百分比正規化與異常堆疊快取 (98% / 50%) 自動清除驗證 100% 通過');

    // 7.8 主力模型忙碌：重試 3 次後詢問，拒絕則不改用備援；同意才切換並記錄實際模型 (ISSUE-016)
    const calls = [];
    const asked = [];
    global.fetch = async (url) => {
      calls.push(url.match(/models\/([^:]+):/)[1]);
      if (url.includes('gemini-3.6-flash')) {
        return { ok: false, status: 503, json: async () => ({ error: { message: 'This model is currently experiencing high demand.' } }) };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: '{"chords":[{"raw":"1","xPercent":12,"yPercent":40}]}' }] } }] })
      };
    };
    const askOptions = (answer) => ({
      fileName: `mock_confirm_${answer}.pdf`,
      pageNumber: 1,
      forceRefresh: true,
      apiKey: 'TEST_KEY_123',
      model: 'gemini-3.6-flash',
      retryDelaysMs: [0, 0, 0],
      confirmFallback: async (info) => { asked.push(info.nextModel); return answer; }
    });
    await assert.rejects(SheetParser.recognizeSheetPage('data:image/jpeg;base64,CC==', askOptions(false)), /未改用備援模型/);
    assert.deepStrictEqual(calls, Array(4).fill('gemini-3.6-flash'), '主力模型應呼叫 1 + 3 次，且拒絕後不得呼叫備援');
    assert.strictEqual(SheetParser.getCachedRecognition('mock_confirm_false.pdf', 1), null, '拒絕備援時不得寫入快取');
    calls.length = 0;
    const accepted = await SheetParser.recognizeSheetPage('data:image/jpeg;base64,CC==', askOptions(true));
    assert.strictEqual(accepted.usedModel, 'gemini-3-flash-preview');
    assert.strictEqual(asked.length, 2, '每次辨識只詢問一次');
    SheetParser.saveCachedRecognition('mock_confirm_true.pdf', 1, { chords: accepted.chords });
    assert.strictEqual(SheetParser.getCachedRecognition('mock_confirm_true.pdf', 1).model, 'gemini-3-flash-preview', '手動微調回存後應保留模型紀錄');
    console.log('  ✔ 主力重試 3 次、備援前詢問、實際模型記錄驗證通過');

    console.log('\n🎉 所有測試案例 100% 通過！');
  } finally {
    global.fetch = origFetch;
  }
})();
