// ==================== 动漫画风鲸鱼娘 SVG 立绘 & Canvas 卡通渲染 ====================
const Art = (() => {
  function getSkin(skinId) {
    return SKINS.find(s => s.id === skinId) || SKINS[0];
  }

  // 生成高清桌面宠物风·超萌二头身 Q 版鲸鱼娘全身立绘（支持 4 种皮肤 + 5 种表情）
  function renderWhalePortraitSVG(skinId = 'azure', mood = 'happy') {
    const s = getSkin(skinId);
    const uid = 'w_' + skinId + '_' + mood + '_' + Math.floor(Math.random() * 9999);

    let eyesMarkup = '';
    let mouthMarkup = '';
    let extraMarkup = '';

    const renderGlossyEye = (cx, cy, isSparkle, isWorried, isCombat) => `
      <g>
        <!-- 眼白底 -->
        <ellipse cx="${cx}" cy="${cy + 1}" rx="15" ry="15.5" fill="#ffffff"/>
        <!-- 渐变虹膜 -->
        <ellipse cx="${cx}" cy="${cy + 1.5}" rx="12.2" ry="13.5" fill="url(#${uid}_eye)"/>
        <!-- 下半月高光 -->
        <path d="M${cx - 8.5} ${cy + 5} Q${cx} ${cy + 14.5} ${cx + 8.5} ${cy + 5} Q${cx} ${cy + 9.5} ${cx - 8.5} ${cy + 5} Z" fill="${s.eyeLight}" opacity="0.95"/>
        <!-- 深邃瞳孔 -->
        <ellipse cx="${cx}" cy="${cy + 0.5}" rx="5.2" ry="6.2" fill="#18223d"/>
        ${isSparkle
          ? `<path d="M${cx} ${cy - 6} L${cx + 2.4} ${cy - 0.5} L${cx + 8} ${cy + 1.8} L${cx + 2.4} ${cy + 4} L${cx} ${cy + 9.5} L${cx - 2.4} ${cy + 4} L${cx - 8} ${cy + 1.8} L${cx - 2.4} ${cy - 0.5} Z" fill="#ffffff"/>`
          : ''}
        <!-- 双层水灵高光 -->
        <ellipse cx="${cx - 5.2}" cy="${cy - 5.2}" rx="4.4" ry="3.8" transform="rotate(-18 ${cx - 5.2} ${cy - 5.2})" fill="#ffffff"/>
        <circle cx="${cx + 5.5}" cy="${cy + 6.8}" r="2.2" fill="#ffffff"/>
        <circle cx="${cx - 7.5}" cy="${cy + 3.2}" r="1.4" fill="#ffffff" opacity="0.9"/>
        <!-- 浓密上睫毛弧线 -->
        <path d="M${cx - 16.5} ${cy - 1} C${cx - 14} ${cy - 17}, ${cx + 14} ${cy - 17}, ${cx + 16.5} ${cy - 1} C${cx + 12} ${cy - 11.5}, ${cx - 12} ${cy - 11.5}, ${cx - 16.5} ${cy - 1} Z"
              fill="#2b1e24"/>
        <!-- 眼角翘睫毛 -->
        <path d="M${cx + (cx < 110 ? -15 : 15)} ${cy - 3} L${cx + (cx < 110 ? -18.5 : 18.5)} ${cy - 6.5}" stroke="#2b1e24" stroke-width="2.6" stroke-linecap="round"/>
        ${isWorried
          ? `<path d="M${cx - 9} ${cy - 17} L${cx + 9} ${cy - (cx < 110 ? 21 : 13)}" stroke="#2b1e24" stroke-width="2.6" stroke-linecap="round"/>`
          : isCombat
            ? `<path d="M${cx - 11} ${cy - (cx < 110 ? 18 : 13)} L${cx + 11} ${cy - (cx < 110 ? 13 : 18)}" stroke="#2b1e24" stroke-width="3" stroke-linecap="round"/>`
            : ''}
      </g>
    `;

    if (mood === 'sparkle') {
      eyesMarkup = renderGlossyEye(84, 114, true, false, false) + renderGlossyEye(136, 114, true, false, false);
      mouthMarkup = `
        <path d="M101 124 Q110 140 119 124 Q110 126.5 101 124 Z" fill="#e86f7c" stroke="#2b1e24" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M104.5 131 Q110 136 115.5 131" fill="#ffb3be"/>
      `;
      extraMarkup = `
        <g fill="#fde047" stroke="#f59e0b" stroke-width="1.3">
          <path d="M24 58 L27 66 L35 69 L27 72 L24 80 L21 72 L13 69 L21 66 Z"/>
          <path d="M196 46 L198.5 52 L205 54.5 L198.5 57 L196 63 L193.5 57 L187 54.5 L193.5 52 Z"/>
        </g>
      `;
    } else if (mood === 'cheer') {
      eyesMarkup = `
        <path d="M70 116 Q84 99 98 116" fill="none" stroke="#2b1e24" stroke-width="5" stroke-linecap="round"/>
        <path d="M122 116 Q136 99 150 116" fill="none" stroke="#2b1e24" stroke-width="5" stroke-linecap="round"/>
      `;
      mouthMarkup = `
        <path d="M101 124 Q110 139 119 124 Q110 126 101 124 Z" fill="#e86f7c" stroke="#2b1e24" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M105 131 Q110 135 115 131" fill="#ffb3be"/>
      `;
      extraMarkup = `
        <circle cx="28" cy="72" r="5" fill="#7dd3fc" opacity="0.9"/>
        <circle cx="192" cy="64" r="4.5" fill="#fde047" opacity="0.95"/>
        <path d="M180 42 L182 47 L187 49 L182 51 L180 56 L178 51 L173 49 L178 47 Z" fill="#fda4af"/>
      `;
    } else if (mood === 'worried') {
      eyesMarkup = renderGlossyEye(84, 115, false, true, false) + renderGlossyEye(136, 115, false, true, false);
      mouthMarkup = `<path d="M103 130 Q110 125 117 130" fill="none" stroke="#2b1e24" stroke-width="2.6" stroke-linecap="round"/>`;
      extraMarkup = `
        <path d="M168 92 Q175 105 168 110 Q161 105 168 92 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.6"/>
        <circle cx="72" cy="126" r="3" fill="#bae6fd" opacity="0.9"/>
        <circle cx="148" cy="126" r="3" fill="#bae6fd" opacity="0.9"/>
      `;
    } else if (mood === 'combat') {
      eyesMarkup = renderGlossyEye(84, 114, false, false, true) + renderGlossyEye(136, 114, false, false, true);
      mouthMarkup = `<path d="M103 128 Q110 133 117 127" fill="none" stroke="#2b1e24" stroke-width="2.6" stroke-linecap="round"/>`;
    } else {
      // 超萌元气默认表情（对标桌宠水灵大眼 + 甜甜小嘴）
      eyesMarkup = renderGlossyEye(84, 114, false, false, false) + renderGlossyEye(136, 114, false, false, false);
      mouthMarkup = `
        <path d="M102 124 Q110 137 118 124 Q110 126 102 124 Z" fill="#e86f7c" stroke="#2b1e24" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M105.5 130 Q110 133.5 114.5 130" fill="#ffb3be"/>
      `;
    }

    // ==================== 4 套专属主题服装 & 头饰（SVG 全身立绘） ====================
    let headwearSVG = '';
    let outfitSVG = '';

    if (s.id === 'sakura') {
      // 樱潮粉鲸：粉白波浪发带 + 樱花发卡 + 奶白粉樱水手服百褶偶像裙
      headwearSVG = `
        <path d="M44 82 C36 68, 46 52, 60 56 C62 40, 80 34, 92 42 C100 30, 120 30, 128 42 C140 34, 158 40, 160 56 C174 52, 184 68, 176 82 L164 88 C154 56, 66 56, 56 88 Z"
              fill="#fff1f5" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M56 76 Q82 54 110 56 Q138 54 164 76" fill="none" stroke="#f9a8d4" stroke-width="3" stroke-linecap="round"/>
        <!-- 标志性鲸鱼鳍耳饰 -->
        <path d="M160 96 C182 98, 200 110, 204 126 C192 132, 172 128, 156 116 Z"
              fill="${s.tail}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M160 113 Q170 119 178 117 Q186 123 197 123" fill="none" stroke="${s.tailBelly}" stroke-width="4" stroke-linecap="round"/>
        <!-- 五瓣樱花头花 -->
        <g transform="translate(164,92)">
          <circle cx="0" cy="-9" r="6.5" fill="#fbcfe8" stroke="#2b1e24" stroke-width="2.2"/>
          <circle cx="8.5" cy="-3" r="6.5" fill="#fbcfe8" stroke="#2b1e24" stroke-width="2.2"/>
          <circle cx="5.2" cy="7" r="6.5" fill="#fbcfe8" stroke="#2b1e24" stroke-width="2.2"/>
          <circle cx="-5.2" cy="7" r="6.5" fill="#fbcfe8" stroke="#2b1e24" stroke-width="2.2"/>
          <circle cx="-8.5" cy="-3" r="6.5" fill="#fbcfe8" stroke="#2b1e24" stroke-width="2.2"/>
          <circle cx="0" cy="0" r="4.2" fill="#fde047" stroke="#f59e0b" stroke-width="1.6"/>
        </g>
      `;
      outfitSVG = `
        <!-- 泡泡白水手短袖小手 -->
        <path d="M75 162 L52 146 L46 157 L68 174 Z" fill="#ffffff" stroke="#2b1e24" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M55 149 L49 158" stroke="#f472b6" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="46" cy="147" r="7.5" fill="#fff1ea" stroke="#2b1e24" stroke-width="2.8"/>
        <path d="M145 164 L164 180 L156 189 L138 176 Z" fill="#ffffff" stroke="#2b1e24" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M158 175 L151 184" stroke="#f472b6" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="162" cy="186" r="7" fill="#fff1ea" stroke="#2b1e24" stroke-width="2.8"/>

        <!-- 白袜 + 樱花粉玛丽珍小圆鞋 -->
        <rect x="83" y="196" width="21" height="24" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3.1"/>
        <rect x="116" y="196" width="21" height="24" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3.1"/>
        <path d="M83 210 H104 V216 Q93.5 222 83 216 Z" fill="#ec4899" stroke="#2b1e24" stroke-width="2.6"/>
        <path d="M116 210 H137 V216 Q126.5 222 116 216 Z" fill="#ec4899" stroke="#2b1e24" stroke-width="2.6"/>

        <!-- 奶白水手服上衣 -->
        <path d="M77 154 Q110 149 143 154 L145 186 L75 186 Z" fill="#ffffff" stroke="#2b1e24" stroke-width="3.3" stroke-linejoin="round"/>
        <!-- 蓬蓬樱花粉百褶裙 -->
        <path d="M73 182 L147 182 L156 205 Q110 212 64 205 Z" fill="#f472b6" stroke="#2b1e24" stroke-width="3.3" stroke-linejoin="round"/>
        <path d="M84 183 L80 205 M98 183 L96 207 M110 183 L110 208 M122 183 L124 207 M136 183 L140 205" stroke="#be185d" stroke-width="2" opacity="0.55"/>
        <path d="M68 199 Q110 206 152 199" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>

        <!-- 大片樱粉水手披肩领（带双道白边） -->
        <path d="M76 153 L110 175 L144 153 L148 168 L110 182 L72 168 Z" fill="#f472b6" stroke="#2b1e24" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M78 164 L110 178 L142 164" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>

        <!-- 胸口超大珊瑚红水手蝴蝶结 -->
        <g transform="translate(110,174)">
          <path d="M0 0 L-13 -7 L-11 7 Z M0 0 L13 -7 L11 7 Z" fill="#fb7185" stroke="#2b1e24" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M-2 3 L-8 16 L-1 13 Z M2 3 L8 16 L1 13 Z" fill="#fb7185" stroke="#2b1e24" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="0" cy="0" r="4" fill="#ffe4e6" stroke="#2b1e24" stroke-width="2"/>
        </g>
      `;
    } else if (s.id === 'aurora') {
      // 极光星海：星夜发带 + 发光新月头饰 + 星空魔法斗篷与极光水晶胸针
      headwearSVG = `
        <path d="M44 82 C36 68, 46 52, 60 56 C62 40, 80 34, 92 42 C100 30, 120 30, 128 42 C140 34, 158 40, 160 56 C174 52, 184 68, 176 82 L164 88 C154 56, 66 56, 56 88 Z"
              fill="#312e81" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M56 76 Q82 54 110 54 Q138 54 164 76" fill="none" stroke="#5eead4" stroke-width="3.2" stroke-linecap="round"/>
        <!-- 头顶发光金新月 -->
        <path d="M126 30 A11 11 0 1 0 137 44 A8.5 8.5 0 1 1 126 30 Z" fill="#fde047" stroke="#2b1e24" stroke-width="2"/>
        <!-- 标志性鲸鱼鳍耳饰 -->
        <path d="M160 96 C182 98, 200 110, 204 126 C192 132, 172 128, 156 116 Z"
              fill="${s.tail}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M160 113 Q170 119 178 117 Q186 123 197 123" fill="none" stroke="${s.tailBelly}" stroke-width="4" stroke-linecap="round"/>
        <!-- 极光星芒发饰 -->
        <path d="M165 81 L168 89 L176 92 L168 95 L165 103 L162 95 L154 92 L162 89 Z" fill="#5eead4" stroke="#2b1e24" stroke-width="2.2"/>
      `;
      outfitSVG = `
        <!-- 极光星纹短靴 -->
        <rect x="82" y="196" width="22" height="24" rx="9" fill="#1e1b4b" stroke="#2b1e24" stroke-width="3.2"/>
        <rect x="116" y="196" width="22" height="24" rx="9" fill="#1e1b4b" stroke="#2b1e24" stroke-width="3.2"/>
        <path d="M84 208 H102 M118 208 H136" stroke="#5eead4" stroke-width="2.6" stroke-linecap="round"/>

        <!-- 极光薄纱星辉裙底 -->
        <path d="M72 178 L148 178 L158 206 Q110 214 62 206 Z" fill="#312e81" stroke="#2b1e24" stroke-width="3.3" stroke-linejoin="round"/>
        <path d="M68 200 Q110 208 152 200" fill="none" stroke="#5eead4" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="88" cy="195" r="2.2" fill="#fde047"/>
        <circle cx="132" cy="194" r="2.2" fill="#fde047"/>

        <!-- 飘逸星穹歌姬宽袖小手 -->
        <path d="M74 160 L48 145 L44 162 L68 176 Z" fill="#3730a3" stroke="#2b1e24" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="46" cy="148" r="7.2" fill="#fff1ea" stroke="#2b1e24" stroke-width="2.8"/>
        <path d="M146 162 L166 178 L156 192 L138 177 Z" fill="#3730a3" stroke="#2b1e24" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="163" cy="186" r="7" fill="#fff1ea" stroke="#2b1e24" stroke-width="2.8"/>

        <!-- 星空魔法披肩斗篷（带金色波浪星边） -->
        <path d="M72 153 Q110 147 148 153 L160 184 Q134 194 110 186 Q86 194 60 184 Z"
              fill="#1e1b4b" stroke="#2b1e24" stroke-width="3.3" stroke-linejoin="round"/>
        <path d="M64 180 Q86 189 110 181 Q134 189 156 180" fill="none" stroke="#fde047" stroke-width="2.8" stroke-linecap="round"/>
        <!-- 斗篷星光纹 -->
        <path d="M84 169 L86 173 L90 175 L86 177 L84 181 L82 177 L78 175 L82 173 Z" fill="#5eead4"/>
        <path d="M136 169 L138 173 L142 175 L138 177 L136 181 L134 177 L130 175 L134 173 Z" fill="#5eead4"/>
        <!-- 菱形极光星晶胸针 -->
        <path d="M110 156 L119 167 L110 178 L101 167 Z" fill="#2dd4bf" stroke="#fde047" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M110 160 L114 167 L110 173 L106 167 Z" fill="#ecfeff"/>
      `;
    } else if (s.id === 'royal') {
      // 鎏金皇家女仆：迷你鎏金王冠 + 黑丝绒鎏金洛丽塔蓬蓬礼裙 + 白蕾丝心形围裙
      headwearSVG = `
        <path d="M44 82 C36 68, 46 52, 60 56 C62 40, 80 34, 92 42 C100 30, 120 30, 128 42 C140 34, 158 40, 160 56 C174 52, 184 68, 176 82 L164 88 C154 56, 66 56, 56 88 Z"
              fill="#ffffff" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M56 76 Q110 52 164 76" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
        <!-- 标志性鲸鱼鳍耳饰 -->
        <path d="M160 96 C182 98, 200 110, 204 126 C192 132, 172 128, 156 116 Z"
              fill="${s.tail}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M160 113 Q170 119 178 117 Q186 123 197 123" fill="none" stroke="${s.tailBelly}" stroke-width="4" stroke-linecap="round"/>
        <!-- 绯红金边缎带结 -->
        <g transform="translate(164,93) rotate(14)">
          <path d="M0 0 C-8 -11, -18 -8, -14 3 C-10 10, -4 6, 0 2 Z" fill="#dc2626" stroke="#2b1e24" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M0 0 C8 -11, 18 -8, 14 3 C10 10, 4 6, 0 2 Z" fill="#dc2626" stroke="#2b1e24" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="0" cy="1" r="4.6" fill="#fde047" stroke="#2b1e24" stroke-width="2.2"/>
        </g>
        <!-- 头顶迷你鎏金小王冠 -->
        <g transform="translate(128,36) rotate(14)">
          <path d="M-16 8 L-18 -8 L-7 1 L0 -12 L7 1 L18 -8 L16 8 Z" fill="#fbbf24" stroke="#2b1e24" stroke-width="2.6" stroke-linejoin="round"/>
          <circle cx="0" cy="1" r="3" fill="#ef4444"/>
          <circle cx="-10" cy="3" r="2" fill="#fef08a"/>
          <circle cx="10" cy="3" r="2" fill="#fef08a"/>
        </g>
      `;
      outfitSVG = `
        <!-- 泡泡灯笼袖小手 -->
        <ellipse cx="64" cy="160" rx="13" ry="11" fill="#18181b" stroke="#2b1e24" stroke-width="3.1"/>
        <path d="M62 156 L47 146 L44 156 L58 166 Z" fill="#ffffff" stroke="#2b1e24" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="45" cy="147" r="7.2" fill="#fff1ea" stroke="#2b1e24" stroke-width="2.8"/>
        <ellipse cx="154" cy="166" rx="12" ry="10.5" fill="#18181b" stroke="#2b1e24" stroke-width="3.1"/>
        <circle cx="163" cy="184" r="7" fill="#fff1ea" stroke="#2b1e24" stroke-width="2.8"/>

        <!-- 白袜 + 黑漆皮鎏金扣小鞋 -->
        <rect x="83" y="196" width="21" height="24" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3.1"/>
        <rect x="116" y="196" width="21" height="24" rx="9" fill="#ffffff" stroke="#2b1e24" stroke-width="3.1"/>
        <path d="M83 210 H104 V217 Q93.5 222 83 217 Z" fill="#18181b" stroke="#2b1e24" stroke-width="2.6"/>
        <path d="M116 210 H137 V217 Q126.5 222 116 217 Z" fill="#18181b" stroke="#2b1e24" stroke-width="2.6"/>
        <circle cx="93.5" cy="213" r="2.2" fill="#fbbf24"/>
        <circle cx="126.5" cy="213" r="2.2" fill="#fbbf24"/>

        <!-- 黑丝绒鎏金洛丽塔蓬蓬大裙摆 -->
        <path d="M74 154 Q110 148 146 154 L162 204 Q110 216 58 204 Z"
              fill="#18181b" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <!-- 鎏金花边裙底 -->
        <path d="M62 199 Q74 208 86 201 Q98 210 110 202 Q122 210 134 201 Q146 208 158 199"
              fill="none" stroke="#fbbf24" stroke-width="3.4" stroke-linecap="round"/>

        <!-- 洁白宫廷花边女仆围裙 -->
        <path d="M88 158 L132 158 L140 202 Q110 210 80 202 Z" fill="#ffffff" stroke="#2b1e24" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M84 196 Q97 204 110 198 Q123 204 136 196" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/>

        <!-- 胸口绯红红宝石大蝴蝶结 -->
        <g transform="translate(110,164)">
          <path d="M0 0 L-14 -7 L-11 7 Z M0 0 L14 -7 L11 7 Z" fill="#dc2626" stroke="#2b1e24" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="0" cy="0" r="4.5" fill="#fbbf24" stroke="#2b1e24" stroke-width="2"/>
          <circle cx="0" cy="0" r="2.1" fill="#ef4444"/>
        </g>
      `;
    } else {
      // 深海汐鲸（经典执事女仆小西装）
      headwearSVG = `
        <path d="M44 82 C36 68, 46 52, 60 56 C62 40, 80 34, 92 42 C100 30, 120 30, 128 42 C140 34, 158 40, 160 56 C174 52, 184 68, 176 82 L164 88 C154 56, 66 56, 56 88 Z"
              fill="#ffffff" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M56 76 Q66 64 76 68 M84 58 Q96 48 106 54 M114 54 Q124 48 136 58 M144 68 Q154 64 164 76"
              fill="none" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round"/>
        <!-- 标志性鲸鱼鳍耳饰 -->
        <path d="M160 96 C182 98, 200 110, 204 126 C192 132, 172 128, 156 116 Z"
              fill="${s.tail}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M160 113 Q170 119 178 117 Q186 123 197 123" fill="none" stroke="${s.tailBelly}" stroke-width="4" stroke-linecap="round"/>
        <!-- 浅蓝蝴蝶结 -->
        <g transform="translate(164,93) rotate(14)">
          <path d="M0 0 C-8 -11, -18 -8, -14 3 C-10 10, -4 6, 0 2 Z" fill="${s.ribbon}" stroke="#2b1e24" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M0 0 C8 -11, 18 -8, 14 3 C10 10, 4 6, 0 2 Z" fill="${s.ribbon}" stroke="#2b1e24" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="0" cy="1" r="4.6" fill="#e0f2fe" stroke="#2b1e24" stroke-width="2.3"/>
        </g>
      `;
      outfitSVG = `
        <path d="M74 162 L52 146 L46 156 L68 174 Z" fill="${s.coat}" stroke="#2b1e24" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="46" cy="147" r="7.5" fill="#fff1ea" stroke="#2b1e24" stroke-width="2.8"/>
        <path d="M146 164 L164 180 L156 189 L138 176 Z" fill="${s.coat}" stroke="#2b1e24" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="162" cy="186" r="7" fill="#fff1ea" stroke="#2b1e24" stroke-width="2.8"/>

        <rect x="81" y="196" width="23" height="24" rx="10" fill="#232734" stroke="#2b1e24" stroke-width="3.2"/>
        <rect x="116" y="196" width="23" height="24" rx="10" fill="#232734" stroke="#2b1e24" stroke-width="3.2"/>
        <path d="M84 214 L101 214 M119 214 L136 214" stroke="#475569" stroke-width="2" stroke-linecap="round"/>

        <path d="M76 154 Q110 148 144 154 L148 202 Q110 208 72 202 Z"
              fill="${s.coat}" stroke="#2b1e24" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M80 153 Q95 170 110 162 Q125 170 140 153 L134 166 Q122 175 110 169 Q98 175 86 166 Z"
              fill="#ffffff" stroke="#2b1e24" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M110 161 L104 181 L110 189 L116 181 Z" fill="${s.ribbon}" stroke="#2b1e24" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="109" cy="194" r="2.6" fill="#fde047"/>
        <circle cx="109" cy="201" r="2.2" fill="#fde047"/>
      `;
    }

    return `<svg viewBox="0 0 220 228" xmlns="http://www.w3.org/2000/svg" class="whale-svg">
      <defs>
        <linearGradient id="${uid}_hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${s.hairDark}"/>
          <stop offset="48%" stop-color="${s.hairMain}"/>
          <stop offset="100%" stop-color="${s.hairLight}"/>
        </linearGradient>
        <linearGradient id="${uid}_eye" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${s.hairDark}"/>
          <stop offset="52%" stop-color="${s.eyeMain}"/>
          <stop offset="100%" stop-color="${s.eyeLight}"/>
        </linearGradient>
        <radialGradient id="${uid}_blush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff8da1" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#ff8da1" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <!-- 摇摆胖乎乎鲸鱼大尾巴 -->
      <g class="svg-tail-wag">
        <path d="M132 196 C174 198, 198 184, 200 158 C210 150, 217 157, 211 172 C207 180, 196 184, 192 187 C202 194, 202 206, 190 208 C178 210, 166 202, 156 208 C142 215, 128 210, 124 202 Z"
              fill="${s.tail}" stroke="#2b1e24" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M138 202 C164 202, 182 192, 192 178" fill="none" stroke="${s.tailBelly}" stroke-width="4.5" stroke-linecap="round" opacity="0.88"/>
      </g>

      <!-- 蓬松海浪卷后发（左右自然向外俏皮卷翘） -->
      <path d="M46 96 C24 128, 14 166, 22 182 C28 192, 42 186, 48 176 C44 190, 52 200, 66 196 C78 192, 82 182, 88 184 L132 184 C138 182, 146 194, 160 194 C174 194, 180 180, 174 170 C184 176, 198 174, 198 158 C198 140, 186 116, 172 96 Z"
            fill="url(#${uid}_hair)" stroke="#2b1e24" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- 卷发内侧发丝层次 -->
      <path d="M36 168 Q46 154 54 168" fill="none" stroke="${s.hairDark}" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>
      <path d="M168 166 Q178 152 186 162" fill="none" stroke="${s.hairDark}" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>

      <!-- 专属主题头饰 + 鲸鱼鳍耳饰 -->
      ${headwearSVG}

      <!-- 专属主题服装（水手裙 / 星穹斗篷 / 宫廷洛丽塔 / 经典执事装） -->
      ${outfitSVG}

      <!-- 软糯团子脸蛋（下颊圆鼓鼓最萌！） -->
      <path d="M56 104 C56 68, 164 68, 164 104 C166 136, 146 158, 110 158 C74 158, 54 136, 56 104 Z"
            fill="#fff2eb" stroke="#2b1e24" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- 软萌腮红 + 日漫斜线 /// -->
      <ellipse cx="72" cy="129" rx="13" ry="7.5" fill="url(#${uid}_blush)"/>
      <ellipse cx="148" cy="129" rx="13" ry="7.5" fill="url(#${uid}_blush)"/>
      <g stroke="#f472b6" stroke-width="1.6" stroke-linecap="round" opacity="0.65">
        <line x1="65" y1="131" x2="67.5" y2="126"/>
        <line x1="70" y1="131.5" x2="72.5" y2="126.5"/>
        <line x1="75" y1="131" x2="77.5" y2="126"/>
        <line x1="143" y1="131" x2="145.5" y2="126"/>
        <line x1="148" y1="131.5" x2="150.5" y2="126.5"/>
        <line x1="153" y1="131" x2="155.5" y2="126"/>
      </g>

      <!-- 大眼睛和小嘴巴 -->
      ${eyesMarkup}
      ${mouthMarkup}

      <!-- 饱满蓬松前刘海 + 修饰脸颊鬓角 -->
      <path d="M51 112 C48 64, 76 48, 110 48 C144 48, 172 64, 169 112 C164 128, 158 140, 151 144 C156 124, 156 104, 150 96 C144 106, 138 112, 133 102 C127 92, 121 90, 116 106 C112 96, 108 96, 104 108 C98 90, 91 92, 85 104 C80 112, 74 106, 69 96 C64 104, 64 124, 69 144 C62 140, 56 128, 51 112 Z"
            fill="url(#${uid}_hair)" stroke="#2b1e24" stroke-width="3.5" stroke-linejoin="round"/>
      <!-- 亮晶晶天使光环高光 -->
      <path d="M78 72 Q94 63 106 70" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity="0.58"/>
      <path d="M116 69 Q128 65 140 73" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" opacity="0.52"/>
      <!-- 标志性大弯弯呆毛 -->
      <path d="M108 49 C104 20, 74 12, 62 28 C78 21, 95 28, 100 49 Z"
            fill="${s.hairMain}" stroke="#2b1e24" stroke-width="3.2" stroke-linejoin="round"/>

      ${extraMarkup}
    </svg>`;
  }

  // ==================== Canvas 2D 卡通赛璐璐绘制工具 ====================
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // 主角：超萌二头身桌面宠物风 Q 版鲸鱼娘特工
  function drawChibiWhalePlayer(ctx, p, skinId, time) {
    const s = getSkin(skinId);
    const moving = Math.hypot(p.vx, p.vy) > 15;
    const bob = moving ? Math.sin(time * 16) * 2.8 : Math.sin(time * 3.8) * 1.4;
    const tailWag = Math.sin(time * (moving ? 15 : 5.5)) * 0.36;
    const facingLeft = Math.cos(p.angle) < -0.15;
    const ink = '#2b1e24';

    ctx.save();
    ctx.translate(p.x, p.y);

    // 底部软阴影
    ctx.fillStyle = 'rgba(24, 34, 61, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 19, 21, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 护盾淡蓝泡泡光环
    if (p.shield > 0) {
      ctx.save();
      ctx.strokeStyle = s.skillColor;
      ctx.globalAlpha = 0.30 + Math.sin(time * 6) * 0.1;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, -2, 31, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (p.dashTimer > 0) ctx.globalAlpha = 0.84;

    // 胖乎乎摇摆鲸鱼大尾巴（带浅色鱼腹条纹）
    ctx.save();
    const tailBaseAngle = p.angle + Math.PI + tailWag;
    ctx.rotate(tailBaseAngle);
    ctx.fillStyle = s.tail;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.quadraticCurveTo(22, -8, 32, -13);
    ctx.quadraticCurveTo(39, -7, 30, 0);
    ctx.quadraticCurveTo(39, 7, 32, 13);
    ctx.quadraticCurveTo(22, 8, 8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = s.tailBelly;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(11, 2);
    ctx.quadraticCurveTo(20, 2, 26, 0);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(0, bob);

    // 蓬松向外卷翘的蓝青渐变波浪长发
    const hairGrad = ctx.createLinearGradient(0, -28, 0, 18);
    hairGrad.addColorStop(0, s.hairDark);
    hairGrad.addColorStop(0.5, s.hairMain);
    hairGrad.addColorStop(1, s.hairLight);

    const hairSway = moving ? Math.sin(time * 16) * 2.2 : Math.sin(time * 3.5) * 0.8;
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.7;
    ctx.beginPath();
    ctx.moveTo(-18, -8);
    ctx.bezierCurveTo(-28 - hairSway, 4, -26 - hairSway, 17, -15, 18);
    ctx.quadraticCurveTo(-8, 15, -6, 17);
    ctx.lineTo(6, 17);
    ctx.quadraticCurveTo(8, 15, 15, 18);
    ctx.bezierCurveTo(26 + hairSway, 17, 28 + hairSway, 4, 18, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 迷你二头身小脚丫（哒哒哒小碎步，鞋子随服装变化！）
    const stepL = moving ? Math.sin(time * 16) * 3.4 : 0;
    const stepR = moving ? -Math.sin(time * 16) * 3.4 : 0;
    ctx.fillStyle = s.id === 'sakura' ? '#ec4899' : s.id === 'aurora' ? '#1e1b4b' : '#232734';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-5.5, 16 + stepL * 0.45, 4.4, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(5.5, 16 + stepR * 0.45, 4.4, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // ==================== 4 套专属局内服装渲染 ====================
    if (s.id === 'sakura') {
      // 樱潮粉鲸：奶白水手上衣 + 樱花粉百褶裙 + 大红蝴蝶结
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(-11, 8);
      ctx.lineTo(11, 8);
      ctx.lineTo(14.5, 16.5);
      ctx.quadraticCurveTo(0, 19, -14.5, 16.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12.5, 14.5); ctx.quadraticCurveTo(0, 16.8, 12.5, 14.5);
      ctx.stroke();

      // 水手白上衣与粉水手领
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -10.5, 2.5, 21, 7.5, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(-9.5, 3);
      ctx.lineTo(0, 8.5);
      ctx.lineTo(9.5, 3);
      ctx.closePath();
      ctx.fill();
      // 珊瑚红大蝴蝶结
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(-2.6, 8, 2.5, 0, Math.PI * 2);
      ctx.arc(2.6, 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.id === 'aurora') {
      // 极光星海：星空渐变披肩斗篷 + 金色波浪边 + 薄荷星晶胸针
      ctx.fillStyle = '#312e81';
      ctx.beginPath();
      ctx.moveTo(-11, 8);
      ctx.lineTo(11, 8);
      ctx.lineTo(14.5, 16.5);
      ctx.quadraticCurveTo(0, 19, -14.5, 16.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 飘逸星空斗篷
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(-11, 2.5);
      ctx.lineTo(11, 2.5);
      ctx.lineTo(15.5, 12);
      ctx.quadraticCurveTo(0, 15, -15.5, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-13.5, 11.2); ctx.quadraticCurveTo(0, 14, 13.5, 11.2);
      ctx.stroke();
      // 发光菱形极光宝石
      ctx.fillStyle = '#2dd4bf';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, 3.5); ctx.lineTo(3.4, 7.2); ctx.lineTo(0, 11); ctx.lineTo(-3.4, 7.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (s.id === 'royal') {
      // 鎏金皇家女仆：黑丝绒鎏金蓬蓬洛丽塔裙 + 白色蕾丝围裙 + 绯红宝石结
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(-11.5, 3);
      ctx.lineTo(11.5, 3);
      ctx.lineTo(16, 16.5);
      ctx.quadraticCurveTo(0, 20, -16, 16.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 鎏金裙摆边
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-14.5, 15.2); ctx.quadraticCurveTo(0, 18.4, 14.5, 15.2);
      ctx.stroke();
      // 洁白宫廷女仆围裙
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-6, 4.5);
      ctx.lineTo(6, 4.5);
      ctx.lineTo(8.5, 15.5);
      ctx.quadraticCurveTo(0, 17.5, -8.5, 15.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 绯红金心蝴蝶结
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(-2.6, 6.2, 2.3, 0, Math.PI * 2);
      ctx.arc(2.6, 6.2, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, 6.2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 经典深海汐鲸：深蓝蕾丝领小西装 + 蓝领带
      ctx.fillStyle = s.coat;
      roundRect(ctx, -11, 3, 22, 12.5, 5.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-8.5, 4);
      ctx.quadraticCurveTo(-3, 9.5, 0, 7.5);
      ctx.quadraticCurveTo(3, 9.5, 8.5, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = s.ribbon;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(-2.4, 11.5);
      ctx.lineTo(0, 13.5);
      ctx.lineTo(2.4, 11.5);
      ctx.closePath();
      ctx.fill();
    }

    // 专属发带（随服装主题配色变化）
    ctx.fillStyle = s.id === 'aurora' ? '#312e81' : s.id === 'sakura' ? '#fff1f5' : '#ffffff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    for (let i = -2; i <= 2; i++) {
      const a = -Math.PI / 2 + i * 0.36;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 16.5, -11.5 + Math.sin(a) * 15.5, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 标志性鲸鱼鳍耳饰 + 主题发饰（樱花/星芒/蝴蝶结）
    const finDir = facingLeft ? -1 : 1;
    ctx.fillStyle = s.tail;
    ctx.beginPath();
    ctx.moveTo(finDir * 15, -14);
    ctx.quadraticCurveTo(finDir * 27, -12, finDir * 28, -5);
    ctx.quadraticCurveTo(finDir * 21, -2.5, finDir * 14, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (s.id === 'sakura') {
      // 五瓣小樱花头饰
      ctx.fillStyle = '#fbcfe8';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(finDir * 14 + Math.cos(a) * 3.2, -16.5 + Math.sin(a) * 3.2, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(finDir * 14, -16.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.id === 'aurora') {
      // 极光星芒发饰 + 头顶金新月
      ctx.fillStyle = '#5eead4';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(finDir * 14, -22); ctx.lineTo(finDir * 16, -18); ctx.lineTo(finDir * 19, -16.5);
      ctx.lineTo(finDir * 16, -15); ctx.lineTo(finDir * 14, -11); ctx.lineTo(finDir * 12, -15);
      ctx.lineTo(finDir * 9, -16.5); ctx.lineTo(finDir * 12, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = s.ribbon;
      ctx.beginPath();
      ctx.ellipse(finDir * 13.5, -17, 4.6, 3.2, finDir * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 皇家皮肤专属：头顶闪亮迷你鎏金小王冠！
    if (s.id === 'royal') {
      ctx.save();
      ctx.translate(finDir * 6, -30);
      ctx.rotate(finDir * 0.22);
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6.5, 3);
      ctx.lineTo(-7.5, -4);
      ctx.lineTo(-2.8, 0);
      ctx.lineTo(0, -6);
      ctx.lineTo(2.8, 0);
      ctx.lineTo(7.5, -4);
      ctx.lineTo(6.5, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 0.2, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 超大软糯团子脸蛋（1.5头身超可爱大头！）
    ctx.fillStyle = '#fff2eb';
    ctx.beginPath();
    ctx.ellipse(0, -10.5, 18.2, 16.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 脸部随瞄准方向微偏
    const lookX = Math.cos(p.angle) * 3.0;
    const lookY = Math.sin(p.angle) * 1.5;

    // 粉嫩腮红 + 小斜杠 //
    ctx.fillStyle = 'rgba(255, 132, 162, 0.58)';
    ctx.beginPath();
    ctx.ellipse(-10.5 + lookX * 0.35, -5.2, 3.8, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(10.5 + lookX * 0.35, -5.2, 3.8, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // 水灵大眼睛（根据状态切换超萌表情！）
    const eyeOffsets = [-6.8, 6.8];
    if (p.hurtFlash > 0) {
      // 受伤俏皮 > < 眼
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-9.5 + lookX, -11.5); ctx.lineTo(-4.5 + lookX, -9); ctx.lineTo(-9.5 + lookX, -6.5);
      ctx.moveTo(9.5 + lookX, -11.5); ctx.lineTo(4.5 + lookX, -9); ctx.lineTo(9.5 + lookX, -6.5);
      ctx.stroke();
    } else if (p.joyFlash > 0) {
      // 出金/出红开心 ^ ^ 星星眼
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.3;
      ctx.lineCap = 'round';
      eyeOffsets.forEach(ex => {
        ctx.beginPath();
        ctx.arc(ex + lookX, -7.5 + lookY, 3.6, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      });
      // 头顶冒出小星星
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-18, -28 + Math.sin(time * 12) * 2, 3.5, 0, Math.PI * 2);
      ctx.arc(18, -26 - Math.sin(time * 12) * 2, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      eyeOffsets.forEach(ex => {
        const cx = ex + lookX;
        const cy = -8.6 + lookY;
        // 眼白 + 大虹膜 + 浅蓝下月牙 + 大高光
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 4.3, 4.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = s.eyeMain;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 0.3, 3.6, 4.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = s.eyeLight;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 1.9, 2.4, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18223d';
        ctx.beginPath();
        ctx.arc(cx, cy, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx - 1.5, cy - 1.7, 1.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + 1.4, cy + 1.6, 0.75, 0, Math.PI * 2);
        ctx.fill();
        // 弯弯深色上睫毛
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(cx, cy + 0.5, 4.5, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      });
    }

    // 甜甜小嘴巴
    if (p.hurtFlash > 0) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(lookX * 0.6, -2.6, 2.1, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#e86f7c';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(lookX * 0.6, -4.4, 2.5, 0.05 * Math.PI, 0.95 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 蓬松前刘海 + 可爱修饰鬓角
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -12.5, 18.2, Math.PI * 0.98, Math.PI * 2.02);
    ctx.lineTo(15.5, -8);
    ctx.lineTo(11, -15);
    ctx.lineTo(5.5, -10.5);
    ctx.lineTo(0, -16);
    ctx.lineTo(-5.5, -10.5);
    ctx.lineTo(-11, -15);
    ctx.lineTo(-15.5, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 头发天使高光点
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -22); ctx.quadraticCurveTo(-2, -24, 3, -22);
    ctx.stroke();

    // 大大弯弯呆毛
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.quadraticCurveTo(-9 + Math.sin(time * 5.5) * 2.2, -41, -16, -34);
    ctx.quadraticCurveTo(-7, -34, -2, -29);
    ctx.fillStyle = s.hairMain;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.fill();
    ctx.stroke();

    ctx.restore(); // end bob

    // ==================== 11 款专属配套卡通手持武器渲染 ====================
    const wDef = p.weapon;
    ctx.save();
    ctx.translate(0, 5 + bob * 0.45);
    ctx.rotate(p.angle);
    const kick = (p.recoil || 0) * 5;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;

    let flashX = 32;
    let flashDual = false;

    if (wDef.type === 'DUAL') {
      // 珊瑚双子手枪：左右双持粉白珊瑚小手枪！
      flashDual = true;
      flashX = 27 - kick;
      [-9, 9].forEach(oy => {
        ctx.fillStyle = '#fff1f5';
        roundRect(ctx, 10 - kick, oy - 3, 14, 6, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f472b6';
        roundRect(ctx, 12 - kick, oy - 1.8, 8, 3.4, 1.5);
        ctx.fill();
      });
    } else if (wDef.type === 'FROST') {
      // 霜鲸极寒喷射器：冰蓝液氮圆罐 + 喇叭冰晶喷嘴
      ctx.translate(10 - kick * 0.6, 0);
      flashX = 24;
      ctx.fillStyle = '#e0f2fe';
      roundRect(ctx, 0, -5, 16, 10, 4.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      roundRect(ctx, 3, -3, 9, 6, 2.5);
      ctx.fill();
      // 喇叭冻雾喷口
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(15, -3.5); ctx.lineTo(22, -6.5); ctx.lineTo(22, 6.5); ctx.lineTo(15, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (wDef.type === 'CHAIN') {
      // 水母电弧脉冲枪：发光水母穹顶 + 电磁线圈枪管
      ctx.translate(10 - kick, 0);
      flashX = 26;
      ctx.fillStyle = '#1e1b4b';
      roundRect(ctx, 0, -4, 22, 8, 3);
      ctx.fill();
      ctx.stroke();
      // 透明发光水母能量球
      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.arc(8, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ccfbf1';
      ctx.beginPath();
      ctx.arc(7, -1.5, 2, 0, Math.PI * 2);
      ctx.fill();
      // 电弧双叉口
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(21, -3.5); ctx.lineTo(26, -5);
      ctx.moveTo(21, 3.5); ctx.lineTo(26, 5);
      ctx.stroke();
    } else if (wDef.type === 'MG') {
      // 鲨齿潮汐加特林：霸气蓝鲨机匣 + 多管高速旋转炮管
      ctx.translate(9 - kick * 0.7, 0);
      flashX = 30;
      ctx.fillStyle = '#0284c7';
      roundRect(ctx, -2, -6, 14, 12, 4);
      ctx.fill();
      ctx.stroke();
      // 白色鲨齿装饰
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(2, 4); ctx.lineTo(5, 1); ctx.lineTo(8, 4); ctx.closePath();
      ctx.fill();
      // 三联旋转重炮管
      const spin = p.muzzleFlash > 0 ? Math.sin(time * 60) * 1.4 : 0;
      ctx.fillStyle = '#cbd5e1';
      [-3.4, 0, 3.4].forEach(by => {
        roundRect(ctx, 11, by - 1.4 + spin * 0.4, 17, 2.8, 1);
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = '#fbbf24';
      roundRect(ctx, 21, -4.5, 3, 9, 1);
      ctx.fill();
    } else if (wDef.type === 'BOOMERANG') {
      // 星海回旋鲸弓：优雅蓝金月牙光弓 + 发光能量弓弦
      ctx.translate(12 - kick * 0.8, 0);
      flashX = 16;
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-4, 0, 15, -Math.PI * 0.44, Math.PI * 0.44);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-4, 0, 15, -Math.PI * 0.36, Math.PI * 0.36);
      ctx.stroke();
      // 发光弓弦
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(-4 - kick, 0);
      ctx.lineTo(0, 14);
      ctx.stroke();
    } else if (wDef.type === 'TRIDENT') {
      // 深渊鲸姬圣戟：蓝金海神三叉神戟（挥刺前冲动画！）
      const thrust = (p.recoil || 0) * 9;
      ctx.translate(6 + thrust, 0);
      flashX = 35;
      // 鎏金长柄
      ctx.fillStyle = '#fbbf24';
      roundRect(ctx, -10, -2.2, 30, 4.4, 2);
      ctx.fill();
      ctx.stroke();
      // 蓝金三叉圣刃
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(18, -3);
      ctx.lineTo(24, -10); ctx.lineTo(31, -7.5); ctx.lineTo(24, -3.5);
      ctx.lineTo(36, 0);
      ctx.lineTo(24, 3.5); ctx.lineTo(31, 7.5); ctx.lineTo(24, 10);
      ctx.lineTo(18, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 戟心星渊宝石
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(20, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 经典枪械：SMG / AR / SG / SR / SPLASH
      ctx.translate(11 - kick, 0);
      const gunLen = wDef.type === 'SR' ? 30 : wDef.type === 'SPLASH' ? 25 : wDef.type === 'SG' ? 23 : 21;
      const gunH = wDef.type === 'SPLASH' ? 10.5 : wDef.type === 'SG' ? 8.5 : 7;
      flashX = gunLen + 7;
      ctx.fillStyle = '#f8fafc';
      roundRect(ctx, 0, -gunH / 2, gunLen, gunH, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = wDef.color;
      roundRect(ctx, 3, -gunH / 2 + 1.5, gunLen * 0.55, gunH - 3, 2);
      ctx.fill();

      if (wDef.type === 'SR') {
        // 狙击瞄准镜
        ctx.fillStyle = '#a855f7';
        roundRect(ctx, 5, -gunH / 2 - 4, 11, 3.5, 1.5);
        ctx.fill();
        ctx.stroke();
      } else if (wDef.type === 'SPLASH') {
        // 星光炮大炮口
        ctx.fillStyle = '#fbbf24';
        roundRect(ctx, gunLen - 5, -gunH / 2 - 1.5, 6, gunH + 3, 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // 动漫星星枪口焰
    if (p.muzzleFlash > 0) {
      const drawFlash = (fx, fy, sc = 1) => {
        ctx.fillStyle = wDef.type === 'FROST' ? '#bae6fd' : wDef.type === 'CHAIN' ? '#5eead4' : '#fef08a';
        ctx.strokeStyle = wDef.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const r = (i % 2 === 0 ? 10.5 : 4.2) * sc;
          const px = fx + Math.cos(a) * r;
          const py = fy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      if (flashDual) {
        drawFlash(flashX, -9, 0.72);
        drawFlash(flashX, 9, 0.72);
      } else {
        drawFlash(flashX, 0, wDef.type === 'TRIDENT' || wDef.type === 'SPLASH' ? 1.2 : 1);
      }
    }
    ctx.restore();

    if (p.hurtFlash > 0) {
      ctx.fillStyle = 'rgba(255, 80, 110, 0.32)';
      ctx.beginPath();
      ctx.arc(0, -3, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    if (p.reloadTimer > 0) {
      const pct = 1 - p.reloadTimer / p.weapon.reloadTime;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      roundRect(ctx, -20, -47, 40, 7, 3.5);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      roundRect(ctx, -18.5, -45.5, Math.max(2, 37 * pct), 4, 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // ==================== 卡通敌人渲染 ====================
  function drawEnemy(ctx, e, time) {
    ctx.save();
    ctx.translate(e.x, e.y);
    const bob = Math.sin(time * 9 + e.seed) * 2.2;

    // 软阴影
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, e.radius * 0.85, e.radius * 0.9, e.radius * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    // 冰霜减速视觉环（被霜鲸极寒喷射器命中时）
    if (e.slowTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#7dd3fc';
      ctx.fillStyle = 'rgba(125, 211, 252, 0.24)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Boss 二阶段狂暴猩红光环
    if (e.isBoss && e.enraged) {
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 10 + Math.sin(time * 12) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Boss 激光预警线
    if (e.isBoss && e.chargeTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(e.angle) * 520, Math.sin(e.angle) * 520);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(0, bob);
    ctx.strokeStyle = '#182442';
    ctx.lineWidth = e.isBoss ? 3.6 : 2.6;

    if (e.typeId === 'diver') {
      // 圆滚滚复古发条潜水头盔兵
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#60a5fa';
      roundRect(ctx, -13, 0, 26, 15, 6);
      ctx.fill();
      ctx.stroke();

      // 铜色潜水球头盔
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, -7, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 发光红护目镜
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(Math.cos(e.angle) * 4, -7 + Math.sin(e.angle) * 2, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = e.state === 'chase' ? '#ef4444' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(Math.cos(e.angle) * 5, -7 + Math.sin(e.angle) * 2, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // 头顶小发条天线
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(0, -28);
      ctx.stroke();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(0, -29, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (e.typeId === 'octo') {
      // Q版海盗章鱼突击手
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#a855f7';
      // 触手
      for (let i = -2; i <= 2; i++) {
        const w = Math.sin(time * 12 + i + e.seed) * 3;
        ctx.beginPath();
        ctx.arc(i * 6.5, 13 + w, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // 紫圆头
      ctx.beginPath();
      ctx.arc(0, -4, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 粉白反光
      ctx.fillStyle = '#e9d5ff';
      ctx.beginPath();
      ctx.ellipse(-6, -12, 4.5, 2.6, -0.4, 0, Math.PI * 2);
      ctx.fill();
      // 海盗眼罩与邪恶大眼
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(5, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#182442';
      ctx.beginPath();
      ctx.arc(6, -4, 2.3, 0, Math.PI * 2);
      ctx.fill();
      // 左眼黑眼罩
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-6, -4, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-16, -9);
      ctx.lineTo(14, -13);
      ctx.stroke();
    } else if (e.typeId === 'crab') {
      // 重装红壳螃蟹机甲卫士
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#f97316';
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 两个大能量钳
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#ef4444';
      ctx.beginPath();
      ctx.arc(-22, -9, 9.5, 0, Math.PI * 2);
      ctx.arc(22, -9, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 护目甲条
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, -13, -7, 26, 9, 4);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-6, -2.5, 3, 0, Math.PI * 2);
      ctx.arc(6, -2.5, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // BOSS：深渊鲸影·利维坦 MK-II
      ctx.save();
      ctx.rotate(e.angle);
      // 机械尾翼喷焰
      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.lineTo(-54 - Math.sin(time * 20) * 6, -18);
      ctx.lineTo(-44, 0);
      ctx.lineTo(-54 - Math.sin(time * 20) * 6, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 侧翼炮台
      ctx.fillStyle = '#312e81';
      roundRect(ctx, -14, -44, 24, 16, 6);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, -14, 28, 24, 16, 6);
      ctx.fill();
      ctx.stroke();

      // 巨型鲸形机甲主体
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#1e1b4b';
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 31, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 发光极光符文与赤红机械眼
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(2, 0, 18, -0.8, 0.8);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(22, -12, 5.5, 0, Math.PI * 2);
      ctx.arc(22, 12, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore(); // end bob

    // 眩晕星星环（被鲸歌技能击中时）
    if (e.stunTimer > 0) {
      for (let i = 0; i < 3; i++) {
        const a = time * 8 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 16, -e.radius - 10 + Math.sin(a) * 4, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 漫画感叹号警觉气泡
    if (e.alertBubble > 0) {
      ctx.save();
      ctx.translate(0, -e.radius - 22);
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.font = '900 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 1);
      ctx.restore();
    }

    // 血条（受伤或 Boss 时显示）
    if (e.hp < e.maxHp || e.isBoss) {
      const bw = e.isBoss ? 78 : 38;
      const bh = e.isBoss ? 8 : 5.5;
      const by = -e.radius - 16;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      roundRect(ctx, -bw / 2 - 1.5, by - 1.5, bw + 3, bh + 3, 4);
      ctx.fill();
      ctx.fillStyle = e.isBoss ? '#f43f5e' : '#fb7185';
      roundRect(ctx, -bw / 2, by, Math.max(0, bw * (e.hp / e.maxHp)), bh, 2.5);
      ctx.fill();
    }

    ctx.restore();
  }

  // ==================== 搜刮容器渲染 ====================
  function drawContainer(ctx, c, time, isNearest) {
    const def = CONTAINER_TYPES[c.type] || CONTAINER_TYPES.crate;
    const hw = def.w / 2;
    const hh = def.h / 2;
    const empty = c.items.length === 0;

    ctx.save();
    ctx.translate(c.x, c.y);

    // 底座阴影
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    roundRect(ctx, -hw + 2, -hh + 5, def.w, def.h, 8);
    ctx.fill();

    // 高亮可交互光圈
    if (isNearest && !empty) {
      const pulse = 1 + Math.sin(time * 8) * 0.08;
      ctx.save();
      ctx.scale(pulse, pulse);
      ctx.strokeStyle = c.type === 'safe' ? '#38bdf8' : '#fde047';
      ctx.lineWidth = 3.5;
      roundRect(ctx, -hw - 6, -hh - 6, def.w + 12, def.h + 12, 12);
      ctx.stroke();
      ctx.restore();
    }

    // 箱体主体
    ctx.globalAlpha = empty ? 0.55 : 1;
    ctx.fillStyle = def.color;
    ctx.strokeStyle = '#182442';
    ctx.lineWidth = 2.8;
    roundRect(ctx, -hw, -hh, def.w, def.h, 8);
    ctx.fill();
    ctx.stroke();

    // 箱盖顶面
    ctx.fillStyle = def.top;
    roundRect(ctx, -hw + 4, -hh + 4, def.w - 8, def.h * 0.48, 5);
    ctx.fill();

    // 类型专属卡通装饰
    if (c.type === 'medbox') {
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -9, -3, 18, 6, 2);
      ctx.fill();
      roundRect(ctx, -3, -9, 6, 18, 2);
      ctx.fill();
    } else if (c.type === 'safe') {
      // 蓝鲸保险柜：炫酷蓝鲸徽章 + 密码盘
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(0, 2, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = empty ? '#64748b' : '#22c55e';
      ctx.beginPath();
      ctx.arc(hw - 10, -hh + 10, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.type === 'gunbox') {
      ctx.strokeStyle = '#182442';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-hw + 8, 2);
      ctx.lineTo(hw - 8, 2);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      roundRect(ctx, -6, -2, 12, 8, 2);
      ctx.fill();
      ctx.stroke();
    } else if (c.type === 'deathbox') {
      ctx.fillStyle = '#fde047';
      roundRect(ctx, -3.5, -hh + 2, 7, def.h - 4, 2);
      ctx.fill();
      roundRect(ctx, -hw + 2, -3.5, def.w - 4, 7, 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-hw + 6, 4);
      ctx.lineTo(hw - 6, 4);
      ctx.stroke();
    }

    // 未搜刮星光闪烁提示
    if (!c.searched && !empty) {
      const sp = 0.5 + 0.5 * Math.sin(time * 5 + c.x);
      ctx.fillStyle = c.type === 'safe' ? '#38bdf8' : '#fef08a';
      ctx.globalAlpha = sp;
      ctx.beginPath();
      ctx.arc(hw - 4, -hh - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 最近箱子弹出漫画提示条
    if (isNearest && !empty) {
      ctx.globalAlpha = 1;
      const label = c.searched ? `${def.name} (继续查看)` : `按 F / 点击 搜刮 ${def.name}`;
      ctx.font = 'bold 12px "PingFang SC", "Microsoft YaHei", sans-serif';
      const tw = ctx.measureText(label).width + 18;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      roundRect(ctx, -tw / 2, -hh - 32, tw, 24, 12);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, -hh - 20);
    }

    ctx.restore();
  }

  // ==================== 鲸鱼潜艇撤离点渲染 ====================
  function drawExtractZone(ctx, zone, time, extractingRatio) {
    ctx.save();
    ctx.translate(zone.x, zone.y);

    // 声呐扩散波纹
    for (let i = 0; i < 3; i++) {
      const phase = ((time * 0.7 + i * 0.33) % 1);
      const r = zone.radius * (0.45 + phase * 0.75);
      ctx.strokeStyle = extractingRatio > 0 ? '#22c55e' : '#38bdf8';
      ctx.globalAlpha = (1 - phase) * 0.55;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 柔和撤离区底盘
    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, zone.radius);
    if (extractingRatio > 0) {
      grad.addColorStop(0, 'rgba(34, 197, 94, 0.36)');
      grad.addColorStop(1, 'rgba(34, 197, 94, 0.06)');
    } else {
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.30)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0.05)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, zone.radius, 0, Math.PI * 2);
    ctx.fill();

    // 旋转虚线圆圈
    ctx.save();
    ctx.rotate(time * 0.8);
    ctx.strokeStyle = extractingRatio > 0 ? '#4ade80' : '#7dd3fc';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, zone.radius - 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 中央可爱小鲸鱼浮标图标
    const floatY = Math.sin(time * 4) * 4;
    ctx.save();
    ctx.translate(0, floatY);
    ctx.fillStyle = extractingRatio > 0 ? '#22c55e' : '#0284c7';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 尾鳍
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(-32, -10);
    ctx.lineTo(-29, 0);
    ctx.lineTo(-32, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 潜望镜与小眼睛
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(10, -2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 撤离点名称标签
    ctx.font = 'bold 13px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.5;
    ctx.strokeText(`🐳 ${zone.name}`, 0, zone.radius + 18);
    ctx.fillText(`🐳 ${zone.name}`, 0, zone.radius + 18);

    // 正在撤离时的圆弧进度条
    if (extractingRatio > 0) {
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, zone.radius + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * extractingRatio);
      ctx.stroke();
    }

    ctx.restore();
  }

  return {
    getSkin,
    renderWhalePortraitSVG,
    roundRect,
    drawChibiWhalePlayer,
    drawEnemy,
    drawContainer,
    drawExtractZone,
  };
})();
