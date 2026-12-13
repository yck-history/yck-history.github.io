/* 歷史研習室 — 全自動即時計分特訓（史實快閃 / 敘事→解釋辨析 / 選材對題 / 年代排序）+ 雲端作答紀錄 + 作文自動結構體檢 */
(function () {
  'use strict';

  const LOCAL_REC_KEY = 'hl-auto-records-v1';
  const WRONG_BANK_PREFIX = 'hl-wrong-bank-v1:';

  const TOPIC_NAMES = {
    all: '全部課題（綜合）',
    hk: '香港',
    china: '中國現代化',
    japan: '日本現代化',
    wars: '兩次世界大戰',
    peace: '戰後衝突與和平',
    europe: '歐洲經濟統合',
    cooperation: '社會及文化國際協作'
  };

  const MODE_NAMES = {
    facts: '史實快閃配對',
    explain: '敘事→解釋辨析',
    evidence: '選材對題判別',
    dbq_trap: 'DBQ 推論陷阱快測',
    sort: '年代先後排序',
    cartoon: '政治漫畫指圖特訓',
    wrong_retry: '個人錯題清零重測'
  };

  // =========================================================================
  // 精編題庫 1：「敘事 → 解釋」升級辨析（涵蓋全 7 大課題，100% 符合校本中性教科書語氣）
  // =========================================================================
  const EXPLAIN_BANK = [
    {
      id: 'ex-hk-1', topic: 'hk',
      context: '題旨：解釋「六七暴動」如何促使 1970 年代香港管治出現轉變。',
      stem: '以下哪一句最能展示「史實 → 因果機制 → 扣題」的高分歷史解釋？',
      choices: [
        '1967年香港發生六七暴動，其後港督戴麟趾於1968年成立民政署，麥理浩於1974年成立廉政公署。',
        '六七暴動暴露了港英政府與華人基層嚴重脫節，為重建管治認受性及緩和社會矛盾，港府遂設立民政署加強官民溝通，並推行十年建屋與反貪改革，推動管治由封閉轉向回應民生。',
        '六七暴動是一場影響深遠的歷史事件，因此令1970年代香港的政治與社會出現了翻天覆地的巨大變化。',
        '六七暴動促使港英政府於1970年代立即引入立法局地區直接選舉，令香港迅速達致全面民主化。'
      ],
      ans: 1,
      why: '選項 B 清楚點出「暴動暴露脫節（因）→ 重建認受性（動機機制）→ 推行民政署與民生改革（果）」並扣回「管治轉變」。A 屬純敘事羅列；C 屬空泛套話；D 史實錯誤（立法局地區直選始於 1991 年）。'
    },
    {
      id: 'ex-hk-2', topic: 'hk',
      context: '題旨：評估 1950 年代初韓戰禁運對香港經濟轉型的影響。',
      stem: '哪一句最能有效解釋「禁運」與「工業化」之間的因果關係？',
      choices: [
        '1950年韓戰爆發，聯合國實施貿易禁運，1953年香港發生石硤尾大火，工廠數目亦不斷增加。',
        '韓戰禁運令香港原賴以維生的對華轉口貿易急劇萎縮，倒逼本地商界善用南來資金技術與充裕勞動力，轉向紡織、塑膠等輕工業出口，促成香港由轉口港轉型為工業城市。',
        '韓戰禁運令香港經濟大受打擊，所以香港經濟在1950年代陷入嚴重衰退並長期停滯不前。',
        '由於韓戰禁運，香港政府取消了積極不干預政策，直接由政府開設大量國營重工業工廠。'
      ],
      ans: 1,
      why: '選項 B 準確說明「轉口萎縮（壓力）＋南來資金勞動力（條件）→ 轉向輕工業出口（結果）」。A 只堆砌年份無因果；C 忽略香港成功轉型史實；D 違背史實（港府並無開設國營重工業）。'
    },
    {
      id: 'ex-hk-3', topic: 'hk',
      context: '題旨：解釋 1978 年中國改革開放如何推動香港經濟結構轉型。',
      stem: '哪一句屬於具備清晰機制的 Level 5 解釋？',
      choices: [
        '1978年中國實行改革開放，1980年設立深圳經濟特區，同時香港在1980年代成為國際金融中心。',
        '改革開放後內地提供廉價土地與勞工，吸引面對成本上升的香港廠商將生產工序北移珠三角，形成「前店後廠」模式，讓香港騰出資源專注金融、貿易與航運等高增值服務業。',
        '中國改革開放對香港十分有利，令香港經濟變得愈來愈多元化，成為亞洲四小龍之一。',
        '改革開放令香港徹底放棄轉口貿易，並於1980年代轉型為以農業及重工業為主導的經濟體。'
      ],
      ans: 1,
      why: '選項 B 運用「成本上升 → 工序北移（前店後廠）→ 專注高增值服務業」的經濟機制精準扣題。A 屬並列敘事；C 缺乏具體機制；D 史實錯誤（香港轉口貿易實際因內地開放而重振）。'
    },
    {
      id: 'ex-hk-4', topic: 'hk',
      context: '題旨：比較 1970 年代與 1980 年代香港華人政治參與的轉變。',
      stem: '哪一句最能展示「同一準則對照＋衡量程度」的高分比較技巧？',
      choices: [
        '1970年代香港有民政署及市政局選舉，而1980年代則有區議會選舉及《中英聯合聲明》。',
        '在參與途徑上，1970年代華人主要透過委任及體制外壓力團體反映民意，決策權有限；1980年代則引入區議會普選、立法局間選及《基本法》諮詢，參與由被動諮詢邁向制度化參政。',
        '1980年代香港華人的政治參與比1970年代高得多，可見香港政治發展十分迅速。',
        '1970年代香港完全沒有任何華人議員，直至1985年才有首位華人進入立法局。'
      ],
      ans: 1,
      why: '選項 B 以「參與途徑」為共同準則，同段直接對照兩個年代並歸納出「被動諮詢 → 制度化參政」的質變。A 缺乏比較詞與歸納；C 缺證據；D 史實錯誤（1880年伍廷芳已入立法局）。'
    },
    {
      id: 'ex-cn-1', topic: 'china',
      context: '題旨：評估清末新政（1901–1911）對辛亥革命爆發的作用。',
      stem: '哪一句最能解釋清末新政如何「適得其反」加速清朝滅亡？',
      choices: [
        '清廷於1905年廢除科舉、1908年頒布《欽定憲法大綱》及編練新軍，1911年武昌起義爆發。',
        '新政雖旨在挽救統治，但廢科舉與興學留學培育出接受共和思潮的知識分子，編練新軍反為革命黨提供武裝滲透基礎，加上皇族內閣令立憲派絕望轉向革命，間接催生辛亥革命。',
        '清末新政是一場徹底失敗的改革，令全國人民對清政府非常憤怒，所以推翻了清朝。',
        '清末新政因為完全沒有任何政治或教育措施，所以無法阻止孫中山發動武昌起義。'
      ],
      ans: 1,
      why: '選項 B 逐層解釋「廢科舉／留學（思想）」「新軍（武力）」「皇族內閣（立憲派轉向）」三條因果鏈，展現高階推論。A 純列事件；C 過於籠統；D 史實錯誤（新政包含大量教育與預備立憲措施）。'
    },
    {
      id: 'ex-cn-2', topic: 'china',
      context: '題旨：比較辛亥革命與五四運動對中國現代化的意義。',
      stem: '哪一句最能清晰界定兩者在「現代化層次」上的異同？',
      choices: [
        '辛亥革命發生於1911年推翻了滿清，五四運動發生於1919年反對《凡爾賽條約》，兩者都很重要。',
        '辛亥革命著重體制破局，推翻兩千多年帝制並建立共和架構，惟未能根除傳統觀念；五四運動則深入思想文化層面，藉「民主與科學」與白話文批判封建禮教，深化國民現代意識。',
        '五四運動比辛亥革命偉大，因為五四運動直接推翻了北洋軍閥政府並統一全國。',
        '辛亥革命只影響政治，而五四運動只影響文學，兩者之間毫無歷史承傳關係。'
      ],
      ans: 1,
      why: '選項 B 以「改革層次（制度表層 vs 思想深層）」作直接對比，精準展現兩者的互補意義。A 純敘事無比較；C 史實錯誤（推翻北洋軍閥的是北伐）；D 過度絕對化。'
    },
    {
      id: 'ex-cn-3', topic: 'china',
      context: '題旨：探討 1946–1949 年國共內戰中共勝出的關鍵原因。',
      stem: '哪一句最有效把「土地改革」連結至「內戰勝負」？',
      choices: [
        '1947年中共頒布《中國土地法大綱》推行耕者有其田，而國民黨則在城市發行金圓券。',
        '中共在解放區落實「耕者有其田」土改，令廣大貧苦農民切身受惠，為保衛既得土地而踴躍參軍及支援前線糧運，為解放軍提供源源不絕的人力物力，扭轉國共實力對比。',
        '中共推行土地改革獲得農民支持，因此中共在1949年成功建立中華人民共和國。',
        '中共因為在1946年獲得美國全力軍事援助，所以迅速擊敗裝備落後的國民黨軍隊。'
      ],
      ans: 1,
      why: '選項 B 寫出「分得土地 → 利益綁定 → 踴躍參軍與後勤支援 → 扭轉戰力」的完整因果鏈。A 只並列雙方措施；C 跳過中間機制；D 史實相反（美援當時主要給國民黨）。'
    },
    {
      id: 'ex-cn-4', topic: 'china',
      context: '題旨：分析 1978 年改革開放成為中國經濟轉捩點的原因。',
      stem: '哪一句最能扣緊「轉捩點（前後對比＋機制）」作答？',
      choices: [
        '1978年中共十一屆三中全會召開，之後於1980年設立深圳等四個經濟特區，1992年鄧小平南方談話。',
        '1978年前中國長期奉行單一計劃經濟與閉關方針，生產力受抑；十一屆三中全會後推行家庭聯產承包責任制與設立經濟特區，引入市場誘因與外資技術，根本扭轉中國經濟停滯局面。',
        '1978年改革開放非常重要，因為它令中國經濟快速起飛並成為世界強國。',
        '1978年改革開放徹底廢除了國有企業及五年計劃，令中國變成完全自由放任的資本主義經濟。'
      ],
      ans: 1,
      why: '選項 B 具備轉捩點題必備的「1978 年前原況 vs 1978 年後新制」對照及「市場誘因＋外資技術」機制。A 只列事件；C 缺具體分析；D 史實錯誤（中國仍保留國企與宏觀五年規劃）。'
    },
    {
      id: 'ex-jp-1', topic: 'japan',
      context: '題旨：解釋 1929 年經濟大衰退如何推動日本軍國主義崛起。',
      stem: '哪一句最能展現由「經濟危機」轉化為「政治激進化」的因果推論？',
      choices: [
        '1929年美國華爾街股災，日本生絲出口大跌，1931年發生九一八事變，1932年發生五一五事件。',
        '經濟大衰退令日本出口銳減與農村破產，政黨政府既無力紓困又被指勾結財閥，促使失業民眾與少壯軍官對議會民主幻滅，轉而支持軍部以對外擴張掠奪東北資源來化解危機。',
        '經濟大衰退對日本影響非常嚴重，所以日本軍人便乘機發動政變奪取政權。',
        '由於經濟大衰退，日本於1929年立即廢除《明治憲法》並解散國會實行軍事獨裁。'
      ],
      ans: 1,
      why: '選項 B 精準串連「出口農村崩潰 → 政黨失信 → 民眾支持擴張掠奪資源」的心理與政治機制。A 純列事件；C 缺乏中間邏輯；D 史實錯誤（日本戰前未廢明治憲法）。'
    },
    {
      id: 'ex-jp-2', topic: 'japan',
      context: '題旨：評估美國因素在 1945–1973 年日本戰後經濟復甦中的作用。',
      stem: '哪一句最能精準闡釋「美國冷戰轉向」如何助力日本經濟奇蹟？',
      choices: [
        '1945至1952年美國佔領日本，1950年韓戰爆發，日本經濟在1950至1960年代迅速增長。',
        '隨冷戰加劇，美國由削弱日本轉為扶植其作反共堡壘，既停止拆遷工廠、透過韓戰「特需」訂單注入巨額外匯，又以《美日安保條約》分擔防務，讓日本得以維持低軍費並全力投資民用工業。',
        '美國在戰後給予日本大量幫助，是日本成為世界第二大經濟體的唯一原因。',
        '美國於1947年對日本實施馬歇爾計劃，直接把日本納入歐洲經濟共同體市場。'
      ],
      ans: 1,
      why: '選項 B 具體指出「政策轉向（因）→ 韓戰特需外匯＋安保減輕軍費（機制）→ 集中資本發展民用工業（果）」。A 純敘事；C「唯一原因」過度絕對；D 史實混淆（馬歇爾計劃針對西歐）。'
    },
    {
      id: 'ex-jp-3', topic: 'japan',
      context: '題旨：分析 1990 年代日本經濟陷入長期困難的成因。',
      stem: '哪一句最能說明《廣場協議》與泡沫經濟爆破之間的因果關聯？',
      choices: [
        '1985年簽署《廣場協議》，1991年日本泡沫經濟爆破，之後出現「失落的十年」。',
        '1985年《廣場協議》令日圓急升削弱出口，日本央行遂長期維持超低息以刺激內需，反導致過剩資金湧入股市與地產形成巨額泡沫，一旦1990年代初收緊銀根便引發資產崩盤與銀行壞帳危機。',
        '1990年代日本經濟困難主要是因為第一次石油危機在1991年突然爆發所致。',
        '日本泡沫經濟爆破是因為自民黨在1955年成立後從未推行任何經濟政策。'
      ],
      ans: 1,
      why: '選項 B 完整解釋「日圓升值 → 央行低息寬鬆 → 資產泡沫 → 緊縮刺破與銀行壞帳」經濟鏈條。A 無機制；C 年代錯誤（第一次石油危機在 1973 年）；D 史實錯誤。'
    },
    {
      id: 'ex-jp-4', topic: 'japan',
      context: '題旨：評估 1945–2000 年間日本與亞洲鄰國關係改善的障礙。',
      stem: '哪一句最能客觀扣題說明歷史問題如何妨礙雙邊政治互信？',
      choices: [
        '日本在1972年與中國建交，並向東南亞國家提供大量政府開發援助（ODA）。',
        '雖然日本憑龐大經援與投資促進了與亞洲的經貿聯繫，惟日本部分政界人士參拜靖國神社及修改歷史教科書淡化侵略責任，屢次刺痛受害國民族感情，令政治互信遠落後於經貿合作。',
        '日本與亞洲國家在戰後一直完全沒有外交及貿易來往，關係處於全面敵對狀態。',
        '日本與亞洲國家關係不佳完全是因為日本在1964年舉辦了東京奧運會。'
      ],
      ans: 1,
      why: '選項 B 兼顧「經貿改善」與「歷史爭議阻礙政治互信」的平衡衡量，呈現高階 DSE 論證質素。A 偏離「障礙」題旨；C、D 違背史實。'
    },
    {
      id: 'ex-wr-1', topic: 'wars',
      context: '題旨：衡量「同盟體系」在引發 1914 年第一次世界大戰中的作用。',
      stem: '哪一句最能解釋同盟體系如何把「地區事件」升級為「全面大戰」？',
      choices: [
        '1882年有三國同盟，1907年有三國協約，1914年6月奧匈皇儲在塞拉耶佛遇刺。',
        '兩大敵對陣營的軍事互助承諾使列強互相牽制與猜忌，當奧匈向塞爾維亞宣戰時，俄、德、法、英因條約義務與戰略安全產生連鎖動員反應，將巴爾幹地區危機迅速擴大為全歐大戰。',
        '同盟體系是引發第一次世界大戰最重要的因素，因為每個國家都簽署了條約。',
        '同盟體系在1914年前完全維持了歐洲和平，與塞拉耶佛事件後的局勢惡化毫無關聯。'
      ],
      ans: 1,
      why: '選項 B 準確說明「軍事互助承諾 → 連鎖動員骨牌效應 → 地區危機升級為全面大戰」。A 純敘事；C 循環論證；D 違背史實。'
    },
    {
      id: 'ex-wr-2', topic: 'wars',
      context: '題旨：評估《凡爾賽條約》對 1939 年第二次世界大戰爆發的長遠影響。',
      stem: '哪一句最能建立《凡爾賽條約》與納粹擴張之間的因果橋樑？',
      choices: [
        '《凡爾賽條約》規定德國須割地、裁軍至十萬人、承認戰爭罪責並賠償1320億金馬克。',
        '條約強加於德國的「戰爭罪責」與巨額賠款激起強烈民族屈辱與復仇情緒，既削弱威瑪共和國威信，亦為希特拉提供動員群眾推翻凡爾賽秩序與重整軍備的政治籌碼，埋下二戰遠因。',
        '《凡爾賽條約》一簽署便立即在1920年引爆了第二次世界大戰。',
        '《凡爾賽條約》對德國過於寬大，所以德國很快便稱霸歐洲。'
      ],
      ans: 1,
      why: '選項 B 把「條約條款（因）」連結到「民族復仇心理＋削弱威瑪＋希特拉動員籌碼（機制）」再扣回「二戰遠因」。A 只背條款；C、D 史實錯誤。'
    },
    {
      id: 'ex-wr-3', topic: 'wars',
      context: '題旨：分析 1930 年代英法「綏靖政策」為何未能維持和平反而助長侵略。',
      stem: '哪一句最能解釋綏靖政策如何產生反效果？',
      choices: [
        '1936年德國重佔萊茵區，1938年德奧合併，同年9月英法德意簽署《慕尼黑協定》。',
        '英法在萊茵區與《慕尼黑協定》中一再退讓，使希特拉確信西方軟弱無意開戰，助長其得寸進尺吞併捷克與進攻波蘭的野心，同時令蘇聯對英法失去信任而轉簽《德蘇互不侵犯條約》。',
        '綏靖政策是不道德的政策，所以英法應該在1938年立刻與納粹德國全面開戰。',
        '英法推行綏靖政策是因為英國當時已經與蘇聯結成緊密的軍事同盟。'
      ],
      ans: 1,
      why: '選項 B 提出雙重因果機制：① 令希特拉誤判西方決心助長野心；② 令蘇聯對西方幻滅轉簽德蘇條約。A 純敘事；C 偏主觀道德評論缺史實機制；D 史實錯誤。'
    },
    {
      id: 'ex-wr-4', topic: 'wars',
      context: '題旨：解釋國際聯盟在 1930 年代集體安全失敗的制度根源。',
      stem: '哪一句最能緊扣「體制弱點」作出深入分析？',
      choices: [
        '國際聯盟成立於1920年，總部設在瑞士日內瓦，1931年發生九一八事變，1935年發生阿比西尼亞危機。',
        '國聯既缺乏美國參與而大減威懾力，又沒有常備維和軍隊且決議須全體一致通過，導致面對九一八事變與阿比西尼亞危機時無法迅速實施具約束力的軍事或石油制裁，集體安全形同虛設。',
        '國際聯盟在1920年代與1930年代從未取得過任何外交或人道成就，因此注定失敗。',
        '國際聯盟失敗是因為總部設於紐約，受美國國會直接控制。'
      ],
      ans: 1,
      why: '選項 B 把「缺美國、無常備軍、一致決」三項制度缺陷直接扣連到「兩大危機無法有效制裁」的結果。A 純列事件；C 忽略 1920s 局部成就（如奧蘭群島、人道工作）；D 史實錯誤。'
    },
    {
      id: 'ex-pc-1', topic: 'peace',
      context: '題旨：衡量「意識形態分歧」與「國家利益」在冷戰發展中的相對重要性。',
      stem: '哪一句最能展示 Level 5「比較駁論」思維（證明國家利益往往高於意識形態）？',
      choices: [
        '美國信奉資本主義與民主，蘇聯信奉共產主義與計劃經濟，雙方在冷戰期間長期敵對。',
        '雖然意識形態對立加深了美蘇互疑，但當兩者衝突時大國仍以現實利益為先：例如中蘇同屬共產國家卻在1960年代因主權與邊界交惡，而反共的尼克遜亦於1972年訪華推行「聯華制蘇」。',
        '國家利益比意識形態重要得多，因為所有歷史上的戰爭都是為了國家利益。',
        '冷戰期間美國從未與任何共產主義國家有過外交接觸，可見意識形態決定一切。'
      ],
      ans: 1,
      why: '選項 B 先讓步承認意識形態作用，再以「中蘇交惡（同意識形態卻敵對）」與「尼克遜訪華（異意識形態卻合作）」兩個鐵證進行高階駁論！A 只重申背景；C 空泛絕對；D 違背史實。'
    },
    {
      id: 'ex-pc-2', topic: 'peace',
      context: '題旨：分析 1962 年古巴導彈危機對冷戰走勢的轉捩意義。',
      stem: '哪一句最能解釋危機如何由「核戰邊緣」轉向「冷戰緩和」？',
      choices: [
        '1962年10月美國發現蘇聯在古巴部署導彈，甘迺迪實施海上封鎖，十三天後赫魯曉夫撤走導彈。',
        '危機令美蘇雙方切身體會核戰「互相確保毀滅」的災難風險，促使兩國事後設立華盛頓—莫斯科熱線並簽署1963年《局部禁核試條約》，由高危對撞轉向建立危機管控與緩和對話。',
        '古巴導彈危機直接導致蘇聯解體，令冷戰在1963年正式結束。',
        '古巴導彈危機證明聯合國安理會成功派兵解除了古巴的所有核導彈。'
      ],
      ans: 1,
      why: '選項 B 清楚交代「核毀滅恐懼（因）→ 設熱線與簽禁核試條約（行動）→ 轉向管控與緩和（轉折）」。A 停留在事件經過；C、D 史實錯誤。'
    },
    {
      id: 'ex-pc-3', topic: 'peace',
      context: '題旨：評估戈爾巴喬夫的改革在導致冷戰結束中的角色。',
      stem: '哪一句最能說明其內外政策如何直接觸發冷戰終結？',
      choices: [
        '戈爾巴喬夫於1985年出任蘇共總書記，推行「重建」與「開放」政策，並於1991年辭職。',
        '戈爾巴喬夫在外交上推行「新思維」、簽署《中程導彈條約》並放棄「勃列日涅夫主義」不再武力干預東歐，直接令1989年東歐劇變與柏林圍牆和平倒下，從根本上瓦解冷戰軍事對峙。',
        '戈爾巴喬夫一心打算解體蘇聯以討好美國，所以主動解散華沙條約組織。',
        '戈爾巴喬夫的政策與冷戰結束毫無關係，冷戰完全是因為1979年蘇聯入侵阿富汗而結束。'
      ],
      ans: 1,
      why: '選項 B 具體扣連「外交新思維＋放棄干預東歐 → 東歐劇變與圍牆倒下 → 瓦解兩極對峙」。A 純敘事；C 誤判其原意（他原意是挽救而非解體蘇聯）；D 邏輯錯誤。'
    },
    {
      id: 'ex-pc-4', topic: 'peace',
      context: '題旨：探討曼德拉在結束南非種族隔離政策中的相對重要性。',
      stem: '哪一句最能兼顧「個人領導」與「結構性壓力」的平衡比較？',
      choices: [
        '曼德拉於1964年被判終身監禁，1990年獲釋，1994年當選南非首位黑人總統。',
        '雖然國際經濟制裁與國內抗爭迫使白人政府讓步，惟曼德拉在獄中堅持對話並在1990年獲釋後以寬恕和解化解白人恐懼與族群仇恨，才確保南非於1994年和平過渡而非陷入全面種族內戰。',
        '曼德拉憑一己之力推翻了種族隔離制度，國際制裁與戴克拉克改革毫無作用。',
        '曼德拉主要靠聯合國派軍進攻南非才於1994年取得政權。'
      ],
      ans: 1,
      why: '選項 B 以「壓力迫使讓步（外因／結構）」對照「寬恕和解確保和平過渡（曼德拉不可替代之貢獻）」，正是 DSE 相對重要性題的典範寫法。A 純敘事；C 過度絕對；D 史實錯誤。'
    },
    {
      id: 'ex-pc-5', topic: 'peace',
      context: '題旨：分析 1990 年代國際介入處理巴爾幹半島衝突的成效與局限。',
      stem: '哪一句最能展現正反衡量的客觀論證？',
      choices: [
        '1991年南斯拉夫解體，1995年簽署《代頓和平協議》，1999年北約空襲科索沃。',
        '國際介入在後期藉北約空襲與美國斡旋促成1995年《代頓和平協議》成功止戰；惟初期歐盟內部分歧及聯合國維和部隊授權不足，未能阻止斯雷布雷尼察慘劇，反映介入反應滯後且偏重軍事施壓。',
        '聯合國與北約在1990年代徹底根除了巴爾幹半島所有民族仇恨，成效完美無瑕。',
        '國際社會在1990年代完全沒有介入過波斯尼亞或科索沃危機。'
      ],
      ans: 1,
      why: '選項 B 同時衡量「後期止戰成效（代頓協議）」與「初期遲緩及維和局限（斯雷布雷尼察）」，展現高分辯證。A 純列事件；C、D 偏頗失實。'
    },
    {
      id: 'ex-eu-1', topic: 'europe',
      context: '題旨：解釋 1950 年《舒曼計劃》為何成為歐洲統合的關鍵起點。',
      stem: '哪一句最能點出其「以經濟消弭戰爭」的深層邏輯？',
      choices: [
        '1950年法國外長舒曼提出計劃，1952年法、西德、意、比、荷、盧成立歐洲煤鋼共同體。',
        '舒曼提議將法德核心戰爭資源「煤與鋼」交由超國家機構共同管理，既消除兩國秘密重整軍備互疑、從物質上令法德開戰成為不可能，亦以互惠經濟合作建立日後歐共體的制度藍本。',
        '舒曼計劃旨在把蘇聯與東歐國家即時納入西歐自由市場以結束冷戰。',
        '舒曼計劃要求西歐六國於1952年即時廢除各國政府並統一採用歐元。'
      ],
      ans: 1,
      why: '選項 B 揭示「共管煤鋼（戰爭資源）→ 消除法德重整軍備威脅＋建立超國家運作先例」的政治經濟雙重機制。A 純敘事；C、D 史實錯誤。'
    },
    {
      id: 'ex-eu-2', topic: 'europe',
      context: '題旨：分析 1945–2000 年間妨礙歐洲經濟統合深化的主要因素。',
      stem: '哪一句最能以具體史實說明「國家主權考量」對統合的阻力？',
      choices: [
        '1960年英國成立歐洲自由貿易聯盟，1963年及1967年戴高樂兩度否決英國加入歐共市。',
        '成員國不願全面讓渡主權與國家利益，例如英國早期抗拒超國家架構另組 EFTA，法國總統戴高樂兩度否決英國入歐以保法國主導地位，而英國、丹麥等亦拒用歐元，反映主權意識一直制約統合深度。',
        '歐洲統合在1950至2000年間一帆風順，從未遇過任何成員國反對或分歧。',
        '歐洲統合受阻主要是因為美國反對馬歇爾計劃與西歐合作。'
      ],
      ans: 1,
      why: '選項 B 以「主權與國家利益」作統攝概念，精準串連英國組 EFTA、戴高樂否決及拒用歐元三項史實並歸納對統合深度的制約。A 缺概念與推論；C、D 違背史實。'
    },
    {
      id: 'ex-eu-3', topic: 'europe',
      context: '題旨：比較戰後西歐（歐共體）與東歐（經互會）經濟合作模式的異同。',
      stem: '哪一句最能展現「共同準則直接對照」的比較技巧？',
      choices: [
        '西歐有馬歇爾計劃和歐洲共同體，東歐有莫洛托夫計劃和經濟互助委員會。',
        '在決策自主性上，西歐歐共體由成員國自願平等加入並透過協商讓渡部分主權；相反東歐經互會由蘇聯主導並服務其計劃經濟分工，成員國缺乏自主選擇權，故1991年隨蘇聯衰落即告解體。',
        '西歐合作比東歐合作更早開始，因為歐共體在1945年已經成立。',
        '西歐與東歐的經濟合作完全相同，兩者都採用自由市場與單一貨幣。'
      ],
      ans: 1,
      why: '選項 B 以「決策自主性」為準則，同段直接對照兩者本質差異並解釋為何經互會於 1991 年瓦解。A 未比較；C、D 史實錯誤。'
    },
    {
      id: 'ex-co-1', topic: 'cooperation',
      context: '題旨：評估聯合國在 20 世紀下半葉應對全球醫療衞生問題的成效。',
      stem: '哪一句最能兼顧「實質成效」與「客觀局限」？',
      choices: [
        '世界衞生組織於1948年成立，無國界醫生於1971年成立，人類基因組計劃於1990年啟動。',
        '世衞藉跨國疫苗協作於1979年成功全球根除天花，展現顯著公共衞生成效；惟面對愛滋病蔓延及發展中國家醫療基建貧乏，受限於經費不足與專利藥費高昂，全球醫療鴻溝仍未徹底解決。',
        '世界衞生組織在20世紀已徹底消滅了全球所有傳染病與貧窮問題。',
        '世界衞生組織因受冷戰影響，在1948至1991年間從未開展過任何全球防疫計劃。'
      ],
      ans: 1,
      why: '選項 B 以「根除天花（成功證據）」對照「愛滋病／經費與醫療鴻溝（局限）」，完整呈現成效題所需的高分衡量。A 純列組織；C、D 過度絕對。'
    },
    {
      id: 'ex-co-2', topic: 'cooperation',
      context: '題旨：探討 20 世紀下半葉國際環境保育協作面對的障礙。',
      stem: '哪一句最能點出「發達國與發展中國家利益衝突」的核心障礙？',
      choices: [
        '1972年召開斯德哥爾摩會議，1992年召開里約地球高峰會，1997年簽署《京都議定書》。',
        '各國因發展階段不同而產生嚴重經濟利益分歧：發達國憂慮強制減排削弱工業競爭力（如美國拒批《京都議定書》），發展中國家則擔憂環保限制拖慢脫貧與工業化，令國際環保公約難以全面落實。',
        '所有國家在1987年《蒙特利爾議定書》後便已完全停止排放溫室氣體。',
        '國際環保合作受阻是因為聯合國從未成立任何專門環境機構。'
      ],
      ans: 1,
      why: '選項 B 深入剖析發達國與發展中國家各自的經濟考量，並以美國拒批《京都議定書》佐證，解釋力極強。A 純列會議；C、D 違背史實。'
    },
    {
      id: 'ex-co-3', topic: 'cooperation',
      context: '題旨：比較 1987 年《蒙特利爾議定書》與 1997 年《京都議定書》在國際協作上的成效差異。',
      stem: '哪一句最能解釋兩者成效懸殊的關鍵原因？',
      choices: [
        '《蒙特利爾議定書》處理臭氧層問題，而《京都議定書》處理全球暖化問題。',
        '《蒙特利爾議定書》因氟氯碳化物已有可行替代品且設多邊基金資助發展中國家轉型，故成功淘汰相關物質；反觀《京都議定書》觸及各國化石能源命脈且缺乏強制懲罰，遭主要排放國抗拒而成效有限。',
        '《京都議定書》比《蒙特利爾議定書》成功得多，因為所有大國都立即批准並超額減排。',
        '兩份條約都因為完全沒有任何國家簽署而在一年內宣告作廢。'
      ],
      ans: 1,
      why: '選項 B 以「替代技術成本＋援助機制 vs 能源命脈利益衝突」作同段對比，直擊 DSE 國際協作比較題得分核心。A 只寫主題未解釋成效差異；C、D 違背史實。'
    },
    {
      id: 'ex-co-4', topic: 'cooperation',
      context: '題旨：評估 20 世紀下半葉國際組織在解決人口與資源問題上的貢獻。',
      stem: '哪一句最能把「具體措施」轉化為「長遠成效與限制」的論證？',
      choices: [
        '1945年聯合國糧農組織成立，1960年代推行綠色革命，1994年召開開羅人口會議。',
        '糧農組織與「綠色革命」推廣高產農作物令亞洲與拉美糧產大增，成功紓緩大規模饑荒；惟化肥灌溉成本高昂並引致環境損耗，加上戰亂與分配不均，撒哈拉以南非洲的糧食危機仍持續存在。',
        '綠色革命令全球所有農民都致富，徹底消滅了世界饑餓問題。',
        '聯合國在20世紀下半葉只關心歐洲人口老化，從未關注發展中國家糧食問題。'
      ],
      ans: 1,
      why: '選項 B 先肯定「綠色革命增產紓緩饑荒」，再指出「成本、環境與非洲分配不均」限制，論證嚴謹立體。A 純敘事；C、D 失實。'
    }
  ];

  // =========================================================================
  // 精編題庫 2：「選材對題」正反論據判別（涵蓋全 7 大課題）
  // =========================================================================
  const EVIDENCE_BANK = [
    {
      id: 'ev-hk-1', topic: 'hk',
      context: '論題：「1967–1997 年間香港的政治發展，主要由中國因素促成。」',
      stem: '若要在正文寫「反方論點（非中國因素亦推動了香港政治發展）」，選用以下哪項史實最貼題？',
      choices: [
        '1984年簽署《中英聯合聲明》確定1997年主權移交',
        '1970年代九年免費教育普及與經濟騰飛培育出本地中產專業階層，主動組織論政團體要求參與公共事務',
        '1990年全國人大頒布《基本法》確立循序漸進政制藍圖',
        '1967年受內地文革思潮影響引發六七暴動'
      ],
      ans: 1,
      why: '選項 B 屬於「香港本地社會經濟轉型與中產崛起」的內部因素，是反方最有力論據；A、C、D 均屬「中國因素」。'
    },
    {
      id: 'ev-hk-2', topic: 'hk',
      context: '論題：「20 世紀下半葉香港的經濟成功，主要歸功於港英政府的政策。」',
      stem: '以下哪項史實最適合用來「反駁／衡量」政府政策並非唯一主因？',
      choices: [
        '1974年成立廉政公署肅清貪污，營造廉潔公平的營商環境',
        '1979年地下鐵路通車與1983年實施聯繫匯率制度穩定金融',
        '1950年代大批上海實業家攜帶資金機器南來，以及1978年後中國改革開放帶來的「前店後廠」腹地與轉口機遇',
        '1971年及1978年先後實施免費小學及九年免費教育提升勞動力素質'
      ],
      ans: 2,
      why: '選項 C 突出「中國內地資金人口與改革開放腹地」的外部關鍵助力，能有效衡量港府政策以外的決定性因素；A、B、D 均屬港府政策。'
    },
    {
      id: 'ev-hk-3', topic: 'hk',
      context: '論題：「戰後至 1997 年間，香港華人的社會及政治地位持續提升。」',
      stem: '以下哪組史實最能從「制度與法律層面」直接支持此說？',
      choices: [
        '1926年周壽臣出任行政局議員；1936年潔淨局改名市政局',
        '1948年徐家祥成首位華人政務官、1974年《法定語文條例》確立中文法定地位、1982–91年引入區議會及立法局直選',
        '1953年石硤尾大火導致逾五萬人無家可歸',
        '1997–1998年亞洲金融風暴衝擊香港樓市與股市'
      ],
      ans: 1,
      why: '選項 B 完全落在「戰後至 1997 年」時限內，涵蓋公務員本地化、語文平等及民選議席；A 超出「戰後」時限；C、D 與華人政社地位提升無直接關係。'
    },
    {
      id: 'ev-cn-1', topic: 'china',
      context: '論題：「1927–1937 年南京國民政府的現代化努力，整體而言失敗多於成功。」',
      stem: '若要撰寫「正面成就（反方／讓步段）」以展示多角度平衡，應選哪項史實？',
      choices: [
        '1931年九一八事變日本侵佔東北三省',
        '1928年成立五院制架構、收回關稅自主權，並於1935年推行法幣改革統一全國貨幣及擴建鐵路公路網',
        '1946–1949年國共內戰後期金圓券引發惡性通貨膨脹',
        '1905年清政府宣布廢除延續千年的科舉考試'
      ],
      ans: 1,
      why: '選項 B 準確落在 1927–1937 年時限內，涵蓋政治、外交、財金與基建實績；C、D 均超出題目時限；A 屬外患阻礙。'
    },
    {
      id: 'ev-cn-2', topic: 'china',
      context: '論題：「毛澤東時期（1949–1976）的社會主義現代化完全沒有任何正面貢獻。」',
      stem: '以下哪項史實最有力反駁題目中的絕對詞「完全沒有」？',
      choices: [
        '1958–1960年大躍進及人民公社化導致嚴重經濟困難',
        '1966–1976年文化大革命令教育科研與法制遭受嚴重衝擊',
        '1950年《婚姻法》提升婦女地位、一五計劃奠定重工業基礎、1964年試爆原子彈及1971年恢復聯合國席位',
        '1980年設立深圳、珠海、汕頭、廈門四個經濟特區'
      ],
      ans: 2,
      why: '選項 C 全數落在 1949–1976 年內，具體涵蓋社會、工業、科技國防及外交成就，有力推翻「完全沒有」；D 屬 1978 年後鄧小平時期（超時限）。'
    },
    {
      id: 'ev-cn-3', topic: 'china',
      context: '論題：「1978–2000 年中國的經濟騰飛，主要歸功於鄧小平個人的思想與領導。」',
      stem: '撰寫「其他外部有利因素」反方段落時，哪項史實最具說服力？',
      choices: [
        '1978年中共十一屆三中全會確立「實事求是」與「以經濟建設為中心」',
        '1992年鄧小平南方談話消除計劃與市場的意識形態疑慮',
        '香港廠商北移提供逾六成外資與轉口網絡、日本提供政府低息貸款與工業技術，加上冷戰緩和提供和平外部環境',
        '1953–1957年蘇聯援助中國建設156項重點重工業工程'
      ],
      ans: 2,
      why: '選項 C 精準涵蓋香港、日本及和平國際環境等 1978–2000 年外部助力；A、B 屬鄧小平個人因素；D 超出 1978 年時限。'
    },
    {
      id: 'ev-cn-4', topic: 'china',
      context: '論題：「1900–1949 年間，中國外交的最大轉變是由屈辱外交邁向收回主權。」',
      stem: '以下哪組史實最能證明「1940 年代中國在收回主權上取得突破」？',
      choices: [
        '1901年簽署《辛丑條約》及1915年日本提出「二十一條」',
        '1943年美英簽約放棄在華治外法權等百年不平等條約、開羅會議確立歸還東北與台灣，及1945年成為聯合國安理會常任理事國',
        '1919年巴黎和會將山東德國特權轉讓予日本',
        '1972年尼克遜訪華及中美簽署《上海公報》'
      ],
      ans: 1,
      why: '選項 B 緊扣 1940 年代抗戰與戰後中國廢除不平等條約及躍升大國史實；A、C 反映早期屈辱；D 超出 1949 年時限。'
    },
    {
      id: 'ev-jp-1', topic: 'japan',
      context: '論題：「20 世紀初至 1930 年代初，日本已成功轉型為一個穩固的西方民主國家。」',
      stem: '若要「不同意此說」指出日本民主化的根本結構局限，哪項史實最一針見血？',
      choices: [
        '1918年原敬組成首位平民政黨內閣',
        '1925年通過《普通選舉法》取消男性選民財產限制',
        '《明治憲法》賦予天皇統帥權獨立於國會，陸海軍大臣由軍部控制，加上1925年同步實施《治安維持法》與1932年五一五事件終結政黨內閣',
        '1947年頒布《日本國憲法》實行主權在民與男女平權'
      ],
      ans: 2,
      why: '選項 C 直指《明治憲法》制度缺陷、軍部獨立權力及政黨內閣脆弱性；A、B 屬民主進展；D 屬戰後 1947 年（超時限）。'
    },
    {
      id: 'ev-jp-2', topic: 'japan',
      context: '論題：「戰後日本經濟奇蹟（1952–1973）主要源於美國的外部扶持。」',
      stem: '若要提出「日本自身內部因素同樣關鍵」的反方論點，應選哪項史實？',
      choices: [
        '1950–1953年韓戰期間美軍向日本批出巨額軍需「特需」訂單',
        '1951年《美日安保條約》讓日本在美國核保護傘下維持極低國防開支',
        '通產省（MITI）主導產業規劃、高國民儲蓄率、終身僱傭制凝聚勞資合作，以及普及教育與積極引進改良歐美科技',
        '1985年簽署《廣場協議》促使日圓大幅升值'
      ],
      ans: 2,
      why: '選項 C 全面概括政府引導、高儲蓄、勞資制度與教育科研等日本內生動力；A、B 屬美國因素；D 超出 1973 年時限。'
    },
    {
      id: 'ev-jp-3', topic: 'japan',
      context: '論題：「日本軍國主義的興起，主要是由 1929 年經濟大衰退所致。」',
      stem: '若要論證「經濟大衰退只是觸發點，軍國主義早有深層遠因」，哪項史實最切合？',
      choices: [
        '1929–1931年間日本總出口量因歐美關稅壁壘暴跌一半',
        '武士道忠君傳統、1904–05年日俄戰爭勝利助長擴張野心、《明治憲法》賦予軍部獨立地位及1921年華盛頓會議令軍方深感屈辱',
        '1937年盧溝橋事變後日本發動全面侵華戰爭',
        '1941年日本偷襲珍珠港引發太平洋戰爭'
      ],
      ans: 1,
      why: '選項 B 全數為 1929 年前的文化、憲制與外交深層遠因，能精準配合「觸發點 vs 長期遠因」的比較結構；C、D 屬軍國主義上台後的結果。'
    },
    {
      id: 'ev-wr-1', topic: 'wars',
      context: '論題：「1920 年代，歐洲國際關係已成功走出《凡爾賽條約》的敵對陰影。」',
      stem: '以下哪組史實最能直接支持此說（1920 年代中後期的和解精神）？',
      choices: [
        '1923年法比軍隊佔領德國魯爾工業區引發惡性通脹',
        '1924年《道威斯計劃》紓緩賠款、1925年《羅加諾公約》平等協商、1926年德國加入國聯及1928年《凱洛格—白理安公約》',
        '1933年希特拉出任德國總理並退出國際聯盟',
        '1938年簽署《慕尼黑協定》割讓捷克蘇台德區'
      ],
      ans: 1,
      why: '選項 B 完整呈現 1924–1928 年「羅加諾精神」與經濟和解；A 反映 1920s 初敵對；C、D 超出 1920 年代時限。'
    },
    {
      id: 'ev-wr-2', topic: 'wars',
      context: '論題：「希特拉的擴張政策是導致 1939 年第二次世界大戰爆發的最主要原因。」',
      stem: '撰寫「其他因素亦須分擔責任」反方段時，以下哪項史實最貼切？',
      choices: [
        '1936年希特拉派兵重佔萊茵河非軍事區',
        '1938年德國推行德奧合併並要求割讓蘇台德區',
        '英法長期奉行綏靖政策（如《慕尼黑協定》姑息侵略）、美國堅守孤立主義及蘇聯簽署《德蘇互不侵犯條約》客觀掃清德軍開戰顧慮',
        '1939年9月德軍以閃電戰大舉入侵波蘭'
      ],
      ans: 2,
      why: '選項 C 涵蓋英法綏靖、美國孤立與蘇聯簽約三大他國因素，是極佳的反方論據；A、B、D 均屬希特拉自身擴張行動。'
    },
    {
      id: 'ev-wr-3', topic: 'wars',
      context: '論題：「第二次世界大戰是 20 世紀世界歷史上比第一次世界大戰更具決定性的轉捩點。」',
      stem: '以下哪組史實最能論證二戰徹底改寫戰後全球政治格局？',
      choices: [
        '奧匈帝國與鄂圖曼帝國解體，歐洲出現波蘭、捷克斯洛伐克等民族國家',
        '歐洲傳統帝國霸權徹底瓦解、美蘇兩大超級大國兩極冷戰格局形成、聯合國成立及亞非掀起全面非殖民化獨立浪潮',
        '1920年國際聯盟成立並召開華盛頓海軍會議',
        '1914年塞拉耶佛事件引發歐洲同盟連鎖宣戰'
      ],
      ans: 1,
      why: '選項 B 緊扣二戰後的兩極格局、聯合國與全球非殖民化巨變；A、C、D 皆屬一戰範疇。'
    },
    {
      id: 'ev-pc-1', topic: 'peace',
      context: '論題：「冷戰在 1945–1991 年間為歐洲帶來的禍害多於好處。」',
      stem: '若要撰寫「冷戰為歐洲帶來的客觀好處（讓步段）」以展示平衡，應選哪項史實？',
      choices: [
        '1961年東德築起柏林圍牆令無數德國家庭骨肉分離',
        '1956年匈牙利事件與1968年布拉格之春遭蘇軍武力鎮壓',
        '美國馬歇爾計劃加速西歐戰後經濟重建、冷戰安全壓力推動西歐邁向歐洲共同體統合，且核「恐怖平衡」使歐洲四十六年未再爆發大戰',
        '1950–1953年韓戰造成朝鮮半島長期分裂與重大傷亡'
      ],
      ans: 2,
      why: '選項 C 準確指出西歐經援、歐洲統合動力及歐洲無熱戰三大「好處」；A、B 屬禍害；D 發生於亞洲而非歐洲（離題）。'
    },
    {
      id: 'ev-pc-2', topic: 'peace',
      context: '論題：「外來干預是導致 1948–2000 年以阿長期衝突的最主要原因。」',
      stem: '若要論證「以阿雙方內部的核心矛盾更難化解（反方論點）」，哪項史實最有力？',
      choices: [
        '1917年英國發表《貝爾福宣言》作出互相矛盾的領土承諾',
        '冷戰時期美國力挺以色列、蘇聯軍援埃及與敘利亞令戰事升級',
        '猶太復國主義與阿拉伯民族主義均視巴勒斯坦為家園、對耶路撒冷宗教聖地主權互不相讓，加上巴人難民回歸與猶太屯墾區問題令2000年大衛營峰會破裂',
        '1956年英法聯同以色列發動蘇彝士運河戰爭'
      ],
      ans: 2,
      why: '選項 C 緊扣民族、宗教、聖地與難民等內部結構矛盾（且印證 2000 年大衛營峰會破裂）；A、B、D 皆屬外來大國干預。'
    },
    {
      id: 'ev-pc-3', topic: 'peace',
      context: '論題：「美國的強硬遏制政策是導致 1991 年冷戰結束的主因。」',
      stem: '若要反駁此說、證明蘇聯自身長期體制困局與戈爾巴喬夫改革更為關鍵，應選哪組史實？',
      choices: [
        '1947年杜魯門主義及1949年成立北大西洋公約組織',
        '1980年代列根推行「星球大戰計劃」大幅增加美國國防開支',
        '蘇聯高度集中計劃經濟僵化導致物資匱乏、十年阿富汗戰事拖垮財政，加上戈爾巴喬夫「開放」政策釋放各加盟共和國民族分離主義',
        '1950年美國率領聯合國軍介入韓戰'
      ],
      ans: 2,
      why: '選項 C 直接從蘇聯內部經濟、阿富汗泥淖與政治開放切入反駁「純靠美國壓垮」論；A、B、D 均屬美國政策。'
    },
    {
      id: 'ev-pc-4', topic: 'peace',
      context: '論題：「聯合國在解決南非種族隔離上比解決以阿衝突更為成功。」',
      stem: '以下哪項史實最能支持「聯合國對南非施壓更具共識與實效」？',
      choices: [
        '1947年聯大通過巴勒斯坦分治方案但遭阿拉伯國家拒絕',
        '在以阿議題上美國屢次在安理會動用否決權袒護以色列',
        '聯合國大會持續譴責南非、1977年安理會罕有取得大國共識實施強制性武器禁運，並推動全球體育文化與經濟抵制孤立南非',
        '1993年以色列與巴解在挪威秘密斡旋下簽署《奧斯陸協定》'
      ],
      ans: 2,
      why: '選項 C 直接點出「安理會無否決權阻撓＋1977 強制武器禁運＋全球孤立」的聯合國實績；A、B、D 則反映以阿衝突中聯合國的局限。'
    },
    {
      id: 'ev-eu-1', topic: 'europe',
      context: '論題：「1948–2000 年間，經濟利益是推動西歐統合的最主要因素。」',
      stem: '若要指出「政治與安全動機同樣不可或缺（反方論點）」，哪項史實最恰當？',
      choices: [
        '1958年歐共市取消內部關稅並設立共同農業政策促進貿易大增',
        '1986年《單一歐洲法案》消除非關稅壁壘建立單一市場',
        '戰後西歐領袖透過《舒曼計劃》共管法德煤鋼以根除歐洲戰爭根源，同時期望藉團結西歐對抗蘇聯冷戰威脅及在美蘇之間重拾國際話語權',
        '1999年十一個歐盟成員國正式啟用歐元降低匯兌成本'
      ],
      ans: 2,
      why: '選項 C 涵蓋「防範德法再戰」「冷戰抗蘇安全」「提升國際地位」三大政治安全動機；A、B、D 均屬經濟利益。'
    },
    {
      id: 'ev-eu-2', topic: 'europe',
      context: '論題：「1992 年《馬城條約》是歐洲統合由『經濟合作』邁向『政治與貨幣聯盟』的轉捩點。」',
      stem: '以下哪組史實最能具體佐證《馬城條約》的突破？',
      choices: [
        '1948年比荷盧三國成立關稅同盟及歐洲經濟合作組織（OEEC）',
        '1952年西歐六國成立歐洲煤鋼共同體',
        '1993年正式成立歐洲聯盟、設立歐盟公民身分、建立共同外交安全與司法合作三大支柱，並落實1999年啟用單一貨幣歐元',
        '1960年英國等七國成立歐洲自由貿易聯盟（EFTA）'
      ],
      ans: 2,
      why: '選項 C 精準涵蓋歐盟三大支柱、歐盟公民權與歐元時間表，直接扣緊「政治與貨幣聯盟」轉捩點；A、B、D 皆早於 1992 年。'
    },
    {
      id: 'ev-co-1', topic: 'cooperation',
      context: '論題：「國家利益一直以來都阻礙着 20 世紀下半葉的國際社會文化協作。」',
      stem: '以下哪項史實最有力反駁題目中的絕對字眼「一直以來」？',
      choices: [
        '美國因經濟考量拒絕批准1997年《京都議定書》',
        '美國與英國於1980年代中期一度退出聯合國教科文組織（UNESCO）',
        '美蘇在冷戰高峰期仍放下政治分歧攜手支持世衞於1979年徹底根除天花，各國亦於1987年成功落實《蒙特利爾議定書》保護臭氧層',
        '發展中國家在氣候談判中反對承擔與發達國相同的強制減排指標'
      ],
      ans: 2,
      why: '選項 C 以「冷戰期間美蘇合作滅天花」及「《蒙特利爾議定書》全球達標」兩大正面鐵證，精準擊破「一直以來都阻礙」的絕對命題！'
    },
    {
      id: 'ev-co-2', topic: 'cooperation',
      context: '論題：「非政府組織（NGO）在 20 世紀下半葉國際社會文化協作中扮演了關鍵角色。」',
      stem: '以下哪組史實最能直接支持非政府組織（而非政府間組織）的貢獻？',
      choices: [
        '1945年成立聯合國糧農組織、世界銀行與國際貨幣基金組織',
        '1948年成立世界衞生組織與1972年成立聯合國環境規劃署',
        '樂施會投入跨國扶貧賑災、世界自然基金會與綠色和平推動全球環保保育，以及無國界醫生跨越國界深入戰區提供人道醫療援助',
        '1995年世界貿易組織（WTO）取代關稅及貿易總協定'
      ],
      ans: 2,
      why: '選項 C 全數為經典國際非政府組織（NGO）；A、B、D 皆屬聯合國專門機構或政府間組織（IGO），切忌混淆！'
    }
  ];

  // =========================================================================
  // 本地 + 雲端紀錄管理（自動同步 Google Sheets QuizLog & Submissions）
  // =========================================================================
  function loadLocalRecords() {
    try {
      const raw = localStorage.getItem(LOCAL_REC_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.quizzes) && Array.isArray(parsed.submissions)) return parsed;
      }
    } catch {}
    return { quizzes: [], submissions: [] };
  }

  function saveLocalRecords(rec) {
    try {
      localStorage.setItem(LOCAL_REC_KEY, JSON.stringify({
        quizzes: (rec.quizzes || []).slice(0, 120),
        submissions: (rec.submissions || []).slice(0, 80)
      }));
    } catch {}
  }

  let cloudRecords = null; // { quizzes, submissions }
  let cloudLoading = false;
  let cloudNote = '';

  async function syncCloudRecords(force) {
    if (!window.HLAuth || !window.HLAuth.isEnabled() || !window.HLAuth.getSession()) return;
    if (cloudLoading && !force) return;
    cloudLoading = true;
    cloudNote = '';
    if (view === 'records' && typeof render === 'function') render();
    try {
      const res = await window.HLAuth.apiCall('my_records', {});
      cloudRecords = { quizzes: res.quizzes || [], submissions: res.submissions || [] };
      cloudNote = '✓ 已與雲端作答紀錄同步';
    } catch (err) {
      if (err && err.code === 'UNKNOWN_ACTION') {
        cloudNote = '目前為本機紀錄模式（待老師更新 Apps Script 後即自動啟用跨裝置雲端同步）';
      } else {
        cloudNote = '暫時顯示本機紀錄（稍後將自動重試雲端同步）';
      }
    } finally {
      cloudLoading = false;
      if (view === 'records' && typeof render === 'function') render();
    }
  }

  function mergedRecords() {
    const loc = loadLocalRecords();
    const cld = cloudRecords || { quizzes: [], submissions: [] };
    const qMap = new Map();
    for (const q of [...cld.quizzes, ...loc.quizzes]) {
      const k = q.recordId || `${q.timestamp}-${q.mode}-${q.score}`;
      if (!qMap.has(k)) qMap.set(k, q);
    }
    const sMap = new Map();
    for (const s of [...cld.submissions, ...loc.submissions]) {
      const k = s.subId || `${s.timestamp}-${s.questionId}-${s.wordCount}`;
      if (!sMap.has(k)) sMap.set(k, s);
    }
    const byTimeDesc = (a, b) => Date.parse(b.timestamp || 0) - Date.parse(a.timestamp || 0);
    return {
      quizzes: [...qMap.values()].sort(byTimeDesc),
      submissions: [...sMap.values()].sort(byTimeDesc)
    };
  }

  async function recordQuizResult(entry) {
    const local = loadLocalRecords();
    const rec = Object.assign({
      recordId: 'loc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      timestamp: new Date().toISOString()
    }, entry);
    local.quizzes.unshift(rec);
    saveLocalRecords(local);

    if (window.HLAuth && window.HLAuth.isEnabled() && window.HLAuth.getSession()) {
      try {
        const res = await window.HLAuth.apiCall('submit_quiz', {
          mode: entry.mode,
          topic: entry.topic,
          score: entry.score,
          total: entry.total,
          durationSec: entry.durationSec,
          wrongSummary: entry.wrongSummary
        });
        rec.recordId = res.recordId || rec.recordId;
        rec.synced = true;
        saveLocalRecords(local);
        if (cloudRecords) cloudRecords.quizzes.unshift(rec);
        return 'cloud';
      } catch {
        return 'local';
      }
    }
    return 'local';
  }

  async function recordWrittenSubmission(entry) {
    const local = loadLocalRecords();
    const sub = Object.assign({
      subId: 'locsub_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      timestamp: new Date().toISOString()
    }, entry);
    local.submissions.unshift(sub);
    saveLocalRecords(local);

    if (window.HLAuth && window.HLAuth.isEnabled() && window.HLAuth.getSession()) {
      try {
        const res = await window.HLAuth.apiCall('submit_answer', {
          questionId: entry.questionId,
          questionTitle: entry.questionTitle,
          wordCount: entry.wordCount,
          autoScore: entry.autoScore,
          durationSec: entry.durationSec,
          answerText: entry.answerText,
          autoFeedback: entry.autoFeedback
        });
        sub.subId = res.subId || sub.subId;
        sub.synced = true;
        saveLocalRecords(local);
        if (cloudRecords) cloudRecords.submissions.unshift(sub);
        return 'cloud';
      } catch {
        return 'local';
      }
    }
    return 'local';
  }

  // =========================================================================
  // 動態出題器（史實快閃配對 + 年代排序 + 解釋/論據精編抽題）
  // =========================================================================
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function safeEsc(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function buildFactQuiz(topic) {
    if (typeof D === 'undefined' || !D || !Array.isArray(D.timeline)) return [];
    const pool = topic === 'all' ? D.timeline : D.timeline.filter(e => e.topic === topic);
    const singles = shuffle(pool.filter(e => e.start === e.end));
    const withImpact = shuffle(pool.filter(e => e.impact && e.impact.length >= 16));
    const qs = [];
    const usedIds = new Set();

    // 4× 年份精準配對
    for (const e of singles) {
      if (qs.length >= 4) break;
      const distPool = shuffle(pool.filter(x => x.date !== e.date && Math.abs(x.start - e.start) <= 25 && Math.abs(x.start - e.start) >= 1));
      const fallback = shuffle(D.timeline.filter(x => x.date !== e.date && x.start === x.end));
      const dDates = [];
      for (const x of [...distPool, ...fallback]) {
        if (!dDates.includes(x.date) && x.date !== e.date) dDates.push(x.date);
        if (dDates.length >= 3) break;
      }
      if (dDates.length < 3) continue;
      const opts = shuffle([e.date, ...dDates]);
      usedIds.add(e.id);
      qs.push({
        id: 'qf-' + e.id,
        badge: '年份配對',
        topic: e.topic,
        context: `課題：${TOPIC_NAMES[e.topic] || e.topic}`,
        stem: `「${e.title.replace(/(?:1[6-9]\d{2}|20\d{2})年?/g, '〔年份〕')}」發生於哪一年？`,
        choices: opts,
        ans: opts.indexOf(e.date),
        why: `正確答案：${e.date}。${e.impact || ''}`,
        shortTag: `${e.title.slice(0, 14)}(${e.date})`
      });
    }

    // 4× 核心影響／歷史意義配對
    for (const e of withImpact) {
      if (qs.length >= 8) break;
      if (usedIds.has(e.id)) continue;
      const distPool = shuffle(pool.filter(x => x.id !== e.id && x.impact && x.impact !== e.impact));
      const fallback = shuffle(D.timeline.filter(x => x.id !== e.id && x.impact && x.impact !== e.impact));
      const dImp = [];
      for (const x of [...distPool, ...fallback]) {
        if (!dImp.includes(x.impact)) dImp.push(x.impact);
        if (dImp.length >= 3) break;
      }
      if (dImp.length < 3) continue;
      const opts = shuffle([e.impact, ...dImp]);
      usedIds.add(e.id);
      qs.push({
        id: 'qi-' + e.id,
        badge: '影響與因果配對',
        topic: e.topic,
        context: `課題：${TOPIC_NAMES[e.topic] || e.topic} · ${e.date}`,
        stem: `以下哪項最準確概括「${e.title}」的核心歷史意義或影響？`,
        choices: opts,
        ans: opts.indexOf(e.impact),
        why: `「${e.title}」（${e.date}）：${e.impact}`,
        shortTag: `${e.title.slice(0, 14)}影響`
      });
    }

    // 2× 防超時限陷阱題
    const windows = [
      { label: '1900–1939年', a: 1900, b: 1939 },
      { label: '1919–1945年', a: 1919, b: 1945 },
      { label: '1945–1978年', a: 1945, b: 1978 },
      { label: '1978–2000年', a: 1978, b: 2000 }
    ];
    for (const w of shuffle(windows)) {
      if (qs.length >= 10) break;
      const inside = shuffle(pool.filter(e => e.start >= w.a && e.end <= w.b && e.start === e.end));
      const outside = shuffle(pool.filter(e => (e.end < w.a - 2 || e.start > w.b + 2) && e.start === e.end));
      if (inside.length < 3 || outside.length < 1) continue;
      const bad = outside[0];
      const picks = [bad, inside[0], inside[1], inside[2]];
      const opts = shuffle(picks.map(x => x.title.replace(/(?:1[6-9]\d{2}|20\d{2})年?/g, '〔年份〕')));
      const badText = bad.title.replace(/(?:1[6-9]\d{2}|20\d{2})年?/g, '〔年份〕');
      qs.push({
        id: 'qw-' + w.a + '-' + bad.id,
        badge: '防超時限陷阱',
        topic: topic,
        context: `公開試防失分訓練 · 題目指定時限：${w.label}`,
        stem: `若題目嚴格限定討論「${w.label}」的發展，以下哪一項史實超出時限、不可作為該時段內的論據？`,
        choices: opts,
        ans: opts.indexOf(badText),
        why: `「${bad.title}」發生於 ${bad.date}，超出 ${w.label} 時限！其餘三項分別發生於 ${inside.slice(0, 3).map(x => `${x.title}(${x.date})`).join('、')}。`,
        shortTag: `時限${w.label}:${bad.title.slice(0, 10)}`
      });
    }

    return shuffle(qs).slice(0, 10);
  }

  function remapChoiceLetters(why, oldToNew) {
    if (!why || !oldToNew) return why || '';
    const tokens = [];
    const masked = String(why).replace(/資料\s*[A-H](?:(?:\s*[、及與和／/至\-]\s*)(?:資料\s*)?[A-H])*/g, m => {
      tokens.push(m);
      return `§SRC${tokens.length - 1}§`;
    });
    const replaced = masked.replace(/(^|[^A-Za-z0-9])([ABCD])(?![A-Za-z0-9])/g, (m, pre, ch) => {
      return pre + (oldToNew[ch] || ch);
    });
    return replaced.replace(/§SRC(\d+)§/g, (_, i) => tokens[Number(i)]);
  }

  function shuffleQuestionWithRemap(q, badgeText) {
    const letters = ['A', 'B', 'C', 'D'];
    const indexed = q.choices.map((text, idx) => ({ text, oldIdx: idx, ok: idx === q.ans }));
    const mixed = shuffle(indexed);
    const oldToNew = {};
    mixed.forEach((item, newIdx) => {
      if (letters[item.oldIdx] && letters[newIdx]) oldToNew[letters[item.oldIdx]] = letters[newIdx];
    });
    return {
      id: q.id,
      badge: badgeText,
      topic: q.topic || 'all',
      context: q.context || '',
      stem: q.stem,
      choices: mixed.map(x => x.text),
      ans: mixed.findIndex(x => x.ok),
      why: remapChoiceLetters(q.why || '', oldToNew),
      shortTag: q.shortTag || String(q.stem || '').slice(0, 16)
    };
  }

  function buildCuratedQuiz(bank, topic, badgeLabel) {
    let pool = topic === 'all' ? bank : bank.filter(q => q.topic === topic);
    if (pool.length < 5 && topic !== 'all') {
      // Supplement with other topics so student still gets a crisp 6-8 question drill
      const extras = shuffle(bank.filter(q => q.topic !== topic)).slice(0, Math.max(0, 6 - pool.length));
      pool = [...pool, ...extras];
    }
    return shuffle(pool).slice(0, 10).map(q => shuffleQuestionWithRemap(q, badgeLabel));
  }

  function buildSortQuiz(topic) {
    if (typeof D === 'undefined' || !D || !Array.isArray(D.timeline)) return [];
    const pool = shuffle((topic === 'all' ? D.timeline : D.timeline.filter(e => e.topic === topic)).filter(e => e.start === e.end));
    const chosen = [];
    const years = new Set();
    for (const e of pool) {
      if (!years.has(e.start)) {
        chosen.push(e);
        years.add(e.start);
        if (chosen.length >= 5) break;
      }
    }
    let arr = shuffle(chosen);
    const sorted = [...arr].sort((a, b) => a.start - b.start);
    if (arr.length > 1 && arr.every((e, i) => e.id === sorted[i].id)) arr.reverse();
    return arr;
  }

  // =========================================================================
  // 特訓狀態
  // =========================================================================
  let dpTopic = 'all';
  let dpActive = null; // { mode, topic, startedAt, items, answers, submitted, score, total, syncStatus }
  let dpRecTab = 'quizzes'; // 'quizzes' | 'submissions'

  function currentUserKey() {
    const sess = window.HLAuth && window.HLAuth.getSession ? window.HLAuth.getSession() : null;
    return (sess && sess.user && sess.user.username) ? String(sess.user.username).toLowerCase() : 'guest';
  }

  function loadWrongBank() {
    try {
      const raw = localStorage.getItem(WRONG_BANK_PREFIX + currentUserKey());
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch {}
    return [];
  }

  function saveWrongBank(arr) {
    try {
      localStorage.setItem(WRONG_BANK_PREFIX + currentUserKey(), JSON.stringify((arr || []).slice(0, 80)));
    } catch {}
  }

  function addWrongQuestion(q, mode) {
    if (!q || !q.id || !Array.isArray(q.choices) || q.choices.length < 2) return;
    const bank = loadWrongBank().filter(x => x.id !== q.id);
    bank.unshift({
      id: q.id,
      mode: mode || 'facts',
      topic: q.topic || 'all',
      badge: q.badge || MODE_NAMES[mode] || '錯題',
      context: q.context || '',
      stem: q.stem,
      choices: q.choices,
      ans: q.ans,
      why: q.why || '',
      shortTag: q.shortTag || '',
      savedAt: new Date().toISOString()
    });
    saveWrongBank(bank);
  }

  function removeMasteredQuestion(qid) {
    const bank = loadWrongBank();
    const next = bank.filter(x => x.id !== qid);
    if (next.length !== bank.length) {
      saveWrongBank(next);
      return true;
    }
    return false;
  }

  function getExplainBank() {
    const ext = (window.HL_DRILL_BANK && Array.isArray(window.HL_DRILL_BANK.explain)) ? window.HL_DRILL_BANK.explain : [];
    return [...EXPLAIN_BANK, ...ext];
  }

  function getEvidenceBank() {
    const ext = (window.HL_DRILL_BANK && Array.isArray(window.HL_DRILL_BANK.evidence)) ? window.HL_DRILL_BANK.evidence : [];
    return [...EVIDENCE_BANK, ...ext];
  }

  function getDbqTrapBank() {
    return (window.HL_DRILL_BANK && Array.isArray(window.HL_DRILL_BANK.dbqTrap)) ? window.HL_DRILL_BANK.dbqTrap : [];
  }

  function startWrongBankRetry() {
    const bank = loadWrongBank();
    if (!bank.length) {
      if (typeof toast === 'function') toast('目前錯題簿已清零！做得非常好！');
      return;
    }
    const items = shuffle(bank).slice(0, 10).map(q =>
      shuffleQuestionWithRemap(q, `錯題重溫 · ${q.badge || ''}`.replace(/ · $/, ''))
    );
    dpActive = {
      mode: 'wrong_retry',
      topic: 'all',
      startedAt: Date.now(),
      items,
      answers: {},
      submitted: false,
      score: 0,
      clearedCount: 0,
      total: items.length,
      syncStatus: ''
    };
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startDrill(mode) {
    if (mode === 'wrong_retry') {
      startWrongBankRetry();
      return;
    }
    if (mode === 'sort') {
      const items = buildSortQuiz(dpTopic);
      if (items.length < 3) {
        if (typeof toast === 'function') toast('此課題單一年份事件不足，請切換至「全部課題」。');
        return;
      }
      dpActive = { mode: 'sort', topic: dpTopic, startedAt: Date.now(), items, submitted: false, score: 0, total: items.length, syncStatus: '' };
    } else {
      const items = mode === 'facts'
        ? buildFactQuiz(dpTopic)
        : mode === 'explain'
          ? buildCuratedQuiz(getExplainBank(), dpTopic, '解釋技巧診斷')
          : mode === 'evidence'
            ? buildCuratedQuiz(getEvidenceBank(), dpTopic, '正反論據判別')
            : buildCuratedQuiz(getDbqTrapBank(), dpTopic, 'DBQ 推論陷阱');
      if (!items.length) {
        if (typeof toast === 'function') toast('暫時無法組題，請先確認教材已載入。');
        return;
      }
      dpActive = { mode, topic: dpTopic, startedAt: Date.now(), items, answers: {}, submitted: false, score: 0, clearedCount: 0, total: items.length, syncStatus: '' };
    }
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submitActiveDrill() {
    if (!dpActive || dpActive.submitted) return;
    const durSec = Math.max(1, Math.round((Date.now() - dpActive.startedAt) / 1000));
    let score = 0;
    let clearedCount = 0;
    const wrongTags = [];

    if (dpActive.mode === 'sort') {
      const expected = [...dpActive.items].sort((a, b) => a.start - b.start);
      dpActive.items.forEach((e, i) => {
        if (e.id === expected[i].id) score++;
        else wrongTags.push(`${e.title.slice(0, 12)}(${e.date})`);
      });
    } else {
      dpActive.items.forEach((q, idx) => {
        if (dpActive.answers[idx] === q.ans) {
          score++;
          if (removeMasteredQuestion(q.id)) clearedCount++;
        } else {
          wrongTags.push(q.shortTag || `第${idx + 1}題`);
          addWrongQuestion(q, dpActive.mode === 'wrong_retry' ? 'facts' : dpActive.mode);
        }
      });
    }

    dpActive.submitted = true;
    dpActive.score = score;
    dpActive.clearedCount = clearedCount;
    dpActive.durationSec = durSec;
    dpActive.syncStatus = 'saving';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const st = await recordQuizResult({
      mode: dpActive.mode,
      topic: dpActive.topic,
      score,
      total: dpActive.total,
      pct: Math.round((score / dpActive.total) * 100),
      durationSec: durSec,
      wrongSummary: wrongTags.slice(0, 5).join('；')
    });
    if (dpActive) {
      dpActive.syncStatus = st;
      render();
    }
    if (window.HLHub && typeof window.HLHub.refreshAssignments === 'function') {
      window.HLHub.refreshAssignments();
    }
  }

  // =========================================================================
  // 渲染：互動特訓（即時計分 · 5 大模式 ＋ 個人錯題清零簿）
  // =========================================================================
  function renderDrillHome() {
    const recs = mergedRecords();
    const totalDone = recs.quizzes.length;
    const avgPct = totalDone ? Math.round(recs.quizzes.reduce((s, r) => s + Number(r.pct || 0), 0) / totalDone) : 0;
    const wrongCount = loadWrongBank().length;
    const expTotal = getExplainBank().length;
    const evTotal = getEvidenceBank().length;
    const dbqTotal = getDbqTrapBank().length;

    return title('互動特訓中心', '100% 自動即時計分，專攻「史實精準度」「因果解釋」「正反選材」與「DBQ 推論陷阱」，答錯自動收入錯題簿。') + `
      <section class="dp-hero">
        <div>
          <span class="tag gold">AUTO-SCORED DRILLS · 5 大即時計分模式</span>
          <h2>每次 2 分鐘，練準史實、練透解釋、清零錯題。</h2>
          <p>提交即見分數與逐題解析，答錯自動收入「個人錯題重溫簿」重測清零，所有成績自動同步至教師後台與功課任務。</p>
        </div>
        <div class="dp-hero-stats">
          <div class="dp-hero-stat"><b>${totalDone}</b><small>已完成特訓</small></div>
          <div class="dp-hero-stat"><b>${totalDone ? avgPct + '%' : '—'}</b><small>平均正確率</small></div>
          <div class="dp-hero-stat"><b>${wrongCount}</b><small>待清零錯題</small></div>
        </div>
      </section>

      ${wrongCount > 0 ? `<section class="card" style="margin-bottom:14px;border-left:5px solid #d97706;background:#fffdf5;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">
        <div>
          <span class="tag gold">📕 個人錯題重溫簿 · 尚有 ${wrongCount} 題待清零</span>
          <h3 style="margin:6px 0 4px">把答錯過的題目重測一次，答對即自動移出錯題簿！</h3>
          <p class="small muted" style="margin:0">涵蓋你在史實快閃、解釋辨析、選材判別與 DBQ 陷阱中答錯的題目，考前最有效率的補底方法。</p>
        </div>
        <button class="primary" data-dp-start="wrong_retry">🔥 立即專攻錯題清零（最多 10 題）→</button>
      </section>` : ''}

      <div class="dp-topic-bar" role="group" aria-label="選擇特訓課題範圍">
        <label>特訓範圍：</label>
        ${Object.entries(TOPIC_NAMES).map(([k, v]) => `<button class="dp-chip ${dpTopic === k ? 'active' : ''}" data-dp-topic="${k}">${safeEsc(v)}</button>`).join('')}
      </div>

      <div class="dp-mode-grid">
        <article class="dp-mode-card">
          <div>
            <span class="tag teal">模式一 · 史實精準度 · 264 項動態組題</span>
            <h3>⚡ 史實快閃配對（含防超時限陷阱）</h3>
            <p>由 264 項校本時序表動態組題，混合考核「年份配對」、「事件核心影響」及「防超時限陷阱題」，即時揪出混淆年份與離題史實。</p>
          </div>
          <button class="primary" data-dp-start="facts">開始 10 題快閃測驗 →</button>
        </article>

        <article class="dp-mode-card">
          <div>
            <span class="tag gold">模式二 · 卷二解釋技巧 · ${expTotal} 題精編庫</span>
            <h3>🎯「敘事 → 解釋」升級辨析</h3>
            <p>從 4 句模擬考生寫法中選出真正具備「史實 → 因果機制 → 扣題」的 Level 5 解釋句，即時拆解純敘事與空泛套話的失分陷阱。</p>
          </div>
          <button class="primary" data-dp-start="explain">開始解釋技巧診斷 →</button>
        </article>

        <article class="dp-mode-card">
          <div>
            <span class="tag teal">模式三 · 卷二選材與駁論 · ${evTotal} 題精編庫</span>
            <h3>⚖️「選材對題」正反論據判別</h3>
            <p>針對歷屆常見論述題立場，快速判斷哪項史實最能直接支持論點或作為最強反方／駁論證據，專治「背了史實卻用錯題」。</p>
          </div>
          <button class="primary" data-dp-start="evidence">開始正反選材訓練 →</button>
        </article>

        <article class="dp-mode-card">
          <div>
            <span class="tag gold">模式四 · 卷一 DBQ 專項 · ${dbqTotal} 題精編庫</span>
            <h3>🔎 DBQ 資料推論陷阱快測（全新！）</h3>
            <p>專攻卷一六大失分重災區：漫畫主要信息、作者態度、數據趨勢、資料互證、用處與局限及資料加己知，即時計分拆解評卷要求。</p>
          </div>
          <button class="primary" data-dp-start="dbq_trap">開始 DBQ 陷阱快測 →</button>
        </article>

        <article class="dp-mode-card">
          <div>
            <span class="tag">模式五 · 時序脈絡 · 5 項排序</span>
            <h3>📅 年代先後排序挑戰</h3>
            <p>隨機抽出 5 項不同年份史實，按發生先後由早至晚排序。提交即時核對得分並檢視各項事件的前因與歷史意義。</p>
          </div>
          <button class="primary" data-dp-start="sort">開始年代排序挑戰 →</button>
        </article>
      </div>

      <div class="actions">
        <button data-nav="records">查看我的成績、錯題簿與作答紀錄 →</button>
        <button data-nav="bank">前往歷年題庫作答（附自動結構體檢）→</button>
      </div>
    `;
  }

  function renderActiveDrill() {
    const a = dpActive;
    const pct = a.submitted ? Math.round((a.score / a.total) * 100) : 0;
    const answeredCount = a.mode === 'sort' ? a.total : Object.keys(a.answers).length;
    const letters = ['A', 'B', 'C', 'D'];

    const syncTag = a.syncStatus === 'cloud'
      ? '<span class="tag teal">✓ 已自動記錄至雲端成績表</span>'
      : a.syncStatus === 'local'
        ? '<span class="tag">已儲存至本機作答紀錄</span>'
        : a.syncStatus === 'saving'
          ? '<span class="tag">正在同步成績…</span>'
          : '';

    const clearedBadge = a.clearedCount > 0
      ? `<span class="tag teal" style="margin-right:6px">🎉 已攻克並移出錯題簿 ${a.clearedCount} 題！</span>`
      : '';
    const remainWrong = a.mode === 'wrong_retry' ? loadWrongBank().length : 0;

    const scoreBanner = a.submitted ? `
      <div class="dp-score-banner" role="status">
        <div>
          <div class="dp-score-big">${a.score} / ${a.total}（${pct}%）</div>
          <div style="margin-top:4px;font-weight:700;color:#173c39">${a.mode === 'wrong_retry' && remainWrong === 0 ? '🏆 太棒了！你的個人錯題簿已全部清零！' : pct >= 80 ? '表現優異！核心史實與論證掌握穩固。' : pct >= 60 ? '基礎不錯！請細看下方紅框題目的解析以突破高分。' : '建議先細讀下方解析，並重溫對應課題筆記或腦圖後再戰一次！'}</div>
          <div style="margin-top:6px">${clearedBadge}${syncTag} <span class="small muted">耗時 ${a.durationSec || 0} 秒</span></div>
        </div>
        <div class="actions" style="margin:0">
          ${a.mode === 'wrong_retry'
            ? (remainWrong > 0 ? `<button class="primary" data-dp-start="wrong_retry">繼續攻克餘下錯題（${remainWrong}）</button>` : `<button class="primary" data-dp-start="facts">挑戰新 10 題快閃 →</button>`)
            : `<button class="primary" data-dp-start="${a.mode}">再練一輪（重新抽題）</button>`}
          <button data-dp-exit="1">切換其他模式</button>
          <button data-nav="records">查看我的紀錄 →</button>
        </div>
      </div>` : '';

    let bodyHtml = '';
    if (a.mode === 'sort') {
      const expected = [...a.items].sort((x, y) => x.start - y.start);
      bodyHtml = `<ol class="tl-sort-list">
        ${a.items.map((e, i) => {
          const isRight = a.submitted && e.id === expected[i].id;
          const isWrong = a.submitted && !isRight;
          const maskedTitle = e.title.replace(/(?:1[6-9]\d{2}|20\d{2})年?/g, '〔年份〕');
          return `<li class="tl-sort-item ${isRight ? 'correct' : isWrong ? 'wrong' : ''}">
            <span class="tl-sort-idx">${i + 1}</span>
            <div class="tl-sort-body">
              <div class="tl-meta-tags">
                <span class="tag teal">${safeEsc(TOPIC_NAMES[e.topic] || e.topic)}</span>
                ${a.submitted ? `<span class="tag ${isRight ? 'teal' : 'gold'}">${safeEsc(e.date)} · ${isRight ? '正確 ✓' : '應排第 ' + (expected.findIndex(x => x.id === e.id) + 1) + ' 位'}</span>` : ''}
              </div>
              <b>${safeEsc(a.submitted ? e.title : maskedTitle)}</b>
              ${a.submitted && e.impact ? `<div class="small muted" style="margin-top:4px">${safeEsc(e.impact)}</div>` : ''}
            </div>
            ${a.submitted ? '' : `<div class="tl-sort-moves">
              <button data-dp-sort-move="${i}" data-dp-sort-dir="-1" ${i === 0 ? 'disabled' : ''}>↑ 上移</button>
              <button data-dp-sort-move="${i}" data-dp-sort-dir="1" ${i === a.items.length - 1 ? 'disabled' : ''}>↓ 下移</button>
            </div>`}
          </li>`;
        }).join('')}
      </ol>`;
    } else {
      bodyHtml = a.items.map((q, idx) => {
        const picked = a.answers[idx];
        const isCorrect = a.submitted && picked === q.ans;
        const isWrong = a.submitted && picked !== q.ans;
        return `<article class="dp-q-item ${isCorrect ? 'is-correct' : isWrong ? 'is-wrong' : ''}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div><span class="tag teal">第 ${idx + 1} / ${a.total} 題</span> <span class="tag">${safeEsc(q.badge)}</span></div>
            ${a.submitted ? `<span class="dp-pct-badge ${isCorrect ? 'high' : 'low'}">${isCorrect ? '✓ 答對' : '✕ 答錯（正確：' + letters[q.ans] + '）'}</span>` : ''}
          </div>
          ${q.context ? `<div class="dp-q-context">${safeEsc(q.context)}</div>` : ''}
          <div class="dp-q-stem">${safeEsc(q.stem)}</div>
          <div class="dp-opts">
            ${q.choices.map((ch, ci) => {
              let cls = '';
              if (a.submitted) {
                if (ci === q.ans) cls = 'ans-correct';
                else if (ci === picked) cls = 'ans-wrong';
              } else if (ci === picked) {
                cls = 'selected';
              }
              return `<button class="dp-opt ${cls}" data-dp-pick="${idx}" data-dp-choice="${ci}" ${a.submitted ? 'disabled' : ''}>
                <span class="dp-opt-letter">${letters[ci]}</span>
                <span>${safeEsc(ch)}</span>
              </button>`;
            }).join('')}
          </div>
          ${a.submitted ? `<div class="dp-explain-box"><strong>解析：</strong>${safeEsc(q.why)}</div>` : ''}
        </article>`;
      }).join('');
    }

    return `<div class="dp-quiz-shell">
      <div class="dp-quiz-top">
        <div>
          <span class="tag teal">${safeEsc(MODE_NAMES[a.mode])}</span>
          <span class="tag">${safeEsc(TOPIC_NAMES[a.topic] || a.topic)}</span>
        </div>
        <button data-dp-exit="1">← 返回特訓總覽</button>
      </div>
      ${a.submitted ? '' : `<div class="dp-progress-track"><div class="dp-progress-fill" style="width:${Math.round((answeredCount / a.total) * 100)}%"></div></div>`}
      ${scoreBanner}
      ${bodyHtml}
      ${a.submitted ? '' : `<div class="actions" style="justify-content:space-between;margin-top:16px">
        <span class="small muted">已作答 ${answeredCount} / ${a.total} 題</span>
        <button class="primary" data-dp-submit="1" ${a.mode !== 'sort' && answeredCount < a.total ? 'disabled' : ''}>${a.mode === 'sort' || answeredCount === a.total ? '提交並即時計分 →' : `尚餘 ${a.total - answeredCount} 題未選`}</button>
      </div>`}
    </div>`;
  }

  // =========================================================================
  // 渲染：我的作答紀錄（個人成績追蹤 ＋ 弱項分析 ＋ 題庫提交紀錄）
  // =========================================================================
  function fmtDateShort(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 16);
    const p = n => String(n).padStart(2, '0');
    return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function renderRecordsPage() {
    if (!cloudRecords && !cloudLoading && window.HLAuth && window.HLAuth.isEnabled() && window.HLAuth.getSession()) {
      setTimeout(() => syncCloudRecords(false), 0);
    }

    const recs = mergedRecords();
    const qs = recs.quizzes;
    const subs = recs.submissions;
    const wrongList = loadWrongBank();
    const avgPct = qs.length ? Math.round(qs.reduce((s, r) => s + Number(r.pct || 0), 0) / qs.length) : 0;
    const avgSubScore = subs.length ? Math.round(subs.reduce((s, r) => s + Number(r.autoScore || 0), 0) / subs.length) : 0;
    const letters = ['A', 'B', 'C', 'D'];

    // Topic accuracy aggregation
    const topicMap = {};
    for (const q of qs) {
      const k = q.topic || 'all';
      if (!topicMap[k]) topicMap[k] = { sum: 0, cnt: 0 };
      topicMap[k].sum += Number(q.pct || 0);
      topicMap[k].cnt += 1;
    }
    const topicStats = Object.entries(topicMap)
      .map(([k, v]) => ({ topic: k, avg: Math.round(v.sum / v.cnt), cnt: v.cnt }))
      .sort((a, b) => a.avg - b.avg);

    const quizListHtml = qs.length
      ? `<div class="scroll"><table class="dp-rec-table">
          <thead><tr><th>時間</th><th>特訓模式</th><th>課題</th><th>得分</th><th>耗時</th><th>需加強項目</th></tr></thead>
          <tbody>${qs.slice(0, 50).map(r => {
            const cls = r.pct >= 80 ? 'high' : r.pct >= 60 ? 'mid' : 'low';
            return `<tr>
              <td>${safeEsc(fmtDateShort(r.timestamp))}</td>
              <td><b>${safeEsc(MODE_NAMES[r.mode] || r.mode)}</b></td>
              <td>${safeEsc(TOPIC_NAMES[r.topic] || r.topic)}</td>
              <td><span class="dp-pct-badge ${cls}">${r.score}/${r.total}（${r.pct}%）</span></td>
              <td>${r.durationSec ? r.durationSec + ' 秒' : '—'}</td>
              <td class="small muted">${safeEsc(r.wrongSummary || '全部答對 ✓')}</td>
            </tr>`;
          }).join('')}</tbody>
        </table></div>`
      : '<div class="empty">暫未有特訓成績紀錄。<br><br><button class="primary" data-nav="drill">立即進行第一次 2 分鐘即時計分特訓 →</button></div>';

    const wrongListHtml = wrongList.length
      ? `<div class="actions" style="justify-content:space-between;margin:0 0 12px">
          <span class="small muted">答錯的選擇題會自動收入此簿；在重測中答對即可自動移出清零。</span>
          <button class="primary" data-dp-launch-wrong="1">🔥 立即專攻全部錯題（最多 10 題）→</button>
        </div>` + wrongList.map(w => `
        <article class="card" style="margin-bottom:12px;border-left:4px solid #d97706">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
            <div>
              <span class="tag gold">${safeEsc(w.badge || MODE_NAMES[w.mode] || '錯題')}</span>
              <span class="tag">${safeEsc(TOPIC_NAMES[w.topic] || w.topic || '綜合')}</span>
              <span class="small muted">${safeEsc(fmtDateShort(w.savedAt))}</span>
            </div>
            <button data-dp-del-wrong="${safeEsc(w.id)}">✓ 已掌握，移出錯題簿</button>
          </div>
          ${w.context ? `<div class="dp-q-context" style="margin-top:8px">${safeEsc(w.context)}</div>` : ''}
          <div style="font-weight:700;margin:8px 0 6px;line-height:1.55">${safeEsc(w.stem)}</div>
          <div class="small" style="color:#145d4d;margin-bottom:6px"><b>正確答案（${letters[w.ans] || '—'}）：</b>${safeEsc((w.choices || [])[w.ans] || '')}</div>
          ${w.why ? `<div class="dp-explain-box" style="margin-top:6px"><strong>解析：</strong>${safeEsc(w.why)}</div>` : ''}
        </article>`).join('')
      : '<div class="empty">🏆 目前沒有待清零的錯題！繼續保持，去挑戰更多特訓吧。<br><br><button class="primary" data-nav="drill">前往 5 大互動特訓 →</button></div>';

    const subListHtml = subs.length
      ? subs.slice(0, 40).map(s => {
          const cls = s.autoScore >= 80 ? 'high' : s.autoScore >= 60 ? 'mid' : 'low';
          return `<article class="card" style="margin-bottom:12px">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
              <div>
                <span class="tag teal">${safeEsc(s.questionId)}</span>
                <span class="dp-pct-badge ${cls}">自動結構體檢：${s.autoScore} / 100</span>
                <span class="small muted">${s.wordCount} 字 · ${safeEsc(fmtDateShort(s.timestamp))}</span>
              </div>
              <button data-open="${safeEsc(s.questionId)}">開啟原題與範文 →</button>
            </div>
            <h4 style="margin:8px 0 4px">${safeEsc(s.questionTitle || s.questionId)}</h4>
            ${s.autoFeedback ? `<p class="small" style="color:#145d4d;margin:4px 0 8px"><b>自動建議：</b>${safeEsc(s.autoFeedback)}</p>` : ''}
            <details><summary style="cursor:pointer;color:#145d4d;font-size:13px">展開查看我提交的作答全文</summary>
              <p style="white-space:pre-wrap;margin-top:8px;line-height:1.8;font-size:14px">${safeEsc(s.answerText)}</p>
            </details>
          </article>`;
        }).join('')
      : '<div class="empty">暫未有提交的題庫作答。<br>前往「歷年題庫 → 打開任一題 → 我的作答」，輸入答案後按「自動結構體檢並提交紀錄」即可儲存。</div>';

    return title('我的作答紀錄', '自動追蹤你的互動特訓得分、個人錯題清零簿、各課題強弱項，以及歷年題庫作答紀錄。') + `
      <div class="stats">
        <div class="stat"><b>${qs.length}</b><small>完成互動特訓</small></div>
        <div class="stat"><b>${qs.length ? avgPct + '%' : '—'}</b><small>特訓平均正確率</small></div>
        <div class="stat"><b>${wrongList.length}</b><small>待清零錯題</small></div>
        <div class="stat"><b>${subs.length ? avgSubScore : '—'}</b><small>寫作結構平均分（${subs.length}篇）</small></div>
      </div>

      <div class="actions" style="justify-content:space-between">
        <span class="small muted">${cloudLoading ? '正在與雲端同步…' : safeEsc(cloudNote || '所有練習提交後自動保存')}</span>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button data-dp-sync="1">🔄 同步雲端紀錄</button>
          <button class="primary" data-nav="drill">開始新特訓 →</button>
        </div>
      </div>

      ${topicStats.length ? `<section class="card" style="margin-bottom:16px">
        <h3 style="margin-top:0">各課題掌握度分析（由弱至強）</h3>
        <div class="dp-topic-bars">
          ${topicStats.map(t => `<div class="dp-tbar-row">
            <strong>${safeEsc(TOPIC_NAMES[t.topic] || t.topic)}</strong>
            <div class="dp-tbar-track"><div class="dp-tbar-fill ${t.avg < 70 ? 'weak' : ''}" style="width:${t.avg}%"></div></div>
            <span><b>${t.avg}%</b> <small class="muted">(${t.cnt}次)</small></span>
            <button data-dp-retry-topic="${safeEsc(t.topic)}">針對練習 →</button>
          </div>`).join('')}
        </div>
      </section>` : ''}

      <div class="tabs">
        <button class="${dpRecTab === 'quizzes' ? 'active' : ''}" data-dp-rectab="quizzes">⚡ 互動特訓成績（${qs.length}）</button>
        <button class="${dpRecTab === 'wrong' ? 'active' : ''}" data-dp-rectab="wrong">📕 錯題重溫簿（${wrongList.length}）</button>
        <button class="${dpRecTab === 'submissions' ? 'active' : ''}" data-dp-rectab="submissions">✍️ 題庫作答與結構體檢（${subs.length}）</button>
      </div>

      ${dpRecTab === 'quizzes' ? quizListHtml : dpRecTab === 'wrong' ? wrongListHtml : subListHtml}
    `;
  }

  // =========================================================================
  // 歷年題庫「我的作答」：自動結構體檢（100分制）＋ 一鍵提交雲端紀錄
  // =========================================================================
  function evaluateDraftStructure(r, text) {
    const clean = String(text || '').trim();
    const chars = clean.replace(/\s+/g, '').length;
    const isP2 = r.paper === 2;
    const m = parseInt(String(r.marks), 10) || 4;
    const isLongP1 = !isP2 && (m >= 7 || /\(c\)|\(d\)/.test(String(r.q)));

    const tgtMin = isP2 ? 780 : isLongP1 ? 360 : m >= 5 ? 220 : 100;
    const tgtMax = isP2 ? 1050 : isLongP1 ? 560 : m >= 5 ? 380 : 280;

    // 1. 字數貼合度 (25分)
    let sLen = 0;
    if (chars >= tgtMin && chars <= tgtMax) sLen = 25;
    else if (chars >= tgtMin * 0.75 && chars <= tgtMax * 1.2) sLen = 19;
    else if (chars >= tgtMin * 0.5) sLen = 13;
    else if (chars >= 40) sLen = 7;

    // 2. 段落架構 (15分)
    const paras = clean.split(/\n+/).map(x => x.trim()).filter(Boolean);
    const minParas = isP2 ? 4 : isLongP1 ? 3 : 1;
    let sPara = paras.length >= minParas ? 15 : paras.length >= Math.max(1, minParas - 1) ? 10 : 5;

    // 3. 具體史實與年份密度 (25分)
    const years = clean.match(/(?:18|19|20)\d{2}/g) || [];
    const quotes = clean.match(/《[^》]+》|「[^」]+」|資料\s*[A-HＡ-Ｈ]/g) || [];
    const factHits = new Set([...years, ...quotes]).size;
    const targetFacts = isP2 ? 6 : isLongP1 ? 4 : 2;
    const sFact = Math.min(25, Math.round((factHits / targetFacts) * 25));

    // 4. 因果解釋與推論用詞 (20分)
    const expHits = (clean.match(/因為|由於|導致|促使|引發|反映|顯示|說明|意味|從而|可見|因此|故此|藉此|推動/g) || []).length;
    const targetExp = isP2 ? 6 : isLongP1 ? 4 : 2;
    const sExp = Math.min(20, Math.round((expHits / targetExp) * 20));

    // 5. 比較／駁論／衡量訊號 (15分)
    const weighHits = (clean.match(/然而|反觀|相反|相比|比較|儘管|雖然|不過|但是|局限|不足|更重要|主要|程度/g) || []).length;
    const targetWeigh = isP2 ? 4 : isLongP1 ? 2 : 1;
    const sWeigh = Math.min(15, Math.round((weighHits / targetWeigh) * 15));

    const total = sLen + sPara + sFact + sExp + sWeigh;
    const tips = [];
    if (sLen < 20) tips.push(chars < tgtMin ? `字數偏少（目前 ${chars} 字，建議達 ${tgtMin}–${tgtMax} 字）` : `字數偏長（目前 ${chars} 字，實戰請控制於 ${tgtMax} 字內）`);
    if (sPara < 15) tips.push(`建議分段更清晰（${isP2 ? '引言＋3至4段正文＋結論' : '按論點或資料清晰分段'}）`);
    if (sFact < 18) tips.push('建議補上更多精準年份、條約／事件名稱或資料引述');
    if (sExp < 15) tips.push('解釋連接詞偏少，記得用「這反映／促使／導致……因為……」說明史實如何支持論點');
    if (sWeigh < 10) tips.push('缺少正反比較或衡量轉折（如「然而、相比、局限」），建議加強多角度評估');
    if (!tips.length) tips.push('結構完整、史實與解釋平衡，已具備高分考場作答雛形！');

    return {
      total, chars,
      dims: [
        { label: '字數區間', score: sLen, max: 25 },
        { label: '段落架構', score: sPara, max: 15 },
        { label: '史實年份', score: sFact, max: 25 },
        { label: '因果解釋', score: sExp, max: 20 },
        { label: '比較衡量', score: sWeigh, max: 15 }
      ],
      feedback: tips.join('；')
    };
  }

  let lastAutoCheck = {}; // { [questionId]: { result, syncStatus } }

  function enhanceWriteAutoSubmit() {
    if (typeof view === 'undefined' || view !== 'detail' || typeof detailTab === 'undefined' || detailTab !== 'write') return;
    const r = (typeof R !== 'undefined' && typeof selected !== 'undefined') ? R.find(x => x.id === selected) : null;
    if (!r) return;

    const draft = document.getElementById('draft');
    if (!draft) return;

    if (!document.getElementById('dpAutoSubmitWrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'dpAutoSubmitWrap';
      wrap.style.margin = '12px 0 6px';
      wrap.innerHTML = `<div class="actions" style="margin:0">
        <button type="button" class="primary" data-dp-submit-draft="1">✓ 自動結構體檢並提交紀錄</button>
        <span class="small muted">即時計分（100分結構指標）並同步至個人作答紀錄與教師後台</span>
      </div><div id="dpAutoCheckResult"></div>`;
      const meter = document.getElementById('apDraftMeter') || document.getElementById('wordCount');
      if (meter) meter.insertAdjacentElement('afterend', wrap);
    }

    const resBox = document.getElementById('dpAutoCheckResult');
    const saved = lastAutoCheck[r.id];
    if (resBox && saved) {
      const ev = saved.result;
      resBox.innerHTML = `<section class="dp-auto-check" role="status">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
          <strong style="font-size:16px;color:#145d4d">自動結構體檢得分：${ev.total} / 100</strong>
          <span class="tag ${saved.syncStatus === 'cloud' ? 'teal' : ''}">${saved.syncStatus === 'cloud' ? '✓ 已提交並同步至雲端紀錄' : '已儲存於本機紀錄'}</span>
        </div>
        <div class="dp-check-grid">
          ${ev.dims.map(d => `<div class="dp-check-cell"><b>${d.score}/${d.max}</b><small>${d.label}</small></div>`).join('')}
        </div>
        <p style="margin:6px 0 0;font-size:13.5px"><b>即時改善建議：</b>${safeEsc(ev.feedback)}</p>
      </section>`;
    }
  }

  // =========================================================================
  // 精簡化整合：首頁推廣新特訓、題庫加「命題趨勢」快捷鈕、技巧頁頂部整合頁籤
  // =========================================================================
  function enhanceStreamlinedUI() {
    if (view === 'home') {
      const revBanner = document.querySelector('.revision-release');
      if (revBanner) {
        revBanner.innerHTML = `<div>
          <span class="tag teal">全自動即時計分 · 史實 × 解釋</span>
          <h2>練準史實，寫透解釋，提交即見分數。</h2>
          <p>史實快閃配對 · 防超時限陷阱 · 敘事→解釋辨析 · 正反論據判別 · 自動記錄成績</p>
        </div>
        <button class="primary" data-nav="drill">進入互動特訓 →</button>`;
      }
    }
    if (view === 'bank') {
      const chips = document.querySelector('#app .filters .chips');
      if (chips && !chips.querySelector('[data-nav="trends"]')) {
        const btn = document.createElement('button');
        btn.dataset.nav = 'trends';
        btn.textContent = '📊 歷年命題趨勢分析 →';
        chips.appendChild(btn);
      }
    }
    if (view === 'skills' || view === 'dbq' || view === 'essay') {
      document.querySelectorAll('[data-nav]').forEach(b =>
        b.classList.toggle('active', b.dataset.nav === 'skills')
      );
    }
  }

  // =========================================================================
  // 掛載至全域 render()
  // =========================================================================
  if (typeof render === 'function') {
    const prevRender = render;
    render = function () {
      if (view === 'drill') {
        document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === 'drill'));
        const appEl = document.getElementById('app');
        if (appEl) appEl.innerHTML = dpActive ? renderActiveDrill() : renderDrillHome();
      } else if (view === 'records' || view === 'practice') {
        document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === 'records'));
        const appEl = document.getElementById('app');
        if (appEl) appEl.innerHTML = renderRecordsPage();
      } else {
        prevRender();
        enhanceStreamlinedUI();
        enhanceWriteAutoSubmit();
      }
    };
  }

  // 事件代理
  document.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;

    if (d.dpTopic) {
      dpTopic = d.dpTopic;
      render();
      return;
    }
    if (d.dpStart) {
      startDrill(d.dpStart);
      return;
    }
    if (d.dpExit) {
      dpActive = null;
      render();
      return;
    }
    if (d.dpPick !== undefined && dpActive && !dpActive.submitted) {
      dpActive.answers[Number(d.dpPick)] = Number(d.dpChoice);
      render();
      return;
    }
    if (d.dpSortMove !== undefined && dpActive && dpActive.mode === 'sort' && !dpActive.submitted) {
      const i = Number(d.dpSortMove);
      const j = i + Number(d.dpSortDir);
      if (j >= 0 && j < dpActive.items.length) {
        [dpActive.items[i], dpActive.items[j]] = [dpActive.items[j], dpActive.items[i]];
        render();
      }
      return;
    }
    if (d.dpSubmit) {
      submitActiveDrill();
      return;
    }
    if (d.dpRectab) {
      dpRecTab = d.dpRectab;
      render();
      return;
    }
    if (d.dpSync) {
      syncCloudRecords(true);
      return;
    }
    if (d.dpRetryTopic) {
      dpTopic = d.dpRetryTopic;
      dpActive = null;
      if (typeof go === 'function') go('drill');
      return;
    }
    if (d.dpDelWrong) {
      removeMasteredQuestion(d.dpDelWrong);
      if (typeof toast === 'function') toast('已從錯題簿移出該題。');
      render();
      return;
    }
    if (d.dpLaunchWrong) {
      if (typeof go === 'function') go('drill');
      startWrongBankRetry();
      return;
    }
    if (d.dpSubmitDraft) {
      const r = (typeof R !== 'undefined' && typeof selected !== 'undefined') ? R.find(x => x.id === selected) : null;
      const draft = document.getElementById('draft');
      if (!r || !draft) return;
      const text = draft.value.trim();
      if (text.replace(/\s+/g, '').length < 30) {
        if (typeof toast === 'function') toast('請先寫下至少 30 字作答內容再進行自動結構體檢與提交。');
        return;
      }
      const ev = evaluateDraftStructure(r, text);
      b.disabled = true;
      b.textContent = '正在體檢並提交…';
      const st = await recordWrittenSubmission({
        questionId: r.id,
        questionTitle: `${r.year} 卷${r.paper === 1 ? '一' : '二'} Q${r.q}：${String(r.title || '').slice(0, 70)}`,
        wordCount: ev.chars,
        autoScore: ev.total,
        durationSec: 0,
        answerText: text,
        autoFeedback: ev.feedback
      });
      lastAutoCheck[r.id] = { result: ev, syncStatus: st };
      b.disabled = false;
      b.textContent = '✓ 自動結構體檢並提交紀錄';
      enhanceWriteAutoSubmit();
      if (window.HLHub && typeof window.HLHub.refreshAssignments === 'function') {
        window.HLHub.refreshAssignments();
      }
      if (typeof toast === 'function') {
        toast(`體檢得分 ${ev.total}/100！${st === 'cloud' ? '已自動提交至雲端紀錄' : '已儲存至本機紀錄'}`);
      }
    }
  });

  // 供學習首頁儀表板 (hub-pro.js) 呼叫的公開接口
  window.HLDrill = {
    launch(mode, topic) {
      dpTopic = (topic && TOPIC_NAMES[topic]) ? topic : 'all';
      dpActive = null;
      if (typeof go === 'function') go('drill');
      startDrill(mode || 'facts');
    },
    launchWrongBank() {
      dpActive = null;
      if (typeof go === 'function') go('drill');
      startWrongBankRetry();
    },
    getSummary() {
      const recs = mergedRecords();
      const qs = recs.quizzes;
      const subs = recs.submissions;
      const wrongCount = loadWrongBank().length;
      const avgPct = qs.length ? Math.round(qs.reduce((s, r) => s + Number(r.pct || 0), 0) / qs.length) : null;
      const tMap = {};
      for (const q of qs) {
        const k = q.topic || 'all';
        if (k === 'all') continue;
        if (!tMap[k]) tMap[k] = { sum: 0, cnt: 0 };
        tMap[k].sum += Number(q.pct || 0);
        tMap[k].cnt += 1;
      }
      const tList = Object.entries(tMap)
        .map(([topic, v]) => ({ topic, avg: Math.round(v.sum / v.cnt), cnt: v.cnt }))
        .sort((a, b) => a.avg - b.avg);
      return {
        quizCount: qs.length,
        avgPct,
        wrongCount,
        weakestTopic: tList.length ? tList[0] : null,
        subCount: subs.length
      };
    },
    recordExternalQuiz: function (entry) {
      return recordQuizResult(entry);
    },
    addWrongQuestion: function (q, mode) {
      return addWrongQuestion(q, mode);
    }
  };

  // 登入／登出同步處理
  window.addEventListener('hl-unlocked', () => {
    cloudRecords = null;
  });
  window.addEventListener('hl-locked', () => {
    cloudRecords = null;
    dpActive = null;
  });
})();
