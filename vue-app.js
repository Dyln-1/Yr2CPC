/* ============================================================
   SOUNDCITY — Vue.js Components
   Cost Calculator + Knowledge Quiz (Sleek Minimal Design)
   ============================================================ */

const { createApp, ref, computed, watch, onMounted, onUnmounted } = Vue;

/* ===========================
   COST OF LIVING CALCULATOR
   =========================== */
createApp({
  setup() {
    const city = ref('london');
    const gigFrequency = ref(2);
    const gigPay = ref(100);
    const streamingMonthly = ref(50);
    const merchMonthly = ref(30);
    const hasJobIncome = ref(false);
    const jobIncome = ref(1000);

    const cityData = {
      london:     { name: 'London',     rent: 1750, transport: 165, food: 350, utils: 150, emoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
      manchester: { name: 'Manchester', rent: 900,  transport: 75,  food: 280, utils: 120, emoji: '🏘️' },
      birmingham: { name: 'Birmingham', rent: 850,  transport: 70,  food: 270, utils: 115, emoji: '🏙️' },
      bristol:    { name: 'Bristol',    rent: 1000, transport: 80,  food: 290, utils: 120, emoji: '🌉' },
      leeds:      { name: 'Leeds',      rent: 820,  transport: 70,  food: 260, utils: 110, emoji: '🎸' },
      glasgow:    { name: 'Glasgow',    rent: 760,  transport: 60,  food: 250, utils: 105, emoji: '🎵' },
    };

    const selectedCity = computed(() => cityData[city.value]);
    const totalExpenses = computed(() =>
      selectedCity.value.rent + selectedCity.value.transport +
      selectedCity.value.food + selectedCity.value.utils
    );
    const gigIncome = computed(() => gigFrequency.value * gigPay.value);
    const totalMusicIncome = computed(() => gigIncome.value + streamingMonthly.value + merchMonthly.value);
    const totalIncome = computed(() => totalMusicIncome.value + (hasJobIncome.value ? jobIncome.value : 0));
    const balance = computed(() => totalIncome.value - totalExpenses.value);
    const rentPercent = computed(() =>
      totalIncome.value > 0 ? Math.round((selectedCity.value.rent / totalIncome.value) * 100) : 999
    );

    const scoreData = computed(() => {
      const bal = balance.value;
      if (bal > 500) return { label: 'Sustainable ✅', color: 'var(--status-good)', emoji: '😊', bg: 'rgba(16, 185, 129, 0.08)' };
      if (bal > 100) return { label: 'Barely Making It ⚠️', color: 'var(--status-warn)', emoji: '😬', bg: 'rgba(245, 158, 11, 0.08)' };
      if (bal > -500) return { label: 'Struggling 🚨', color: '#f97316', emoji: '😰', bg: 'rgba(249, 115, 22, 0.08)' };
      return { label: 'In Crisis 💔', color: 'var(--status-alert)', emoji: '😢', bg: 'rgba(239, 68, 68, 0.08)' };
    });

    const harmonicGlowClass = computed(() => {
      const bal = balance.value;
      if (bal >= 500) return 'harmonic-glow-sustainable';
      if (bal >= 100) return 'harmonic-glow-barely';
      if (bal >= -500) return 'harmonic-glow-struggling';
      return 'harmonic-glow-crisis';
    });

    const rentWarning = computed(() => {
      const pct = rentPercent.value;
      if (pct > 100) return { text: '🚨 Music income doesn\'t even cover rent — this artist needs a day job just to survive in this city.', color: 'var(--status-alert)' };
      if (pct > 50) return { text: `⚠️ Over ${pct}% of income goes on rent. Financial experts recommend no more than 30%. This is unsustainable.`, color: '#f97316' };
      if (pct > 30) return { text: `⚠️ ${pct}% of income is spent on rent — above the recommended 30% threshold.`, color: 'var(--status-warn)' };
      return { text: `✅ Rent at ${pct}% of income is within a sustainable range.`, color: 'var(--status-good)' };
    });

    // Real-time dynamic sonification trigger
    watch([balance, rentPercent], ([newBal, newRent]) => {
      if (window.SoundCityAudio) {
        window.SoundCityAudio.playCalculatorTone(newBal, newRent);
      }
    });

    watch(city, () => {
      if (window.SoundCityAudio) window.SoundCityAudio.playClick();
    });

    function toggleJob() {
      hasJobIncome.value = !hasJobIncome.value;
      if (window.SoundCityAudio) window.SoundCityAudio.playClick();
    }

    function onSliderInput() {
      if (window.SoundCityAudio) {
        window.SoundCityAudio.playCalculatorTone(balance.value, rentPercent.value);
      }
    }

    function formatPound(val) {
      const v = Math.abs(val);
      return (val < 0 ? '-£' : '£') + v.toLocaleString();
    }

    return {
      city, gigFrequency, gigPay, streamingMonthly, merchMonthly,
      hasJobIncome, jobIncome, cityData, selectedCity, totalExpenses,
      gigIncome, totalMusicIncome, totalIncome, balance, rentPercent,
      scoreData, harmonicGlowClass, rentWarning,
      toggleJob, onSliderInput, formatPound
    };
  },
  template: `
    <div class="calculator-wrapper">
      <div class="calc-inputs">
        <h3 style="font-size:1.2rem;margin-bottom:0.4rem;color:#fff">Build Your Artist Profile</h3>
        <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:1.2rem">Adjust the sliders to see how sustainable life would be as an artist in different UK cities.</p>

        <div class="form-group">
          <label class="form-label">🏙️ City</label>
          <select class="form-select" v-model="city">
            <option value="london">🏴󠁧󠁢󠁥󠁮󠁧󠁿 London</option>
            <option value="manchester">Manchester</option>
            <option value="birmingham">Birmingham</option>
            <option value="bristol">Bristol</option>
            <option value="leeds">Leeds</option>
            <option value="glasgow">🏴󠁧󠁢󠁳󠁣󠁴󠁿 Glasgow</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">🎤 Gigs per month: <strong style="color:#fff">{{ gigFrequency }}</strong></label>
          <input type="range" class="form-range" v-model.number="gigFrequency" @input="onSliderInput" min="0" max="20" step="1">
          <div class="range-labels"><span>0 gigs</span><span>20 gigs</span></div>
        </div>

        <div class="form-group">
          <label class="form-label">💷 Pay per gig: <strong style="color:#fff">£{{ gigPay }}</strong></label>
          <input type="range" class="form-range" v-model.number="gigPay" @input="onSliderInput" min="20" max="500" step="10">
          <div class="range-labels"><span>£20</span><span>£500</span></div>
        </div>

        <div class="form-group">
          <label class="form-label">🎧 Monthly streaming income: <strong style="color:#fff">£{{ streamingMonthly }}</strong></label>
          <input type="range" class="form-range" v-model.number="streamingMonthly" @input="onSliderInput" min="0" max="500" step="5">
          <div class="range-labels"><span>£0</span><span>£500</span></div>
        </div>

        <div class="form-group">
          <label class="form-label">🛍️ Monthly merch sales: <strong style="color:#fff">£{{ merchMonthly }}</strong></label>
          <input type="range" class="form-range" v-model.number="merchMonthly" @input="onSliderInput" min="0" max="300" step="10">
          <div class="range-labels"><span>£0</span><span>£300</span></div>
        </div>

        <div class="form-group">
          <div class="toggle-row">
            <label class="form-label" style="margin:0">🏪 Add day job income?</label>
            <div class="toggle" :class="{on: hasJobIncome}" @click="toggleJob"></div>
          </div>
        </div>

        <div class="form-group" v-if="hasJobIncome">
          <label class="form-label">Monthly job income: <strong style="color:#fff">£{{ jobIncome }}</strong></label>
          <input type="range" class="form-range" v-model.number="jobIncome" @input="onSliderInput" min="500" max="3000" step="50">
          <div class="range-labels"><span>£500</span><span>£3,000</span></div>
        </div>
      </div>

      <div class="calc-results" :class="harmonicGlowClass">
        <div class="results-title">{{ selectedCity.emoji }} Artist in {{ selectedCity.name }}</div>

        <div class="results-score" :style="{background: scoreData.bg}">
          <div class="score-emoji">{{ scoreData.emoji }}</div>
          <div class="score-label-big" :style="{color: scoreData.color}">{{ scoreData.label }}</div>
          <div style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:8px">Monthly balance</div>
          <div class="score-balance" :style="{color: balance >= 0 ? 'var(--status-good)' : 'var(--status-alert)'}">
            {{ formatPound(balance) }}
          </div>
        </div>

        <div class="results-breakdown">
          <div class="result-row">
            <span class="result-label">🏠 Rent</span>
            <span class="result-value negative">-£{{ selectedCity.rent.toLocaleString() }}/mo</span>
          </div>
          <div class="result-row">
            <span class="result-label">🚌 Transport</span>
            <span class="result-value negative">-£{{ selectedCity.transport }}/mo</span>
          </div>
          <div class="result-row">
            <span class="result-label">🍽️ Food</span>
            <span class="result-value negative">-£{{ selectedCity.food }}/mo</span>
          </div>
          <div class="result-row">
            <span class="result-label">💡 Bills &amp; utilities</span>
            <span class="result-value negative">-£{{ selectedCity.utils }}/mo</span>
          </div>
          <div class="result-row" style="border-top:1px solid var(--border);padding-top:10px">
            <span class="result-label">🎵 Total music income</span>
            <span class="result-value positive">+£{{ totalMusicIncome.toLocaleString() }}/mo</span>
          </div>
          <div class="result-row" v-if="hasJobIncome">
            <span class="result-label">💼 Job income</span>
            <span class="result-value positive">+£{{ jobIncome.toLocaleString() }}/mo</span>
          </div>
        </div>

        <div class="rent-warning" :style="{background: rentWarning.color + '15', borderLeft: '3px solid ' + rentWarning.color}">
          <p style="font-size:0.85rem;color:var(--text-secondary);line-height:1.55">{{ rentWarning.text }}</p>
        </div>

        <div style="background:var(--bg-elevated);border-radius:var(--radius-sm);padding:14px;text-align:center">
          <div style="font-size:0.75rem;color:var(--text-secondary);margin-bottom:4px">Rent as % of total income</div>
          <div style="font-size:1.9rem;font-weight:700" :style="{color: rentPercent > 50 ? 'var(--status-alert)' : rentPercent > 30 ? 'var(--status-warn)' : 'var(--status-good)'}">
            {{ Math.min(rentPercent, 999) }}%
          </div>
          <div style="font-size:0.72rem;color:var(--text-muted)">Recommended: under 30%</div>
        </div>
      </div>
    </div>
  `
}).mount('#calculator-app');


/* ===========================
   KNOWLEDGE QUIZ
   =========================== */
createApp({
  setup() {
    const questions = [
      {
        q: "How many Spotify streams does an artist need to earn just £1?",
        opts: ["About 25 streams", "About 100 streams", "About 250 streams", "About 50 streams"],
        correct: 2,
        explain: "Artists earn approximately £0.003–0.004 per stream on Spotify. That means roughly 250 streams are needed to earn just £1. At that rate, 1 million streams earns only about £3,000–4,000."
      },
      {
        q: "What percentage of UK grassroots music venues have closed since 2007?",
        opts: ["About 10%", "About 35%", "About 60%", "About 20%"],
        correct: 1,
        explain: "According to the Music Venue Trust, over 35% of the UK's grassroots music venues have closed since 2007 — a devastating loss to communities and emerging artists who rely on these spaces."
      },
      {
        q: "If you spend £20 on a T-shirt directly from an artist's website, roughly how much does the artist keep?",
        opts: ["About £2", "About £6", "About £14", "About £10"],
        correct: 2,
        explain: "When buying direct from an artist's website (not a third-party like Amazon), artists typically keep 60–80% of the sale price. That's around £12–16 from a £20 item — far more than streaming can ever provide."
      },
      {
        q: "Which of these actions has the BIGGEST financial impact for a small artist?",
        opts: ["Streaming their music 1,000 times", "Sharing their music on social media", "Buying a £15 item of merch direct", "Adding them to a Spotify playlist"],
        correct: 2,
        explain: "Buying merch directly from an artist puts the most money in their pocket immediately. 1,000 streams earns them about £3–4. Sharing and playlisting are still valuable for discovery, but merch is where the money is."
      },
      {
        q: "What is SDG Goal 11 about?",
        opts: ["Clean Energy", "Sustainable Cities & Communities", "Life Below Water", "Quality Education"],
        correct: 1,
        explain: "UN Sustainable Development Goal 11 focuses on making cities and human settlements inclusive, safe, resilient and sustainable. This includes affordable housing, sustainable transport, green spaces — and protecting the cultural communities (like artists) that make cities worth living in."
      }
    ];

    const current = ref(0);
    const selected = ref(null);
    const answered = ref(false);
    const score = ref(0);
    const finished = ref(false);

    function selectOption(idx) {
      if (answered.value) return;
      selected.value = idx;
      answered.value = true;
      const isCorrect = (idx === questions[current.value].correct);
      if (isCorrect) {
        score.value++;
        if (window.SoundCityAudio) window.SoundCityAudio.playSuccess();
      } else {
        if (window.SoundCityAudio) window.SoundCityAudio.playWarning();
      }
    }

    function next() {
      if (window.SoundCityAudio) window.SoundCityAudio.playClick();
      if (current.value < questions.length - 1) {
        current.value++;
        selected.value = null;
        answered.value = false;
      } else {
        finished.value = true;
        if (window.SoundCityAudio) window.SoundCityAudio.playPledgeChime();
      }
    }

    function restart() {
      if (window.SoundCityAudio) window.SoundCityAudio.playClick();
      current.value = 0;
      selected.value = null;
      answered.value = false;
      score.value = 0;
      finished.value = false;
    }

    const resultData = computed(() => {
      const s = score.value;
      if (s === 5) return { emoji: '🏆', title: 'Full marks!', msg: 'Perfect score! You\'re an expert on sustainable cities and artist life. Share this quiz and challenge your friends!' };
      if (s >= 3) return { emoji: '🌟', title: 'Well done!', msg: 'Great job! You\'re well-informed. Check out the resources below to deepen your knowledge.' };
      if (s >= 1) return { emoji: '📚', title: 'Good start!', msg: 'Good start! There\'s more to discover. Explore the sections above to level up your knowledge.' };
      return { emoji: '🌱', title: 'Keep learning!', msg: 'Everyone starts somewhere! Scroll back up and explore the information — then come back and try again.' };
    });

    const shareText = computed(() =>
      `I scored ${score.value}/5 on the SoundCity sustainability quiz! 🌆🎵 Test your knowledge about sustainable cities and music artists. #SustainableCities #SupportArtists`
    );

    function shareToTwitter() {
      window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText.value), '_blank');
    }

    const q = computed(() => questions[current.value]);
    const progress = computed(() => ((current.value + (answered.value ? 1 : 0)) / questions.length) * 100);

    return {
      questions, current, selected, answered, score, finished,
      q, progress, resultData, shareText,
      selectOption, next, restart, shareToTwitter
    };
  },
  template: `
    <div class="quiz-wrapper">
      <div v-if="!finished">
        <div class="quiz-progress-bar">
          <div class="quiz-progress-fill" :style="{width: progress + '%'}"></div>
        </div>
        <div class="quiz-counter">Question {{ current + 1 }} of {{ questions.length }}</div>
        <div class="quiz-question">{{ q.q }}</div>
        <div class="quiz-options">
          <button
            v-for="(opt, idx) in q.opts"
            :key="idx"
            class="quiz-option"
            :class="{
              correct: answered && idx === q.correct,
              wrong: answered && selected === idx && idx !== q.correct
            }"
            :disabled="answered"
            @click="selectOption(idx)"
          >
            <span style="margin-right:10px;opacity:0.6;font-weight:600">{{ String.fromCharCode(65+idx) }}.</span>
            {{ opt }}
          </button>
        </div>
        <div class="quiz-explanation" v-if="answered">
          💡 {{ q.explain }}
        </div>
        <button class="quiz-next-btn" v-if="answered" @click="next">
          {{ current < questions.length - 1 ? 'Next Question →' : 'See My Results →' }}
        </button>
      </div>

      <div class="quiz-result" v-if="finished" style="text-align:center">
        <div style="font-size:3.2rem;margin-bottom:0.5rem">{{ resultData.emoji }}</div>
        <div style="font-size:3.2rem;font-weight:700;color:#fff;margin-bottom:4px">{{ score }} / {{ questions.length }}</div>
        <div style="font-size:1.15rem;font-weight:700;margin-bottom:0.8rem;color:#fff">{{ resultData.title }}</div>
        <div style="color:var(--text-secondary);font-size:0.92rem;margin-bottom:1.8rem;max-width:480px;margin-left:auto;margin-right:auto;line-height:1.6">{{ resultData.msg }}</div>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-primary" @click="shareToTwitter">Share on X 🐦</button>
          <button class="btn btn-outline" @click="restart">Try Again 🔄</button>
        </div>
      </div>
    </div>
  `
}).mount('#quiz-app');
