/* 歷史研習室 — 歷年題庫分類統一 × 20 套標準題型框架（對齊《命題趨勢與2027》及《歷史科答題技巧筆記》） */
(function () {
  'use strict';

  const CANONICAL_TOPICS = [
    { id: '香港', part: '甲部' },
    { id: '中國現代化', part: '甲部' },
    { id: '日本與東南亞', part: '甲部' },
    { id: '兩次世界大戰', part: '乙部' },
    { id: '戰後衝突與和平', part: '乙部' },
    { id: '歐洲經濟統合', part: '乙部' },
    { id: '社會文化國際協作', part: '乙部' }
  ];

  const P1_TYPES = [
    '評估／立場論證', '態度／看法／觀點', '特徵／性質', '主要信息／漫畫解讀',
    '比較異同', '因果／影響／原因', '目的／動機', '情境代入／辨識',
    '公允／偏見／準確性', '用處與局限'
  ];

  const P2_TYPES = [
    '相對重要性／主因', '在甚麼程度上', '評估成效／作用', '在哪些方面／討論因素',
    '雙主項／雙重任務', '比較異同', '轉變與延續', '轉捩點', '追溯並解釋', '多於／而非'
  ];

  const SRC_TYPES = ['文字資料', '漫畫', '數據／統計表', '地圖／年表', '海報／宣傳畫／照片'];

  // Graceful mapping from legacy SKILLS card labels in app.js to the new unified canonical qtypes
  const LEGACY_TYPE_MAP = {
    '資料解讀': { paper: '1', type: '特徵／性質' },
    '態度與看法': { paper: '1', type: '態度／看法／觀點' },
    '主要信息與目的': { paper: '1', type: '主要信息／漫畫解讀' },
    '特徵與歸納': { paper: '1', type: '特徵／性質' },
    '數據與趨勢': { paper: '1', type: '特徵／性質' },
    '資料互證': { paper: '1', type: '比較異同' },
    '公允與偏見': { paper: '1', type: '公允／偏見／準確性' },
    '角色與影響': { paper: '2', type: '評估成效／作用' },
    '相對重要性': { paper: '2', type: '相對重要性／主因' },
    '程度與成效': { paper: '2', type: '評估成效／作用' },
    '因果與闡述': { paper: '2', type: '在哪些方面／討論因素' },
    '多於與而非': { paper: '2', type: '多於／而非' },
    '歷史情境與代入': { paper: '1', type: '情境代入／辨識' },
    '資料與己知': { paper: '1', type: '評估／立場論證' },
    '還是與選擇': { paper: '1', type: '評估／立場論證' }
  };

  // 19 Canonical Frameworks (10 Paper 1 + 9 Paper 2) strictly aligned to《歷史科答題技巧筆記》
  const FRAMEWORKS = {
    paper1: {
      '評估／立場論證': {
        code: 'P1-01',
        noteChapter: '運用資料與個人所知 ／ 還是（二選一判斷）',
        guideId: 'guide-1-47',
        stanceBadge: '必須表明立場',
        evidenceBadge: '資料運用 ＋ 個人所知並重（8 分題建議各約 4 分）',
        steps: [
          { num: '❶', label: '表明清晰立場', desc: '開宗明義回應整句命題（同意／不同意／多大程度／二選一），切忌只答半句。' },
          { num: '❷', label: '參考資料論證', desc: '分點引用指定資料（如資料 A 及 B），寫明「根據資料 X」，並解釋線索如何支持立場。' },
          { num: '❸', label: '個人所知論證', desc: '另起段落寫明「就我所知」，補充題目指定時限內至少 2 個具體史實並扣題闡釋。' },
          { num: '❹', label: '平衡衡量與小結', desc: '簡析另一面理據或反駁另一選項（遇「還是」題必兼論兩方），最後重申立場收束。' }
        ],
        starters: [
          '我同意／不同意「……」此說，因為……',
          '參考資料 A／B，……這反映……',
          '就我所知，首先……其次……',
          '誠然……然而比較而言……總括而言，……'
        ],
        rubric: [
          '高階（7–8分）：立場清晰貫穿全文，兼顧指定資料與時限內個人所知，論證平衡並有比較衡量。',
          '中階（4–6分）：能運用資料及部分己知，惟解釋略簡、單向論述或未分段清楚交代兩類證據。',
          '初階（1–3分）：只用資料或只背己知（易觸發封頂），或引用時限以外的無效史實。'
        ],
        pitfalls: [
          '只運用資料或只寫個人所知，忘記筆記強調「資料與個人所知各約一半」的結構要求。',
          '忽略題目指定時限，寫入時限以外年份的史實（無效得分）。',
          '遇到「還是」二選一題只解釋自己選擇的一方，完全漏評另一選項。'
        ]
      },
      '態度／看法／觀點': {
        code: 'P1-02',
        noteChapter: '態度與看法 ／ 用語及論據',
        guideId: 'guide-1-104',
        stanceBadge: '須用具體形容詞／完整看法句',
        evidenceBadge: '純據指定資料（問「用語及論據」須分項作答）',
        steps: [
          { num: '❶', label: '明確態度／看法', desc: '「態度」用具體情緒形容詞（悲觀、支持、反對、嘲諷、欣賞）；「看法」用完整判斷句；忌寫「正面／負面」。' },
          { num: '❷', label: '引用資料線索', desc: '引述關鍵字詞或畫面細節；若題目列明「用語及論據」，必須清楚分列「用語方面」及「論據方面」。' },
          { num: '❸', label: '推論解釋連繫', desc: '解釋所引字句的語氣／貶褒義或論據內容如何印證作者所持的態度或看法。' },
          { num: '❹', label: '扣題小結', desc: '以「由此可見，作者對……持……態度／認為……」緊扣題旨作結。' }
        ],
        starters: [
          '資料 X 作者對……持［支持／讚賞／悲觀／反對／質疑］的態度（／認為……）。',
          '首先，在用語方面，作者運用「……」等負面／正面措辭形容……',
          '其次，在論據方面，資料指出……這反映作者認為……',
          '由此可見，資料 X 作者對……持……態度／看法。'
        ],
        rubric: [
          '滿分關鍵：1 分來自精準命名具體態度／看法 ＋ 其餘分數來自精準線索與推論解釋。',
          '進階提醒：若資料具雙重態度（如既讚賞又質疑），須兩面兼備方可取滿分。'
        ],
        pitfalls: [
          '只寫「正面／負面態度」而沒用具體形容詞（筆記明言單寫正面／負面不會得分）。',
          '題問「用語及論據」時混為一談，沒有寫明哪句屬「用語（措辭性質）」、哪句屬「論據」。',
          '只抄錄資料句子而不作解釋推論。'
        ]
      },
      '特徵／性質': {
        code: 'P1-03',
        noteChapter: '特徵與性質 ／ 數據與圖表解讀 ／ 角色',
        guideId: 'guide-1-65',
        stanceBadge: '以自己文字概括提煉屬性',
        evidenceBadge: '據資料線索歸納（數據題必列年份與數值）',
        steps: [
          { num: '❶', label: '概括命名特徵／趨勢／角色', desc: '提煉高層次屬性詞（如「不干涉」「持續上升」「利益協調者」），忌照抄事件名或原文描述。' },
          { num: '❷', label: '援引具體資料線索', desc: '引用最能證明該屬性的文字、年表分期或數據起訖年份與數值（留意單位）。' },
          { num: '❸', label: '歸納與推論解釋', desc: '解釋該項線索如何反映出共同屬性、演變趨勢或實質角色作用。' },
          { num: '❹', label: '扣題小結', desc: '收束重申；若題目要求「兩項特徵」，須確保兩點各自獨立不重複。' }
        ],
        starters: [
          '根據資料 X，……的一項［特徵／性質／趨勢／角色］是……',
          '從資料 X 可見，由［年份］的［數值］升／跌至［年份］的［數值］（／資料指出……）。',
          '這反映出……而非個別現象，體現了……的特徵／作用。',
          '由此可見，……是當時的一項顯著特徵／趨勢。'
        ],
        rubric: [
          '滿分關鍵：每項均須齊備「概括命名（非照抄）＋ 具體線索（數據含年份與數值）＋ 歸納解釋」。',
          '角色題提醒：可用「形容詞＋者」（如協調者、推動者），切忌只寫「很大／重要角色」。'
        ],
        pitfalls: [
          '直接照抄資料原句或把具體事件名稱當成「特徵」或「性質」。',
          '數據題只列數字不歸納「上升／下降／反覆」趨勢，或混淆「人數」與「百分比」。',
          '要求兩項特徵時兩點意思重疊；角色題只評論角色大小而無說明實質作用。'
        ]
      },
      '主要信息／漫畫解讀': {
        code: 'P1-04',
        noteChapter: '漫畫解讀 ／ 主要信息',
        guideId: 'guide-1-159',
        stanceBadge: '一句完整信息：主體＋行動＋觀點',
        evidenceBadge: '出版年份國籍 ＋ 畫面象徵／動作／標題對話',
        steps: [
          { num: '❶', label: '概括完整主要信息', desc: '一句交代「主體 ＋ 行動 ＋ 漫畫家觀點／批評」（如「批評美國在古巴導彈問題上持雙重標準、相當虛偽」）。' },
          { num: '❷', label: '援引畫面關鍵線索', desc: '先看出版年份及國家，再指出人物身分標記、動作表情、物件比例及標題對話。' },
          { num: '❸', label: '解讀象徵與反差', desc: '將畫面符號轉譯為歷史含義，解釋為何構成諷刺、批評或警醒。' },
          { num: '❹', label: '扣題小結', desc: '簡潔重申漫畫傳遞的核心信息。' }
        ],
        starters: [
          '資料 X 漫畫的主要信息是批評／諷刺［主體］透過［行動］造成［虛偽／失敗／威脅］。',
          '從資料 X 所見，漫畫於［年份］在［國家］出版，畫面中代表［對象］的……正……而標題寫着「……」。',
          '當中［物件／動作］象徵……這反映漫畫家認為……',
          '由此可見，資料 X 漫畫的主要信息是……'
        ],
        rubric: [
          '滿分關鍵：「具體信息（主體＋行動＋觀點）」＋「具體畫面線索」＋「象徵推論解釋」三者並重。'
        ],
        pitfalls: [
          '主要信息寫得太含糊（例如只寫「批評美國的行為」卻沒說明批評甚麼）。',
          '停留在「睇圖作文」逐件描述畫面，未解讀背後的政治象徵與觀點。',
          '忽略漫畫的出版年份與國家背景，誤判漫畫家的政治立場。'
        ]
      },
      '比較異同': {
        code: 'P1-05',
        noteChapter: '論點、線索、解釋與小結 ／ 常見比較失誤',
        guideId: 'guide-1-37',
        stanceBadge: '訂立共同準則・同段直接對照',
        evidenceBadge: '資料甲與資料乙並排引證',
        steps: [
          { num: '❶', label: '確立共同比較準則', desc: '先講清比較甚麼層面，並直接指出兩份資料觀點／情況「相同」或「相異」（或能否互相支持）。' },
          { num: '❷', label: '援引資料甲線索', desc: '引用資料甲在該準則下的核心內容或主張。' },
          { num: '❸', label: '同段直接對照資料乙', desc: '以「同樣地／相反」緊接引用資料乙在同一個準則下的對應線索。' },
          { num: '❹', label: '點明異同並小結', desc: '解釋兩者為何相同／相反（或支持程度），緊扣題目收束。' }
        ],
        starters: [
          '相同之處在於，在［共同準則］方面，資料 A 與 B 均認為……資料 A 指出……；同樣地，資料 B 亦反映……',
          '相異之處在於，在［共同準則］方面，資料 A 認為……；相反，資料 B 則指出……',
          '由此可見，兩份資料在……方面相同，但在……方面存在明顯分歧。'
        ],
        rubric: [
          '滿分關鍵：必須在「同一準則、同一段落」直接比較甲乙；若問「比較看法」須異同兼顧（按題旨而定）。'
        ],
        pitfalls: [
          '「分述當比較」：首段只講資料 A、次段只講資料 B，全段沒有直接比較（常被封頂於低階）。',
          '未審清題目問「相同」、「不同」、「共同關注點」抑或「異同兼論」。',
          '資料互證題誤以為題材一樣便是互相支持，沒有驗證同一命題。'
        ]
      },
      '因果／影響／原因': {
        code: 'P1-06',
        noteChapter: '論點、線索、解釋與小結 ／ 運用資料與個人所知',
        guideId: 'guide-1-37',
        stanceBadge: '直指因果機制（為何導致）',
        evidenceBadge: '據資料線索（及指定個人所知／新制 (ii) 3 分史實題）',
        steps: [
          { num: '❶', label: '點明核心原因／影響', desc: '每點清晰提出一項具體原因或具體影響（若問短期及長期，須分開清楚交代）。' },
          { num: '❷', label: '援引資料或史實證據', desc: '引用指定資料線索；若題目要求「參考史實／就你所知」，須補齊時限內準確史例。' },
          { num: '❸', label: '闡釋因果機制', desc: '重點解釋「如何促成／引發／加劇該結果」，而非單純複述事件經過。' },
          { num: '❹', label: '扣題小結', desc: '把結果扣回題目所問的歷史現象或事件。' }
        ],
        starters: [
          '導致……的一個主要原因，是……',
          '根據資料 X（／參考……年間的史實），……',
          '這促使／加劇了……最終引發／導致……',
          '由此可見，……對……造成了深遠的短期／長期影響。'
        ],
        rubric: [
          '滿分關鍵：因果鏈條清晰；2025–2026 新式「(i) 1分資料＋(ii) 3分個人所知」中，(ii) 須緊扣 (i) 答案深入解釋成因。'
        ],
        pitfalls: [
          '把時間先後當成因果關係，只列史實不解釋「為何導致結果」。',
          '題目要求「短期及長期影響」或「有利與不利影響」時遺漏其中一面。',
          '未看清題目是否需要「個人所知」，答非所問。'
        ]
      },
      '目的／動機': {
        code: 'P1-07',
        noteChapter: '目的 Purpose',
        guideId: 'guide-1-218',
        stanceBadge: '必含三要素：受眾 ＋ 意圖動詞 ＋ 預期效果',
        evidenceBadge: '出版背景（國家／機構／年份）＋ 畫面／宣傳內容',
        steps: [
          { num: '❶', label: '明確目的與目標受眾', desc: '同時交代「向誰（受眾）」＋「做甚麼（美化／醜化／號召／爭取支持／警醒）」＋「期望達成甚麼效果」。' },
          { num: '❷', label: '援引出處與內容線索', desc: '交代發佈方、出版年份及最關鍵的畫面、標語或演說字句。' },
          { num: '❸', label: '解釋影響受眾之機制', desc: '說明該宣傳手法如何左右受眾情緒或行為，達成發佈者的政治／社會動機。' },
          { num: '❹', label: '扣題小結', desc: '簡潔重申受眾與核心目的。' }
        ],
        starters: [
          '資料 X［海報／漫畫／演說］的目的是向［目標受眾］［醜化／美化／宣揚／爭取支持］……以引起其［反感／支持／行動］。',
          '資料 X 於［年份］由［發佈者］出版，當中描繪／強調……',
          '這反映發佈者企圖透過……來影響［目標受眾］的觀感，從而……',
          '由此可見，資料 X 的目的是向［目標受眾］……'
        ],
        rubric: [
          '滿分關鍵：「明確受眾 ＋ 具體意圖動詞 ＋ 預期效果」＋「出處與內容線索」＋「推論解釋」。'
        ],
        pitfalls: [
          '遺漏「目標受眾」（筆記錯誤示範重點指出：只寫「醜化北約」而未寫明受眾會失分）。',
          '把海報或演說的「表面內容重述」誤當成發佈者的「意圖目的」。',
          '忽略出版國家與年份背景。'
        ]
      },
      '情境代入／辨識': {
        code: 'P1-08',
        noteChapter: '假設你是：歷史情境代入',
        guideId: 'guide-1-352',
        stanceBadge: '鎖定當時身分與年代・嚴禁事後孔明',
        evidenceBadge: '僅限「當時已知」之資料線索與史實',
        steps: [
          { num: '❶', label: '鎖定身分與立場（或辨識答案）', desc: '代入題以第一人稱表明角色立場；辨識題直接指出推斷之年份／歷史事件。' },
          { num: '❷', label: '緊扣資料線索逐點回應', desc: '準確抽出資料中的具體指控、論點或畫面特徵（若涉兩份資料須分別回應）。' },
          { num: '❸', label: '以「當時已知史實」推論反駁', desc: '切合該角色的政治利益與視角，運用該時間點或之前的史實作出取捨或辯護。' },
          { num: '❹', label: '符合角色口吻小結', desc: '以該角色視角收束全文（或重申推斷依據）。' }
        ],
        starters: [
          '假設我是［年份］的［指定角色］，面對資料 X 的指控／局勢，我會作以下回應／選擇：',
          '針對資料 X 指出……，我認為此說並不成立／值得支持，因為在當時［當時之前史實］……',
          '總括而言，站在［指定角色］當時的處境與利益出發，……'
        ],
        rubric: [
          '滿分關鍵：角色同理心鮮明、嚴格遵守時間下限（絕無後見之明）、全面回應所有指定資料。'
        ],
        pitfalls: [
          '「事後孔明」：代入 1937 年或 1945 年人物卻引用日後數十年的結果（嚴重違反歷史情境）。',
          '中途忘記第一人稱角色立場，寫回現代局外人的客觀評論。',
          '題目要求分別回應資料 C 及 D 時漏答其中一份。'
        ]
      },
      '公允／偏見／準確性': {
        code: 'P1-09',
        noteChapter: '公允與偏見',
        guideId: 'guide-1-273',
        stanceBadge: '明確判斷公允／存有偏見（批評 ≠ 偏見）',
        evidenceBadge: '先抽資料觀點 ＋ 再用個人所知史實核證',
        steps: [
          { num: '❶', label: '明確判斷公允／偏見程度', desc: '表明觀點是否符合事實且理據充分（偏見分四類：讚頌、反對、價值觀、一概而論）。' },
          { num: '❷', label: '歸納資料核心觀點', desc: '引用資料線索，先清楚交代資料到底提出甚麼批評或描述。' },
          { num: '❸', label: '運用個人所知史實查證', desc: '以當時客觀史實核驗：有充分史實支持即屬公允；忽略客觀處境或反例則有失公允／存偏見。' },
          { num: '❹', label: '扣題小結', desc: '綜合證據重申公允或偏見之判斷。' }
        ],
        starters: [
          '我認為資料 X 對……的批評［不存有偏見／存有偏見／不完全公允］。',
          '根據資料 X，作者批評／指出……',
          '就我所知，當時［具體史實］顯示……這證明資料說法［符合事實／忽略了……］。',
          '由此可見，資料 X 的觀點［公允／存有偏見］。'
        ],
        rubric: [
          '滿分關鍵：「明確判斷」＋「準確抽出資料觀點」＋「以具體史實核證其充分或片面之處」。'
        ],
        pitfalls: [
          '誤以為「針對或批評某國／某人就一定等於有偏見」（筆記重點警示：只要基於事實、理據充分即非偏見）。',
          '單憑作者國籍或身分斷定有偏見，沒有提出具體史實檢驗內容。',
          '只重述資料內容而欠缺個人所知佐證。'
        ]
      },
      '用處與局限': {
        code: 'P1-10',
        noteChapter: '用處與局限',
        guideId: 'guide-1-326',
        stanceBadge: '問「多大用處」須立場；問「有何用處和局限」則分述',
        evidenceBadge: '用處緊扣資料 ＋ 局限必用個人所知點出具體缺口',
        steps: [
          { num: '❶', label: '界定研究問題與立場', desc: '緊扣題目指定的歷史課題與時限；問「有多大用處」須先表態（很大／一定／有限用處）。' },
          { num: '❷', label: '資料用處（緊扣資料）', desc: '具體說明資料反映了研究問題的「哪一個具體範疇／措施」，並引用資料線索解釋。' },
          { num: '❸', label: '資料局限（個人所知）', desc: '運用時限內相關史實，點出資料「未能涵蓋的重要面向、時期起伏或另一角度」。' },
          { num: '❹', label: '整體衡量小結', desc: '總結資料能提供甚麼證據、缺少甚麼關鍵內容。' }
        ],
        starters: [
          '就理解［指定研究問題］而言，資料 X 有一定用處，但也存在明顯局限。',
          '首先，在用處方面，資料 X 具體反映了［某範疇］的發展。根據資料 X，……',
          '然而就我所知，資料 X 亦有其局限：第一，它未能反映……例如［時限內具體史實］……',
          '總括而言，資料 X 雖有助了解……惟未能全面涵蓋……故其用處有限。'
        ],
        rubric: [
          '滿分關鍵：用處須明確回答「反映哪方面」並引資料；局限須以「時限內個人所知」點出實質內容缺口。'
        ],
        pitfalls: [
          '用處只寫「反映該時期經濟發展」太籠統，或離題背史實代替引資料。',
          '局限只空泛寫「資料有偏見／得一份資料唔全面」，卻未以個人所知舉出資料遺漏了甚麼具體史實。',
          '局限所舉的史實超出題目指定時限。'
        ]
      }
    },
    paper2: {
      '相對重要性／主因': {
        code: 'P2-01',
        noteChapter: '相對重要性 ／ 駁論的兩種方法 ／ 建立論文框架',
        guideId: 'guide-2-531',
        stanceBadge: '必須表明立場 ＋ 必須提出駁論',
        proportion: '題目因素／主因（約 60%）＋ 過渡 ＋ 其他因素與駁論（約 40%）',
        steps: [
          { num: '❶', label: '引言：立場與比較準則', desc: '清晰表明題目因素是否「最重要／主要因素」，並預告用以衡量的比較準則（根本因 vs 催化劑、長期 vs 短期）。' },
          { num: '❷', label: '主因論證（約 60%）', desc: '按不同範疇深入闡釋主因如何奠定基礎或觸發結果，每段嚴守「主題句→闡釋→史例→小結」。' },
          { num: '❸', label: '過渡 ＋ 其他因素（約 40%）', desc: '交代 1–2 項其他重要因素的具體作用（若題目已列明指定比較因素，則只比該些因素）。' },
          { num: '❹', label: '針對性駁論（二法擇一）', desc: '運用筆記兩大駁論法：① 論證因果關係（甲誘發／加劇乙）或 ② 比較影響力（廣度、深遠性、主動性）。' },
          { num: '❺', label: '結論：重申相對重要性', desc: '綜合比較各因素的解釋力，首尾呼應重申立場。' }
        ],
        starters: [
          '我同意／不同意［結果］主要是由［指定因素］所致。以下將從……並與其他因素比較其相對重要性。',
          '或有人說，［其他因素］亦促成了……。然而，兩者存在密切因果關係——若非［主因］，［其他因素］難以單獨發揮決定作用。',
          '相較［其他因素］僅屬短期／局部影響，［主因］更為根本且長遠，故為最重要因素。'
        ],
        rubric: [
          'A 級（23–25分）：準確掌握相對重要性要求，內容均衡、史實精準，能以明確準則對各因素作出有力駁論與比較，組織流暢。',
          'B–C 級（17–22分）：了解題旨並兼論多項因素，惟駁論比較略嫌簡略或層次欠深。',
          'D–E 級（11–16分）：以分段鋪陳各因素史實為主，缺乏實質比較與駁論。'
        ],
        pitfalls: [
          '逐段列出各個因素後直接寫結論，全篇欠缺「駁論與比較」（最常阻礙升上高階）。',
          '題目已限定只比較某兩項因素時，自行加入大量題外因素稀釋焦點。',
          '誤以「史例數目多／字數長」證明某因素較重要，而非以因果關係或根本性比較。'
        ]
      },
      '在甚麼程度上': {
        code: 'P2-02',
        noteChapter: '在甚麼程度上 ／ 何時需要表達立場',
        guideId: 'guide-2-511',
        stanceBadge: '必須衡量程度（很大／有限程度）＋ 正反對照',
        proportion: '支持立場論點（約 60–80%）＋ 過渡 ＋ 反方論點與衡量比較（約 20–40%）',
        steps: [
          { num: '❶', label: '引言：界定概念與程度立場', desc: '清晰界定題目核心概念（如「現代化」「蛻變」），並明確表達「很大／有限／部分程度」立場。' },
          { num: '❷', label: '正方論點（60–80%）', desc: '按政、經、社、外等不同層面，引用準確史實闡釋符合該概念之表現。' },
          { num: '❸', label: '過渡 ＋ 反方局限（20–40%）', desc: '指出在同一或相關層面中尚未達標、反例或局限之處。' },
          { num: '❹', label: '程度比較衡量', desc: '當段對照正反表現（對比歷史起點、實質影響深度），論證為何整體仍屬「很大／有限程度」。' },
          { num: '❺', label: '結論：依準則重申程度', desc: '歸納各層面衡量結果，保持前後立場完全一致。' }
        ],
        starters: [
          '參考［時限］的發展，我認為……在［很大／有限］程度上符合……。以下將從政治、經濟、社會等層面衡量。',
          '然而，在某些層面上，……仍然未能完全達致……',
          '儘管存在上述局限，對比其歷史起點與核心制度突破，整體而言仍在［很大／有限］程度上……'
        ],
        rubric: [
          'A 級（23–25分）：概念界定準確、正反均衡、衡量程度的準則清晰有力，史實精準且扣題緊密。',
          'B–C 級（17–22分）：正反兼備且史實大致準確，惟程度衡量略顯表面。',
          'D–E 級（11–16分）：單向鋪陳史實，欠缺反方檢視或程度判斷含糊。'
        ],
        pitfalls: [
          '只寫支持立場的一面，完全忽略反方限制或反例。',
          '只以「篇幅長、例子多」當作程度大，欠缺明確比較與衡量準則。',
          '立場模稜兩可，結尾仍未交代「很大」還是「有限」程度。'
        ]
      },
      '評估成效／作用': {
        code: 'P2-03',
        noteChapter: '成效 ／ 何時需要表達立場 ／ 結論',
        guideId: 'guide-2-552',
        stanceBadge: '必須提出評估立場 ＋ 訂立評估準則',
        proportion: '按 3–4 個層面逐段對照「成效 vs 限制 → 當段評估成效高低」',
        steps: [
          { num: '❶', label: '引言：評估立場與準則', desc: '明確指出整體成效屬「顯著／有限／失效大於成效」，並訂立準則（普遍 vs 部分、短期 vs 長期、表面 vs 根本）。' },
          { num: '❷', label: '層面正文（每段四步）', desc: '於政、經、社、維和等不同層面，依「主題句 → 具體成效（史例）→ 顯著限制（史例）→ 當段衡量程度」展開。' },
          { num: '❸', label: '深層限制分析', desc: '剖析成效受限的結構根源（如大國否決權、資金不足、政權專制本質等），提升分析深度。' },
          { num: '❹', label: '結論：總結整體成效', desc: '總括各層面得失，以評估準則重申最終判斷。' }
        ],
        starters: [
          '在［某層面］方面，……雖取得初步／表面成果，惟未能解決根本問題，整體成效［有限／顯著］。',
          '誠然，在成效方面，……例如［具體史例］。然而在限制方面，……',
          '雖然在短期／局部範圍有效，但長遠而言仍未能……故整體成效有限／顯著。'
        ],
        rubric: [
          'A 級（23–25分）：評估準則鮮明、各層面兼顧成效與限制並作深入衡量，史例準確且組織嚴謹。',
          'B–C 級（17–22分）：能論述成效與限制，惟部分段落偏向敘述措施內容，評估略少。',
          'D–E 級（11–16分）：只羅列推行過的政策或會議，欠缺對「成效高低」的實質評估。'
        ],
        pitfalls: [
          '「敘述措施當評估」：花大量篇幅介紹政策內容，卻忘記評核它是否達成目標。',
          '未訂立評估準則（短期／長期、根本／表面、普遍／局部），令評價流於主觀。',
          '題目要求兼顧兩個範疇（如維和＋社文合作）時篇幅嚴重失衡。'
        ]
      },
      '在哪些方面／討論因素': {
        code: 'P2-04',
        noteChapter: '在哪些方面 ／ 正文段落與連接詞 ／ 時間與地域限制',
        guideId: 'guide-2-494',
        stanceBadge: '毋須強制立場或反方（雙重任務題之第二問除外）',
        proportion: '分 3–4 個清晰範疇（或有利 vs 不利／前問 vs 後問）均衡深入闡釋',
        steps: [
          { num: '❶', label: '引言：交代切入方面', desc: '簡潔交代全文將從哪 3–4 個層面或因素展開討論（純「在哪些方面」題毋須強作正反立場）。' },
          { num: '❷', label: '正文各段（每段四要素）', desc: '每段專注一個方面，嚴守筆記四步：「主題句（點明方面）→ 闡釋影響機制 → 具體史例 → 扣題小結」。' },
          { num: '❸', label: '均衡覆蓋時限與分題', desc: '若題目具雙重任務（如「有利與不利因素」或「分析威脅＋討論有否解除」），須兩部分篇幅均衡。' },
          { num: '❹', label: '結論：綜合各項方面', desc: '簡明歸納上述各方面的整體歷史影響。' }
        ],
        starters: [
          '在［政治／經濟／社會／外交］方面，［因素］深刻影響了……',
          '具體而言，［闡釋因果機制］。例如在［年份］，……',
          '由此可見，在［某方面］，［因素］對……發揮了重要作用。'
        ],
        rubric: [
          'A 級（23–25分）：切入層面全面、每段因果闡釋透徹、史例精準貼題，嚴守時間與地域限制。',
          'B–C 級（17–22分）：能列舉多個方面及相關史實，惟解釋深度或段間組織尚可加強。',
          'D–E 級（11–16分）：流於大事記敘事，或誤當「相對重要性」離題引入反方因素。'
        ],
        pitfalls: [
          '誤把「在哪些方面」當成「相對重要性」，離題花篇幅討論題目未問的其他因素作反駁（筆記卷二頭號常犯錯誤！）。',
          '只堆砌史實經過，欠缺「如何影響／促成」的闡釋環節。',
          '遇到雙重任務題時嚴重偏重前半問，草草帶過後半問。'
        ]
      },
      '比較異同': {
        code: 'P2-05',
        noteChapter: '比較 ／ 建立論文框架 ／ 正文段落',
        guideId: 'guide-2-631',
        stanceBadge: '純比較題毋須立場（異同並重）；含「更／較／同意」則須立場',
        proportion: '按共同比較準則同段直接對照甲與乙（相同與相異篇幅相若）',
        steps: [
          { num: '❶', label: '引言：確立共同比較準則', desc: '交代全文將以哪 3–4 個共同準則（背景、目標、手段、成效、影響）對照甲與乙，並表態（如適用）。' },
          { num: '❷', label: '相同之處（同段直接對照）', desc: '每段訂一共同準則，同段並排舉出甲與乙的史例，清楚點明何以相同。' },
          { num: '❸', label: '過渡 ＋ 相異之處（同段直接對照）', desc: '過渡後，以同一結構在共同準則下直接對照甲與乙的根本差異，篇幅與相同之處相若。' },
          { num: '❹', label: '結論：總結核心異同', desc: '概括兩者本質異同（及回應誰較具成效／偉大，如題目要求）。' }
        ],
        starters: [
          '首先，在［共同準則］方面，甲與乙均……。甲於［年份］推行……；同樣地，乙亦於［年份］……',
          '以上是兩者的相同之處，下文分析相異之處。',
          '在［共同準則］方面，甲採取……；相反，乙卻採取……由此可見，兩者在［準則］上截然不同。'
        ],
        rubric: [
          'A 級（23–25分）：共同比較準則清晰、每段同段直接對照、異同兼備且兩方史實均衡深入。',
          'B–C 級（17–22分）：能作一定比較，惟部分段落偏於分述或某一方史實較薄弱。',
          'D–E 級（11–16分）：先寫完甲再寫完乙，全文缺乏共同準則及直接比較。'
        ],
        pitfalls: [
          '「分述兩大塊」：前半篇單寫甲、後半篇單寫乙，沒有同段直接比較。',
          '「比較」題只寫相異之處、漏寫相同之處（或只寫相同漏寫相異）。',
          '對其中一個比較對象明顯欠熟，導致左右史實嚴重失衡。'
        ]
      },
      '轉變與延續': {
        code: 'P2-06',
        noteChapter: '轉變與延續 ／ 時間與地域限制',
        guideId: 'guide-2-570',
        stanceBadge: '須交代變化前後對比 ＋ 延續不變之處',
        proportion: '分層面剖析「轉變（前 vs 後）」＋ 過渡 ＋「延續（維持不變）」並作衡量',
        steps: [
          { num: '❶', label: '引言：回應轉變幅度與層面', desc: '表明立場（如是否經歷「根本蛻變／持續轉變」），並交代將從哪些範疇對比轉變與延續。' },
          { num: '❷', label: '轉變論證（前後對比）', desc: '按層面先述「原本狀況」，再以史實闡釋「新狀況」；遇「持續／日益」須呈現跨年代遞進。' },
          { num: '❸', label: '過渡 ＋ 延續論證', desc: '指出同時段內維持不變的制度、結構或思維，並衡估轉變與延續何者為主軸。' },
          { num: '❹', label: '結論：總結變與不變', desc: '總結該時期「變中有常／常中有變」的歷史格局。' }
        ],
        starters: [
          '首先，在［某層面］方面，［地區］在［時限］間經歷了由……轉變為……的深刻變化。',
          '在呈現顯著轉變的同時，［地區］在［某層面］上仍保留了明顯的延續性。',
          '由此可見，儘管表層制度出現轉變，但核心的……得以延續（／延續只屬表象，實質已發生巨變）。'
        ],
        rubric: [
          'A 級（23–25分）：前後對比鮮明、準確回應「巨變／持續」字眼、兼論轉變與延續並具整體評價。',
          'B–C 級（17–22分）：能交代轉變與部分延續，惟前後起點對照略簡。',
          'D–E 級（11–16分）：只描述後期現況，沒有交代原本面貌以證明「轉變」。'
        ],
        pitfalls: [
          '只寫變化之後的情況，沒有交代變化前的狀態（無法構成「轉變」論證）。',
          '遇到「持續增長／日益自主」題卻只舉單一事件，未展示跨時期遞進趨勢。',
          '忽略延續性面向，令分析流於片面。'
        ]
      },
      '轉捩點': {
        code: 'P2-07',
        noteChapter: '轉捩點 Turning point',
        guideId: 'guide-2-591',
        stanceBadge: '必須確立分水嶺立場 ＋ 嚴守「前 ➔ 點 ➔ 後」三段論',
        proportion: '每段嚴守筆記黃金比例：轉捩點前（20–40%）➔ 轉捩點及之後（30–60%）➔ 對比小結（20%）',
        steps: [
          { num: '❶', label: '引言：確立分水嶺立場', desc: '明確回應指定年份／事件是否在很大程度上扭轉了歷史軌跡，並預告切入層面。' },
          { num: '❷', label: '轉捩點剖析（每段三段論）', desc: '每段必齊備：① 轉捩點前約 15–20 年狀況（20–40%）➔ ② 該轉捩點如何直接引發質變及之後發展（30–60%）➔ ③ 對比小結（20%）。' },
          { num: '❸', label: '延續性 ／ 其他轉捩點駁論', desc: '回應反方（例如前因早已埋伏或另有年份同樣關鍵），反駁為何本轉捩點最具決定性。' },
          { num: '❹', label: '結論：重申轉捩地位', desc: '總結前後根本反差，重申其分水嶺意義。' }
        ],
        starters: [
          '在［某層面］方面，［轉捩點］使……由［前況］根本轉變為［後況］。',
          '在［轉捩點］之前（……年間），……；然而［轉捩點］發生後，……徹底扭轉了原有軌跡。',
          '或有人認為……早於此前已存在延續性（／另一事件更關鍵），然而唯有［轉捩點］才真正引爆全面質變。'
        ],
        rubric: [
          'A 級（23–25分）：每段嚴謹對照轉捩點前後 15–20 年、透徹解釋「如何導致根本轉變」，並設延續性駁論。',
          'B–C 級（17–22分）：有前後對比，惟對轉捩點本身的因果機制或延續性反駁較淺。',
          'D–E 級（11–16分）：只寫轉捩點「之後」的影響，完全漏寫「之前」狀況作比較。'
        ],
        pitfalls: [
          '只寫轉捩點「之後」發生了甚麼，漏寫「之前 15–20 年」作對比（最常見失分點！）。',
          '沒有解釋轉捩點「如何導致」根本性轉變，僅把前後現象並排羅列。',
          '問「多大程度上是分水嶺」時漏寫延續性或反方駁論。'
        ]
      },
      '追溯並解釋': {
        code: 'P2-08',
        noteChapter: '追溯並解釋 Trace and explain',
        guideId: 'guide-2-612',
        stanceBadge: '毋須立場或駁論・核心在「緊接分期 ＋ 追溯 ＋ 解釋」',
        proportion: '劃分 3–4 個緊接時期（覆蓋全時限），每期均衡包含「追溯特徵」＋「解釋成因」',
        steps: [
          { num: '❶', label: '引言：總覽緊接分期', desc: '概括整個時段的演變總趨勢，並清晰列出 3–4 個首尾緊接的分期名稱（奠基期、合作期、交惡期、緩和期）。' },
          { num: '❷', label: '各時段正文（每期三步）', desc: '① 主題句：標明緊接年份及時期特徵 → ② 追溯：簡明史例證明特徵（忌冗長敘事）→ ③ 解釋：深入剖析成因。' },
          { num: '❸', label: '串連階段轉折', desc: '善用過渡句點明由上一階段轉入下一階段的關鍵動力，呈現轉變與延續。' },
          { num: '❹', label: '結論：歸納演變主軸', desc: '總結全時期的階段演變規律與主導因素。' }
        ],
        starters: [
          '首先，［起訖年份］是［對象］的［奠基期／對抗期／緩和期／成熟期］。',
          '在追溯發展方面，期間出現了［具體史例］，呈現……特徵。',
          '該時期之所以出現此特徵／轉折，乃由於……（原因一）；加上……（原因二）。'
        ],
        rubric: [
          'A 級（23–25分）：時段分期合理且無縫覆蓋全時限，每個階段皆能以精準特徵詞「追溯」並深入「解釋」成因。',
          'B–C 級（17–22分）：有分期並能追溯主要史實，惟「解釋成因」部分比重偏輕。',
          'D–E 級（11–16分）：寫成流水帳編年大事記，「只追溯不解釋」。'
        ],
        pitfalls: [
          '「只追溯不解釋」：大篇幅複述歷史事件經過，卻完全欠缺分析為何在該時期出現此特徵或轉變。',
          '分期出現年份空白斷層，未能覆蓋題目整個時限。',
          '沒有為每個分期提煉概括性特徵詞（如合作期、危機期、成熟期）。'
        ]
      },
      '多於／而非': {
        code: 'P2-09',
        noteChapter: '多於 ／ 而非（嚴格區分兩種命題！）',
        guideId: 'guide-2-649',
        stanceBadge: '必須明確立場・嚴格區分「多於（比輕重）」與「而非（驗排他）」',
        proportion: '「多於」：兩面對照並比較比重；「而非」：分別驗證元素 A 與 B 是否並存（有 A 有 B 即不同意）',
        steps: [
          { num: '❶', label: '引言：辨清命題與立場', desc: '「多於」題表態哪面比重較大並訂比較準則；「而非」題緊記同意「A 而非 B」＝有 A 無 B，若「有 A 有 B」必屬不同意！' },
          { num: '❷', label: '「多於」寫法（比比重）', desc: '按層面先述甲面、再述乙面，並當段以「短期／長遠、局部／普遍、小規模／大規模」準則比較比重。' },
          { num: '❸', label: '「而非」寫法（驗排他）', desc: '毋須勉強比較大小；前半段論證元素 A 存在，過渡後以充實史實證明元素 B 同樣存在，直接推翻排他說法。' },
          { num: '❹', label: '結論：完整回應整句命題', desc: '呼應引言立場，確保同時回應命題前後兩項元素。' }
        ],
        starters: [
          '【多於】誠然短期／局部而言帶來［甲］，但長遠／普遍而言卻引致［乙］，故［乙］顯然多於［甲］。',
          '【而非】題目稱「A 而非 B」屬排他命題；然而史實既反映 A 的存在，亦證實 B 同樣顯著，故我不同意此說。'
        ],
        rubric: [
          'A 級（23–25分）：精準辨別「多於」與「而非」的邏輯差異，論證緊扣兩項元素且準則分明。',
          'B–C 級（17–22分）：能兼論兩項元素，惟「多於」比較準則略淺或「而非」立場表述略糊。',
          'D–E 級（11–16分）：混淆「多於」與「而非」，或立場只回應半句命題。'
        ],
        pitfalls: [
          '把「而非」錯當「多於」去作比較，或在「有 A 亦有 B」的情況下錯誤選擇「同意」（筆記特別紅字警告！）。',
          '「多於」題只分述甲與乙，欠缺「短暫／長遠、普遍／局部」的比重比較。',
          '只處理命題前半句而忽略後半句。'
        ]
      },
      '雙主項／雙重任務': {
        code: 'P2-10',
        noteChapter: '雙主項／雙重任務（並列雙項・雙向因果・雙任務串聯）',
        guideId: 'guide-2-710',
        stanceBadge: '必須分別回應甲、乙兩大主項；雙重命題可採「半同意半不同意」',
        proportion: '模式 A 分塊均衡（50%＋50%）或 模式 B 逐段扣連（每段 45% 任務一 ➔ 55% 任務二）',
        steps: [
          { num: '❶', label: '引言：拆解雙主項與立場', desc: '先圈出主項甲與主項乙（或任務一與任務二）；開放題並列概括兩者，評價／串聯題須分別回應兩半句或對第二任務明確表態。' },
          { num: '❷', label: '主項甲／任務一深入論證', desc: '模式 A（並列／雙向因果）：上半部 2 段深入剖析主項甲；模式 B（串聯任務）：每段先以 45% 篇幅分析任務一之該層面史實。' },
          { num: '❸', label: '過渡 ＋ 主項乙／任務二均衡評析', desc: '模式 A：以相若 50% 篇幅剖析主項乙並兼顧互動／限制；模式 B：同段隨即以 55% 篇幅檢驗任務二（如戰後有否解除／是否仍存）並小結。' },
          { num: '❹', label: '結論：綜合雙主項完整收束', desc: '呼應引言並同時總結甲、乙兩大主項（或兩重任務），展現宏觀判斷與嚴謹平衡。' }
        ],
        starters: [
          '本題涵蓋［主項甲］與［主項乙］兩大核心部分；本文同意前半部所述，惟對後半部持保留態度（／本文認為兩者相輔相成，缺一不可）。',
          '在［主項甲］發揮關鍵作用的同時，［主項乙］亦以相若份量推動了［核心議題］的發展。',
          '上述史實印證了［甲］對［乙］的推動；反過來說，［乙］的深化亦進一步反哺了［甲］的升級。',
          '在［某層面］上，［時期一］面臨的主要威脅／特徵為……；然而踏入［時期二］後，此狀況雖因……而紓緩，卻因……未能徹底根除。'
        ],
        rubric: [
          'A 級（23–25分）：甲、乙兩大主項篇幅嚴謹均衡（約 5:5 至 4:6），前後邏輯緊密扣連，立場完整回應全題。',
          'B–C 級（17–22分）：能兼顧兩大主項，惟比重略有傾斜（約 65:35），或前後任務對應略見鬆散。',
          'D–E 級（11–16分）：嚴重偏重單項（8:2）或漏答第二任務／半句命題，評分即遭封頂。'
        ],
        pitfalls: [
          '嚴重偏重單項（80% 寫甲項、僅 20% 帶過乙項）或漏答其中一項，評分即遭封頂於中下級！',
          '類型丙（如 2024 Q4 / 2025 Q4）寫成兩篇互不關聯的短文，上下半篇未能逐層面對應檢驗。',
          '雙重命題只回應其中半句立場（如 2023 Q1 漏論「都市化反哺經濟」）。',
          '錯把並列雙主項（如北約及歐共體）硬寫成「比較誰更重要」而強行貶低其中一方。'
        ]
      }
    }
  };

  function safeEsc(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function getFramework(r) {
    if (!r) return null;
    const dict = r.paper === 1 ? FRAMEWORKS.paper1 : FRAMEWORKS.paper2;
    const key = r.primaryType || (r.types && r.types[0]);
    return dict[key] || Object.values(dict)[0];
  }

  function getExamTiming(r) {
    if (r.paper === 2) return '構思大綱 5 分鐘 ＋ 撰寫 35 分鐘（800–1,000 字）';
    const m = parseInt(String(r.marks), 10) || 4;
    if (m >= 7 || /\(c\)|\(d\)/.test(String(r.q))) return '約 14 分鐘（380–540 字）';
    if (m >= 5) return '約 10–12 分鐘（240–380 字）';
    return '約 5–6 分鐘（130–260 字）';
  }

  // Visual 4-step splitter for single-paragraph Paper 1 short answers
  function splitP1FourSteps(text) {
    const sents = (String(text || '').match(/[^。！？]+[。！？]+/g) || [text]).map(x => x.trim()).filter(Boolean);
    if (sents.length <= 1) return [{ tag: '❶ 論點・線索・解釋', cls: '', text }];
    const out = [];
    const last = sents[sents.length - 1];
    const hasConcl = sents.length >= 3 && /^(?:由此可見|總括|綜上|因此|故此|可見|總結)/.test(last);
    const midEnd = hasConcl ? sents.length - 1 : sents.length;
    out.push({ tag: '❶ 核心論點／直接回答', cls: '', text: sents[0] });
    const clues = [], explains = [];
    for (let i = 1; i < midEnd; i++) {
      const s = sents[i];
      const isExp = /^(?:這(?:反映|顯示|說明|象徵|意味|指出|表明)|上述|漫畫中的.*象徵|印有.*象徵|此舉|換言之|由此|數據反映|顯然)/.test(s);
      if (isExp || (clues.length > 0 && i === midEnd - 1 && !/^(?:根據資料|從資料|資料[A-H]|其次|此外|另一方面)/.test(s))) {
        explains.push(s);
      } else {
        clues.push(s);
      }
    }
    if (clues.length) out.push({ tag: '❷ 引用資料線索', cls: 'ok', text: clues.join('') });
    if (explains.length) out.push({ tag: '❸ 推論解釋（扣緊題旨）', cls: 'warn', text: explains.join('') });
    if (hasConcl) out.push({ tag: '❹ 扣題小結', cls: '', text: last });
    return out;
  }

  // =========================================================================
  // 1) UNIFIED PAST PAPER BANK (7 Topics + Paper-Aware 10/9 Qtypes + Source Type)
  // =========================================================================
  function getUnifiedMatches() {
    if (typeof R === 'undefined' || !Array.isArray(R)) return [];
    const f = typeof filters === 'object' && filters ? filters : {};
    const kw = String(f.search || '').trim().toLowerCase();
    return R.filter(r => {
      if (f.year && String(r.year) !== String(f.year)) return false;
      if (f.paper && String(r.paper) !== String(f.paper)) return false;
      if (f.q && String(r.q || '')[0] !== String(f.q)) return false;
      if (f.topic && !(r.topics || []).includes(f.topic)) return false;
      if (f.type && !(r.types || []).includes(f.type)) return false;
      if (f.source && (r.paper !== 1 || !(r.sourceTypes || []).includes(f.source))) return false;
      if (f.saved && typeof user !== 'undefined' && user && Array.isArray(user.saved) && !user.saved.includes(r.id)) return false;
      if (kw) {
        const hay = [r.title, r.guide, r.subtopic, r.period, r.originalType, r.year, r.q, ...(r.topics || []), ...(r.types || []), ...(r.parts || [])].join(' ').toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }

  function renderUnifiedBank() {
    const f = typeof filters === 'object' && filters ? filters : {};
    const rs = getUnifiedMatches();
    const pages = Math.max(1, Math.ceil(rs.length / 12));
    if (typeof page !== 'undefined') page = Math.min(Math.max(1, page), pages);
    const curPage = typeof page !== 'undefined' ? page : 1;
    const slice = rs.slice((curPage - 1) * 12, curPage * 12);

    const typeOptionsHtml = f.paper === '1'
      ? P1_TYPES.map(t => `<option value="${safeEsc(t)}" ${f.type === t ? 'selected' : ''}>${safeEsc(t)}</option>`).join('')
      : f.paper === '2'
      ? P2_TYPES.map(t => `<option value="${safeEsc(t)}" ${f.type === t ? 'selected' : ''}>${safeEsc(t)}</option>`).join('')
      : `<optgroup label="卷一資料題（10 大標準題型）">${P1_TYPES.map(t => `<option value="${safeEsc(t)}" ${f.type === t ? 'selected' : ''}>[卷一] ${safeEsc(t)}</option>`).join('')}</optgroup>
         <optgroup label="卷二論述題（10 大標準題型）">${P2_TYPES.map(t => `<option value="${safeEsc(t)}" ${f.type === t ? 'selected' : ''}>[卷二] ${safeEsc(t)}</option>`).join('')}</optgroup>`;

    return `
      <section class="bf-banner">
        <div>
          <span class="tag gold">與《命題趨勢與2027》100% 統一分類 · 20 套標準題型框架</span>
          <h1>歷年題庫（2012–2026 官方原卷）</h1>
          <p>統一採用 7 大課程課題及卷一 10 大／卷二 10 大標準題型（含新增「雙主項／雙重任務」專題框架）；同類題型共用一致的拆題評卷藍圖與示範步驟標註，方便跨年對照溫習。</p>
        </div>
        <div class="bf-banner-actions noprint">
          <button type="button" data-nav="trends">📊 查看 15 屆趨勢與 2027 推算 →</button>
          <button type="button" data-guidehome="1">📘 卷一技巧筆記</button>
          <button type="button" data-guidehome="2">✍️ 卷二技巧筆記</button>
        </div>
      </section>

      <div class="filters">
        <div class="searchrow">
          <label class="sr" for="search">搜尋題幹、專題與範文關鍵字</label>
          <input id="search" placeholder="搜尋題幹、細分專題、史實、範文關鍵字…" value="${safeEsc(f.search || '')}">
          <button type="button" data-bf-reset="1">重設篩選</button>
        </div>
        <div class="bf-filtergrid">
          <label>卷別
            <select id="bfPaper">
              <option value="">全部卷別（${(typeof R !== 'undefined' ? R.length : 280)}）</option>
              <option value="1" ${String(f.paper) === '1' ? 'selected' : ''}>卷一 · 資料題（175）</option>
              <option value="2" ${String(f.paper) === '2' ? 'selected' : ''}>卷二 · 論述題（105）</option>
            </select>
          </label>
          <label>課程課題（7 大單元）
            <select data-filter="topic">
              <option value="">全部 7 大課題</option>
              ${CANONICAL_TOPICS.map(t => `<option value="${safeEsc(t.id)}" ${f.topic === t.id ? 'selected' : ''}>${t.part}・${safeEsc(t.id)}</option>`).join('')}
            </select>
          </label>
          <label>標準題型（隨卷切換）
            <select data-filter="type">
              <option value="">全部標準題型</option>
              ${typeOptionsHtml}
            </select>
          </label>
          <label>史料類型（卷一）
            <select id="bfSource">
              <option value="">全部史料類型</option>
              ${SRC_TYPES.map(s => `<option value="${safeEsc(s)}" ${f.source === s ? 'selected' : ''}>${safeEsc(s)}</option>`).join('')}
            </select>
          </label>
          <label>年份
            <select data-filter="year">
              <option value="">全部 15 屆</option>
              ${Array.from({ length: 15 }, (_, i) => 2026 - i).map(y => `<option value="${y}" ${String(f.year) === String(y) ? 'selected' : ''}>${y} 年</option>`).join('')}
            </select>
          </label>
          <label>題號
            <select data-filter="q">
              <option value="">全部題號</option>
              ${['1', '2', '3', '4', '5', '6', '7'].map(q => `<option value="${q}" ${String(f.q) === q ? 'selected' : ''}>第 ${q} 題</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="chips" style="margin-top:6px">
          <button type="button" data-action="savedfilter" class="${f.saved ? 'active' : ''}">★ 只看收藏</button>
          <button type="button" data-bf-random="1">🎲 從目前結果抽一題</button>
        </div>
      </div>

      <div class="resulthead">
        <b>符合條件：${rs.length} 個學習條目</b>
        <small class="muted">第 ${curPage} / ${pages} 頁</small>
      </div>

      <div class="questions">
        ${slice.length ? slice.map(r => {
          const pt = r.primaryTopic || (r.topics && r.topics[0]) || '';
          const pq = r.primaryType || (r.types && r.types[0]) || '';
          const extraTypes = (r.types || []).filter(t => t !== pq);
          const isDone = typeof user !== 'undefined' && user && Array.isArray(user.done) && user.done.includes(r.id);
          const isSaved = typeof user !== 'undefined' && user && Array.isArray(user.saved) && user.saved.includes(r.id);
          return `
            <article class="bf-qcard">
              <div class="bf-qyear">${r.year}<small>卷${r.paper === 1 ? '一 · DBQ' : '二 · 論述'}<br>第 ${safeEsc(r.q)} 題 · ${safeEsc(r.marks)} 分</small></div>
              <div style="min-width:0">
                <div class="bf-tag-row">
                  <span class="bf-pill topic">${safeEsc(pt)}</span>
                  <span class="bf-pill primary">框架：${safeEsc(pq)}</span>
                  ${extraTypes.map(t => `<span class="bf-pill soft">${safeEsc(t)}</span>`).join('')}
                  ${r.paper === 1 && Array.isArray(r.sourceTypes) ? r.sourceTypes.map(s => `<span class="bf-pill gold">${safeEsc(s)}</span>`).join('') : ''}
                  ${r.isCrossTopic ? '<span class="bf-pill red">跨課題</span>' : ''}
                  ${r.paper === 1 && r.usesOwnKnowledge ? '<span class="bf-pill red">個人所知</span>' : ''}
                </div>
                <h3>${safeEsc(r.title)}</h3>
                <div class="bf-qmeta">
                  ${r.subtopic ? `<span>專題：${safeEsc(r.subtopic)}</span>` : ''}
                  ${r.period ? `<span>時限：${safeEsc(r.period)}</span>` : ''}
                  ${isDone ? '<span style="color:#15803d;font-weight:700">✓ 已完成</span>' : ''}
                  ${isSaved ? '<span style="color:#b78126;font-weight:700">★ 已收藏</span>' : ''}
                </div>
              </div>
              <button type="button" class="open primary" data-open="${safeEsc(r.id)}">開始研習 →</button>
            </article>`;
        }).join('') : '<div class="empty">沒有符合條件的試題，請減少篩選條件或按「重設篩選」。</div>'}
      </div>

      <div class="pagination">
        <button type="button" data-page="${curPage - 1}" ${curPage <= 1 ? 'disabled' : ''}>← 上一頁</button>
        <button type="button" data-page="${curPage + 1}" ${curPage >= pages ? 'disabled' : ''}>下一頁 →</button>
      </div>
    `;
  }

  // =========================================================================
  // 2) UNIFIED 4-MODULE STANDARD FRAMEWORK ANALYSIS + SAME-TYPE SWITCHER
  // =========================================================================
  function renderUnifiedAnalysis(r) {
    const fw = getFramework(r);
    if (!fw) return '';
    const pq = r.primaryType || (r.types && r.types[0]) || '';
    const isInstead = r.paper === 2 && pq === '多於／而非' && /而非|而不是/.test(r.title || '') && !/多於|大於/.test(r.title || '');
    const isMoreThan = r.paper === 2 && pq === '多於／而非' && !isInstead;
    const isLangArg = r.paper === 1 && /用語/.test(r.title || '');
    const srcLetters = [...new Set(((r.title || '').match(/資料\s*[A-HＡ-Ｈ](?:\s*[及和、]\s*[A-HＡ-Ｈ])*/g) || []))];
    const origParts = typeof splitParts === 'function' ? splitParts(r) : { a: [], b: [] };
    const hasOrigA = origParts.a && origParts.a.some(p => String(p).replace(/【[^】]*】/g, '').trim().length > 25);

    return `
      <div class="bf-analysis">
        <!-- 模塊一：標準題型框架藍圖 -->
        <section class="bf-mod">
          <div class="bf-mod-head">
            <div>
              <div class="bf-tag-row">
                <span class="bf-pill primary round">模塊一｜${r.paper === 1 ? '卷一' : '卷二'}標準題型框架（${safeEsc(fw.code)}）</span>
                <span class="bf-pill soft round">對齊《答題技巧筆記》：${safeEsc(fw.noteChapter)}</span>
              </div>
              <h3>【${safeEsc(pq)}】${isInstead ? '（本題屬「而非」排他命題）' : isMoreThan ? '（本題屬「多於」比重比較）' : isLangArg ? '（本題明示考「用語及論據」）' : ''}</h3>
            </div>
            ${fw.guideId ? `<button type="button" class="noprint" style="font-size:12.5px;padding:6px 12px" data-guide="${safeEsc(fw.guideId)}">📘 閱讀筆記原章節 →</button>` : ''}
          </div>

          <div class="bf-req-grid">
            <div class="bf-req-box">
              <small>立場／作答要求</small>
              <b>${safeEsc(fw.stanceBadge)}</b>
            </div>
            <div class="bf-req-box">
              <small>${r.paper === 1 ? '證據來源要求' : '篇幅結構比例'}</small>
              <b>${safeEsc(r.paper === 1 ? fw.evidenceBadge : fw.proportion)}</b>
            </div>
            <div class="bf-req-box">
              <small>建議配時與字數</small>
              <b>${safeEsc(getExamTiming(r))}</b>
            </div>
          </div>

          <div class="bf-steps-title">📌 同類題型統一作答步驟（所有「${safeEsc(pq)}」題目共用同一熟悉骨架）：</div>
          <div class="bf-steps-grid ${fw.steps.length >= 5 ? 'cols-5' : ''}">
            ${fw.steps.map(st => `
              <div class="bf-step-card">
                <b>${st.num} ${safeEsc(st.label)}</b>
                <p>${safeEsc(st.desc)}</p>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- 模塊二：本題四維審題拆解與得分要點 -->
        <section class="bf-mod">
          <div class="bf-mod-head" style="margin-bottom:10px">
            <h3 style="margin:0">模塊二｜本題四維審題拆解與得分要點</h3>
          </div>
          <div class="bf-two-col">
            <div class="bf-box">
              <h4>① 本題核心審題與評卷要點</h4>
              <p>${safeEsc(r.guide || '請按上方標準框架，結合題幹時限與指定史實作答。')}</p>
            </div>
            <div class="bf-box">
              <h4>② 時限、課題與史料限定範圍</h4>
              <ul>
                <li><strong>統一課題：</strong>${(r.topics || []).map(safeEsc).join('、')}${r.subtopic ? `（專題：${safeEsc(r.subtopic)}）` : ''}</li>
                <li><strong>限定時限：</strong>${safeEsc(r.period || '按題幹指定年份範圍作答')}（切忌誤引時限以外史實）</li>
                ${r.paper === 1
                  ? `<li><strong>指定資料與史料：</strong>${srcLetters.length ? srcLetters.map(safeEsc).join('、') : '按題幹指定資料'}${Array.isArray(r.sourceTypes) && r.sourceTypes.length ? `（${r.sourceTypes.map(safeEsc).join('、')}）` : ''}｜${r.usesOwnKnowledge ? '<strong style="color:#b91c1c">題幹要求「個人所知」</strong>' : '純據指定資料作答'}</li>`
                  : `<li><strong>卷二屬性：</strong>${r.isCrossTopic ? '跨課題開放／二選一題' : '單一課題核心題'}｜配分 <strong>${safeEsc(r.marks)} 分</strong></li>`
                }
              </ul>
            </div>
          </div>
          <div class="bf-starters">
            <h4>③ 熟悉高分句式模板（摘自《歷史科答題技巧筆記》）</h4>
            <div class="bf-starters-grid">
              ${fw.starters.map(s => `<div class="bf-starter-item">「${safeEsc(s)}」</div>`).join('')}
            </div>
          </div>
        </section>

        <!-- 模塊三：評分層級準則 ＋ 失分紅線 -->
        <div class="bf-two-col">
          <section class="bf-box">
            <h4>模塊三｜評分表現層級準則</h4>
            <ul>${fw.rubric.map(x => `<li>${safeEsc(x)}</li>`).join('')}</ul>
          </section>
          <section class="bf-box danger">
            <h4>⚠️ 本題型常見失分紅線（《答題技巧筆記》警示）</h4>
            <ul>${fw.pitfalls.map(x => `<li>${safeEsc(x)}</li>`).join('')}</ul>
          </section>
        </div>

        <!-- 模塊四：保留原有教材評卷參考（可展開查閱） -->
        ${hasOrigA ? `
          <details class="dbq-original-marking" style="margin:0">
            <summary>模塊四｜展開查閱原有教材評卷參考與補充說明</summary>
            <p class="small muted">以下保留原有教材所載評卷細節供補充查閱；分數分配與格式以該屆官方評卷參考為準。</p>
            <div class="read">${typeof renderPara === 'function' ? renderPara(origParts.a) : origParts.a.map(p => `<p>${safeEsc(p)}</p>`).join('')}</div>
          </details>
        ` : ''}

        <div class="actions noprint" style="justify-content:flex-end;margin:4px 0 0">
          <button type="button" class="primary" data-tab="answer">對照同框架「示範答案」→</button>
        </div>
      </div>
    `;
  }

  function enhanceDetailPage() {
    if (typeof view === 'undefined' || view !== 'detail') return;
    if (typeof R === 'undefined' || !Array.isArray(R) || typeof selected === 'undefined') return;
    const r = R.find(x => x.id === selected);
    if (!r) return;

    // 1) Inject Same-Type Cross-Year Switcher right above the tabs
    const reading = document.querySelector('#app .reading');
    const tabsEl = reading ? reading.querySelector('.tabs') : null;
    if (reading && tabsEl && !reading.querySelector('.bf-peer-bar')) {
      const pq = r.primaryType || (r.types && r.types[0]) || '';
      const peers = R.filter(x => x.paper === r.paper && (x.primaryType || (x.types && x.types[0])) === pq && x.id !== r.id).slice(0, 8);
      if (peers.length) {
        const bar = document.createElement('div');
        bar.className = 'bf-peer-bar noprint';
        bar.innerHTML = `
          <div class="bf-peer-head">🔁 同類題型跨年對照（即點切換，體會所有「${safeEsc(pq)}」共用的熟悉框架）：</div>
          <div class="bf-peer-strip">
            <span class="bf-pill primary">目前：${r.year} Q${safeEsc(r.q)}</span>
            ${peers.map(p => `<button type="button" class="bf-peer-btn" data-open="${safeEsc(p.id)}" title="${safeEsc(p.title)}">${p.year} Q${safeEsc(p.q)}（${safeEsc(p.primaryTopic || (p.topics && p.topics[0]) || '')}）</button>`).join('')}
          </div>`;
        tabsEl.insertAdjacentElement('beforebegin', bar);
      }
    }

    // 2) Replace Analysis tab card content with Unified 4-Module Standard Framework Analysis
    if (typeof detailTab !== 'undefined' && detailTab === 'analysis') {
      const card = reading ? reading.querySelector('section.card') : null;
      if (card) {
        card.innerHTML = renderUnifiedAnalysis(r);
      }
    }
  }

  // Hook into global render()
  if (typeof render === 'function') {
    const prevRender = render;
    render = function () {
      if (typeof view === 'string' && view === 'bank') {
        document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === 'bank'));
        const appEl = document.getElementById('app');
        if (appEl) appEl.innerHTML = renderUnifiedBank();
      } else {
        prevRender();
        if (typeof view === 'string' && view === 'detail') {
          enhanceDetailPage();
        }
      }
    };
  }

  // Capture-phase compatibility mapping for legacy SKILLS card data-type clicks
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || !b.dataset) return;
    const d = b.dataset;

    if (d.type && LEGACY_TYPE_MAP[d.type]) {
      e.stopImmediatePropagation();
      const mapped = LEGACY_TYPE_MAP[d.type];
      if (typeof filters === 'object' && filters) {
        filters.paper = mapped.paper;
        filters.type = mapped.type;
        filters.source = '';
      }
      if (typeof page !== 'undefined') page = 1;
      if (typeof go === 'function') go('bank');
      return;
    }

    if (d.bfReset) {
      if (typeof filters === 'object' && filters) {
        filters = { year: '', paper: '', q: '', type: '', topic: '', source: '', search: '', saved: false };
      }
      if (typeof page !== 'undefined') page = 1;
      if (typeof render === 'function') render();
      return;
    }

    if (d.bfRandom) {
      const hits = getUnifiedMatches();
      if (hits.length && typeof openQ === 'function') {
        openQ(hits[Math.floor(Math.random() * hits.length)].id);
      } else if (typeof toast === 'function') {
        toast('目前篩選下沒有可抽選的題目。');
      }
      return;
    }
  }, true);

  document.addEventListener('change', e => {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'bfPaper' && typeof filters === 'object' && filters) {
      filters.paper = t.value;
      filters.type = '';
      if (filters.paper === '2') filters.source = '';
      if (typeof page !== 'undefined') page = 1;
      if (typeof render === 'function') render();
      return;
    }
    if (t.id === 'bfSource' && typeof filters === 'object' && filters) {
      filters.source = t.value;
      if (filters.source) filters.paper = '1';
      if (typeof page !== 'undefined') page = 1;
      if (typeof render === 'function') render();
      return;
    }
  });

  window.HLBankFrameworks = {
    CANONICAL_TOPICS,
    P1_TYPES,
    P2_TYPES,
    SRC_TYPES,
    FRAMEWORKS,
    getFramework,
    splitP1FourSteps
  };
})();
