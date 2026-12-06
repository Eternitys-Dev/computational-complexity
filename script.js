        document.addEventListener('DOMContentLoaded', () => {
            /* -----------------------------------------------------------------
             * 1. READING PROGRESS BAR, SCROLL-SPY & MOBILE MENU
             * ----------------------------------------------------------------- */
            const progressBar = document.getElementById('reading-progress-bar');
            const navSections = ['beranda', 'video-presentasi', 'apa-itu', 'pengukuran', 'hubungan-flta', 'simulasi', 'kelas-masalah', 'kuis'];
            const desktopNavLinks = document.querySelectorAll('.nav-link');
            const mobileNavLinks = document.querySelectorAll('.mobile-link');
            const mobileBtn = document.getElementById('mobile-menu-btn');
            const mobileMenu = document.getElementById('mobile-menu');

            const activeAccentClasses = {
                simulasi: ['bg-emerald-500/15', 'text-emerald-300', 'border-emerald-500/30'],
                'kelas-masalah': ['bg-indigo-500/15', 'text-indigo-300', 'border-indigo-500/30'],
                default: ['bg-cyan-500/15', 'text-cyan-300', 'border-cyan-500/30']
            };
            const allActiveClasses = [
                'bg-cyan-500/15', 'text-cyan-300', 'border-cyan-500/30',
                'bg-emerald-500/15', 'text-emerald-300', 'border-emerald-500/30',
                'bg-indigo-500/15', 'text-indigo-300', 'border-indigo-500/30'
            ];

            function setActiveNav(activeId) {
                const targetClasses = activeAccentClasses[activeId] || activeAccentClasses.default;
                [...desktopNavLinks, ...mobileNavLinks].forEach(link => {
                    const isMatch = link.dataset.section === activeId;
                    link.classList.remove(...allActiveClasses, 'border-transparent');
                    if (isMatch) {
                        link.classList.add(...targetClasses);
                        link.setAttribute('aria-current', 'page');
                    } else {
                        link.classList.add('border-transparent');
                        link.removeAttribute('aria-current');
                    }
                });
            }

            function closeMobileMenu() {
                mobileMenu.classList.add('hidden');
                mobileBtn.setAttribute('aria-expanded', 'false');
            }

            function updateScrollUI() {
                const scrollTop = window.scrollY;
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
                progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;

                let currentId = navSections[0];
                const nearBottom = docHeight > 0 && (window.innerHeight + scrollTop) >= (document.documentElement.scrollHeight - 40);
                if (nearBottom) {
                    currentId = 'kuis';
                } else {
                    const triggerOffset = 150;
                    navSections.forEach(id => {
                        const el = document.getElementById(id);
                        if (el && el.getBoundingClientRect().top <= triggerOffset) {
                            currentId = id;
                        }
                    });
                }
                setActiveNav(currentId);
            }

            window.addEventListener('scroll', updateScrollUI, { passive: true });
            updateScrollUI();

            mobileBtn.addEventListener('click', () => {
                const willOpen = mobileMenu.classList.contains('hidden');
                mobileMenu.classList.toggle('hidden');
                mobileBtn.setAttribute('aria-expanded', String(willOpen));
            });

            [...desktopNavLinks, ...mobileNavLinks].forEach(link => {
                link.addEventListener('click', () => {
                    if (link.dataset.section) {
                        setActiveNav(link.dataset.section);
                    }
                    closeMobileMenu();
                });
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') closeMobileMenu();
            });

            window.addEventListener('resize', () => {
                if (window.innerWidth >= 1024) closeMobileMenu();
            });

            /* -----------------------------------------------------------------
             * 1B. VIDEO PRESENTASI THUMBNAIL OVERLAY & METADATA
             * ----------------------------------------------------------------- */
            const presentasiVideo = document.getElementById('presentasi-video');
            const videoPlayOverlay = document.getElementById('video-play-overlay');
            const videoPlayBtn = document.getElementById('video-play-btn');
            const videoDurationBadge = document.getElementById('video-duration-badge');

            if (presentasiVideo && videoPlayOverlay && videoPlayBtn) {
                videoPlayBtn.addEventListener('click', () => {
                    const playPromise = presentasiVideo.play();
                    if (playPromise && typeof playPromise.catch === 'function') {
                        playPromise.catch(() => {});
                    }
                });

                presentasiVideo.addEventListener('play', () => {
                    videoPlayOverlay.classList.add('hidden');
                });

                presentasiVideo.addEventListener('ended', () => {
                    videoPlayOverlay.classList.remove('hidden');
                });

                const updateVideoDurationBadge = () => {
                    if (videoDurationBadge && Number.isFinite(presentasiVideo.duration) && presentasiVideo.duration > 0) {
                        const totalSec = Math.round(presentasiVideo.duration);
                        const mins = Math.floor(totalSec / 60);
                        const secs = String(totalSec % 60).padStart(2, '0');
                        videoDurationBadge.textContent = `MP4 • ${mins}:${secs}`;
                    }
                };

                presentasiVideo.addEventListener('loadedmetadata', updateVideoDurationBadge);
                if (presentasiVideo.readyState >= 1) {
                    updateVideoDurationBadge();
                }
            }

            /* -----------------------------------------------------------------
             * 2. INTERACTIVE TOOL 1: BIG-O COMPLEXITY & RUNTIME VISUALIZER
             * ----------------------------------------------------------------- */
            const bigoSlider = document.getElementById('bigo-slider');
            const bigoNDisplay = document.getElementById('bigo-n-display');
            const bigoCanvas = document.getElementById('bigo-canvas');
            const bigoReadouts = document.getElementById('bigo-readouts');
            const ctx = bigoCanvas.getContext('2d');

            const bigoFuncs = [
                { name: 'O(1)', label: 'Konstan', color: '#34d399', fn: n => 1 },
                { name: 'O(log n)', label: 'Logaritmik', color: '#5eead4', fn: n => Math.max(1, Math.log2(n)) },
                { name: 'O(n)', label: 'Linear', color: '#22d3ee', fn: n => n },
                { name: 'O(n log n)', label: 'Linearitmik', color: '#818cf8', fn: n => n * Math.max(1, Math.log2(n)) },
                { name: 'O(n²)', label: 'Kuadratik', color: '#fbbf24', fn: n => n * n },
                { name: 'O(2ⁿ)', label: 'Eksponensial', color: '#f43f5e', fn: n => Math.pow(2, n) }
            ];

            function formatTime(ops) {
                const sec = ops / 1e9; // 10^9 ops/sec
                if (sec < 1e-6) return `${(sec * 1e9).toFixed(1)} ns`;
                if (sec < 1e-3) return `${(sec * 1e6).toFixed(2)} µs`;
                if (sec < 1) return `${(sec * 1e3).toFixed(2)} ms`;
                if (sec < 60) return `${sec.toFixed(2)} detik`;
                const min = sec / 60;
                if (min < 60) return `${min.toFixed(2)} menit`;
                const hr = min / 60;
                if (hr < 24) return `${hr.toFixed(2)} jam`;
                const days = hr / 24;
                if (days < 365) return `${days.toFixed(2)} hari`;
                return `${(days / 365).toFixed(2)} tahun`;
            }

            function drawBigOChart(maxN) {
                const safeMaxN = Math.max(2, maxN);
                const dpr = window.devicePixelRatio || 1;
                const rect = bigoCanvas.parentElement.getBoundingClientRect();
                if (rect.width <= 0 || rect.height <= 0) return;
                bigoCanvas.width = rect.width * dpr;
                bigoCanvas.height = rect.height * dpr;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                const w = rect.width;
                const h = rect.height;
                const pad = { top: 18, right: 20, bottom: 32, left: 48 };
                const plotW = w - pad.left - pad.right;
                const plotH = h - pad.top - pad.bottom;

                ctx.clearRect(0, 0, w, h);

                // Use logarithmic Y-scale when safeMaxN > 9 so polynomial curves remain visible alongside 2^n
                const maxVal = Math.pow(2, safeMaxN);
                const useLogY = safeMaxN > 9;
                const getY = (val) => {
                    if (useLogY) {
                        const norm = Math.log10(Math.max(1, val)) / Math.log10(Math.max(10, maxVal));
                        return pad.top + plotH * (1 - norm);
                    } else {
                        const norm = val / Math.max(10, maxVal);
                        return pad.top + plotH * (1 - norm);
                    }
                };
                const getX = (x) => pad.left + ((x - 1) / (safeMaxN - 1)) * plotW;

                // Grid lines
                ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
                ctx.lineWidth = 1;
                for (let i = 0; i <= 4; i++) {
                    const y = pad.top + (plotH / 4) * i;
                    ctx.beginPath();
                    ctx.moveTo(pad.left, y);
                    ctx.lineTo(w - pad.right, y);
                    ctx.stroke();
                }

                // Axes
                ctx.strokeStyle = '#475569';
                ctx.beginPath();
                ctx.moveTo(pad.left, pad.top);
                ctx.lineTo(pad.left, h - pad.bottom);
                ctx.lineTo(w - pad.right, h - pad.bottom);
                ctx.stroke();

                // Axis Labels
                ctx.fillStyle = '#94a3b8';
                ctx.font = '11px JetBrains Mono, monospace';
                ctx.textAlign = 'center';
                ctx.fillText(`Input Size n = 1 .. ${safeMaxN}`, pad.left + plotW / 2, h - 8);
                ctx.textAlign = 'left';
                ctx.fillText(useLogY ? 'Ops (Skala Log)' : 'Ops (Linear)', 6, 12);

                // Plot Curves
                bigoFuncs.forEach(item => {
                    ctx.strokeStyle = item.color;
                    ctx.lineWidth = item.name === 'O(2ⁿ)' ? 3 : 2;
                    ctx.beginPath();
                    const steps = Math.max(24, safeMaxN * 3);
                    for (let i = 0; i <= steps; i++) {
                        const currN = 1 + ((safeMaxN - 1) * i) / steps;
                        const x = getX(currN);
                        const y = getY(item.fn(currN));
                        if (i === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    }
                    ctx.stroke();

                    // End dot
                    const endX = getX(safeMaxN);
                    const endY = getY(item.fn(safeMaxN));
                    ctx.fillStyle = item.color;
                    ctx.beginPath();
                    ctx.arc(endX, endY, 4, 0, Math.PI * 2);
                    ctx.fill();
                });
            }

            function updateBigO() {
                const n = parseInt(bigoSlider.value, 10);
                bigoNDisplay.textContent = `n = ${n}`;
                drawBigOChart(n);

                bigoReadouts.innerHTML = bigoFuncs.map(item => {
                    const ops = Math.round(item.fn(n));
                    const isExp = item.name === 'O(2ⁿ)';
                    return `
                        <div class="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border ${isExp && n >= 20 ? 'border-rose-500/50 bg-rose-950/20' : 'border-slate-800'}">
                            <div class="flex items-center gap-2.5">
                                <span class="w-2.5 h-2.5 rounded-full" style="background:${item.color}"></span>
                                <div>
                                    <span class="font-mono font-bold text-sm text-white">${item.name}</span>
                                    <span class="text-xs text-slate-400 ml-1.5">${item.label}</span>
                                </div>
                            </div>
                            <div class="text-right font-mono">
                                <div class="text-xs font-bold text-slate-100">${ops.toLocaleString('id-ID')} ops</div>
                                <div class="text-[11px] ${isExp && n >= 20 ? 'text-rose-400' : 'text-slate-400'}">≈ ${formatTime(ops)}</div>
                            </div>
                        </div>
                    `;
                }).join('');
            }

            bigoSlider.addEventListener('input', updateBigO);
            window.addEventListener('resize', () => drawBigOChart(parseInt(bigoSlider.value, 10)));
            updateBigO();

            /* -----------------------------------------------------------------
             * 3. CHOMSKY HIERARCHY TO COMPLEXITY BRIDGE
             * ----------------------------------------------------------------- */
            const chomskyData = {
                type3: {
                    title: 'Type 3 — Regular Languages (FSA / DFA / NFA)',
                    badge: 'Paling Cepat • O(n) Time, O(1) Space',
                    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
                    grammar: 'A → aB | a (Regular Grammar / Regex)',
                    memory: 'Hanya mengingat current state (memori konstan terbatas). Tidak bisa menghitung nesting tak terbatas seperti aⁿbⁿ.',
                    realWorld: 'Lexer pada Compiler (lex/flex), validasi form email/nomor, pencarian teks (grep), dan protokol jaringan (TCP State Machine).',
                    complexity: 'Dikenali dalam waktu linear O(n) dan ruang konstan O(1) oleh DFA. Semua masalah keputusan utamanya (membership, emptiness, equivalence) bersifat Decidable.'
                },
                type2: {
                    title: 'Type 2 — Context-Free Languages (Pushdown Automaton)',
                    badge: 'Struktur & Nesting • O(n) – O(n³) Time',
                    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                    grammar: 'A → α (Context-Free Grammar / BNF)',
                    memory: 'Finite State + 1 Stack (LIFO) tak terbatas. Mampu mencocokkan kurung bersarang {[()]} dan struktur rekursif.',
                    realWorld: 'Parser bahasa pemrograman (ANTLR, Bison), JSON.parse(), HTML/XML parser, SQL query tree, dan fitur autocomplete IDE.',
                    complexity: 'Parsing umum menggunakan algoritma CYK memakan waktu O(n³), sedangkan subset deterministik (LL/LR) berjalan dalam O(n). Namun, mengecek ambiguitas CFG bersifat Undecidable (dibuktikan via Post Correspondence Problem).'
                },
                type1: {
                    title: 'Type 1 — Context-Sensitive Languages (Linear Bounded Automaton)',
                    badge: 'Space-Bounded • Kelas PSPACE',
                    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
                    grammar: 'αAβ → αγβ dengan |αAβ| ≤ |αγβ| (Non-contracting)',
                    memory: 'Tape baca/tulis yang dibatasi oleh panjang input O(n) (diapit endmarker ¢ dan $).',
                    realWorld: 'Pengecekan konteks bahasa pemrograman seperti "apakah variabel sudah dideklarasikan sebelum dipakai?" serta bahasa formal aⁿbⁿcⁿ dan copy language {ww}.',
                    complexity: 'Membership problem pada CSL bersifat Decidable, namun termasuk kelas PSPACE-Complete (memori linear, tetapi waktu terburuk bisa eksponensial).'
                },
                type0: {
                    title: 'Type 0 — Unrestricted / Recursively Enumerable (Turing Machine)',
                    badge: 'Komputasi Universal • Batas Decidability',
                    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
                    grammar: 'α → β (Tanpa batasan panjang; α memuat minimal 1 non-terminal)',
                    memory: 'Infinite Read/Write Tape (memori tak terbatas). Fondasi arsitektur komputer modern (Von Neumann / Stored Program).',
                    realWorld: 'Semua bahasa pemrograman Turing-Complete (Python, C++, Java, JavaScript).',
                    complexity: 'Menjadi standar definisi kelas P, NP, PSPACE, dan EXPTIME. Juga menandai batas mutlak komputasi: masalah seperti Halting Problem dan Rice\'s Theorem terbukti Undecidable.'
                }
            };

            const chomskyDetail = document.getElementById('chomsky-detail');
            const chomskyTabs = document.querySelectorAll('.chomsky-tab');

            function renderChomsky(typeKey) {
                const d = chomskyData[typeKey];
                chomskyDetail.innerHTML = `
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <h4 class="text-xl font-bold text-white">${d.title}</h4>
                        <span class="font-mono text-xs px-3 py-1 rounded-full border ${d.badgeClass}">${d.badge}</span>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div class="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                            <span class="font-mono text-xs text-slate-400 block mb-1">Aturan Produksi &amp; Memori</span>
                            <code class="text-cyan-300 font-mono text-xs block mb-2">${d.grammar}</code>
                            <p class="text-slate-300 text-xs leading-relaxed">${d.memory}</p>
                        </div>
                        <div class="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                            <span class="font-mono text-xs text-slate-400 block mb-1">Aplikasi Dunia Nyata</span>
                            <p class="text-slate-300 text-xs leading-relaxed mb-2">${d.realWorld}</p>
                            <span class="font-mono text-xs text-slate-400 block mb-1">Kaitan Complexity &amp; Decidability</span>
                            <p class="text-emerald-200/90 text-xs leading-relaxed">${d.complexity}</p>
                        </div>
                    </div>
                `;
            }

            chomskyTabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    chomskyTabs.forEach(t => {
                        t.className = 'chomsky-tab text-left p-3 sm:p-4 rounded-2xl border transition-all bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-600';
                    });
                    tab.className = 'chomsky-tab text-left p-3 sm:p-4 rounded-2xl border transition-all bg-cyan-500/15 border-cyan-400 text-white';
                    renderChomsky(tab.dataset.type);
                });
            });
            renderChomsky('type3');

            /* -----------------------------------------------------------------
             * 4. INTERACTIVE TOOL 2: MINI TURING MACHINE SIMULATOR
             * ----------------------------------------------------------------- */
            const tmModeEl = document.getElementById('tm-mode');
            const tmInputEl = document.getElementById('tm-input');
            const tmLoadBtn = document.getElementById('tm-load-btn');
            const tmPlayBtn = document.getElementById('tm-play-btn');
            const tmPlayText = document.getElementById('tm-play-text');
            const tmStepBtn = document.getElementById('tm-step-btn');
            const tmResetBtn = document.getElementById('tm-reset-btn');
            const tmTapeContainer = document.getElementById('tm-tape-container');
            const tmStateDisplay = document.getElementById('tm-state-display');
            const tmStepsDisplay = document.getElementById('tm-steps-display');
            const tmSpaceDisplay = document.getElementById('tm-space-display');
            const tmLogDisplay = document.getElementById('tm-log-display');
            const tmStatusBadge = document.getElementById('tm-status-badge');

            let tm = {
                tape: [],
                head: 1,
                state: 'q0',
                steps: 0,
                visited: new Set([1]),
                halted: false,
                accepted: false,
                timer: null,
                mode: 'invert',
                lastInput: '0110'
            };

            function initTM() {
                stopTM();
                tm.mode = tmModeEl.value;
                const original = tmInputEl.value;
                let raw = original.replace(/[^01]/g, '');
                let notice = '';
                if (!raw) {
                    raw = '0110';
                    notice = original.trim()
                        ? 'Input harus biner (0/1). Dimuat default: 0110.'
                        : 'Input kosong. Dimuat contoh default: 0110.';
                } else if (raw !== original) {
                    notice = `Karakter non-biner dihapus. Dimuat: ${raw}.`;
                }
                tmInputEl.value = raw;
                tm.lastInput = raw;

                tm.tape = ['B', ...raw.split(''), 'B'];
                tm.head = 1;
                tm.state = 'q0';
                tm.steps = 0;
                tm.visited = new Set([1]);
                tm.halted = false;
                tm.accepted = false;

                tmLogDisplay.textContent = notice || 'Mesin dimuat. Siap melangkah.';
                tmStatusBadge.textContent = 'Siap Dijalankan';
                tmStatusBadge.className = 'px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300';
                renderTM();
            }

            function stepTM() {
                if (tm.halted) return;

                const sym = tm.tape[tm.head] || 'B';
                let nextState = tm.state;
                let writeSym = sym;
                let dir = 0; // -1 Left, 1 Right, 0 Stay

                if (tm.mode === 'invert') {
                    // Bitwise Inverter: q0 flips 0<->1 moving right until B -> q_accept
                    if (tm.state === 'q0') {
                        if (sym === '0') { writeSym = '1'; dir = 1; nextState = 'q0'; }
                        else if (sym === '1') { writeSym = '0'; dir = 1; nextState = 'q0'; }
                        else { writeSym = 'B'; dir = 0; nextState = 'q_accept'; tm.halted = true; tm.accepted = true; }
                    }
                } else {
                    // Palindrome Checker (O(n^2)): erases matching outer 0/1 pairs
                    if (tm.state === 'q0') {
                        if (sym === '0') { writeSym = 'B'; dir = 1; nextState = 'q1_0'; }
                        else if (sym === '1') { writeSym = 'B'; dir = 1; nextState = 'q1_1'; }
                        else { writeSym = 'B'; dir = 0; nextState = 'q_accept'; tm.halted = true; tm.accepted = true; }
                    } else if (tm.state === 'q1_0') {
                        if (sym === '0' || sym === '1') { dir = 1; nextState = 'q1_0'; }
                        else { dir = -1; nextState = 'q2_0'; }
                    } else if (tm.state === 'q1_1') {
                        if (sym === '0' || sym === '1') { dir = 1; nextState = 'q1_1'; }
                        else { dir = -1; nextState = 'q2_1'; }
                    } else if (tm.state === 'q2_0') {
                        if (sym === '0') { writeSym = 'B'; dir = -1; nextState = 'q3_back'; }
                        else if (sym === 'B') { dir = 0; nextState = 'q_accept'; tm.halted = true; tm.accepted = true; }
                        else { dir = 0; nextState = 'q_reject'; tm.halted = true; tm.accepted = false; }
                    } else if (tm.state === 'q2_1') {
                        if (sym === '1') { writeSym = 'B'; dir = -1; nextState = 'q3_back'; }
                        else if (sym === 'B') { dir = 0; nextState = 'q_accept'; tm.halted = true; tm.accepted = true; }
                        else { dir = 0; nextState = 'q_reject'; tm.halted = true; tm.accepted = false; }
                    } else if (tm.state === 'q3_back') {
                        if (sym === '0' || sym === '1') { dir = -1; nextState = 'q3_back'; }
                        else { dir = 1; nextState = 'q0'; }
                    }
                }

                const dirLabel = dir === 1 ? 'R' : (dir === -1 ? 'L' : 'S');
                tmLogDisplay.textContent = `δ(${tm.state}, ${sym}) → (${nextState}, ${writeSym}, ${dirLabel})`;

                tm.tape[tm.head] = writeSym;
                tm.state = nextState;
                tm.steps += 1;

                if (!tm.halted) {
                    tm.head += dir;
                    if (tm.head < 0) {
                        tm.tape.unshift('B');
                        tm.visited = new Set(Array.from(tm.visited, i => i + 1));
                        tm.head = 0;
                    } else if (tm.head >= tm.tape.length) {
                        tm.tape.push('B');
                    }
                    tm.visited.add(tm.head);
                } else {
                    stopTM();
                    if (tm.accepted) {
                        tmStatusBadge.textContent = 'HALT • ACCEPTED ✓';
                        tmStatusBadge.className = 'px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
                    } else {
                        tmStatusBadge.textContent = 'HALT • REJECTED ✕';
                        tmStatusBadge.className = 'px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40';
                    }
                }

                renderTM();
            }

            function renderTM() {
                tmTapeContainer.innerHTML = tm.tape.map((cell, idx) => {
                    const isHead = idx === tm.head;
                    const isVisited = tm.visited.has(idx);
                    return `
                        <div class="flex flex-col items-center">
                            <span class="text-[10px] font-mono mb-1 ${isHead ? 'text-cyan-400 font-bold' : 'text-transparent'}">▼</span>
                            <div class="tape-cell w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center font-mono text-lg font-bold ${isHead ? 'tape-head-active text-white' : (isVisited ? 'tape-visited text-emerald-200' : 'border-slate-800 bg-slate-900/60 text-slate-400')}">
                                ${cell}
                            </div>
                            <span class="text-[10px] font-mono text-slate-600 mt-1">${idx}</span>
                        </div>
                    `;
                }).join('');

                tmStateDisplay.textContent = tm.state;
                tmStepsDisplay.textContent = tm.steps;
                tmSpaceDisplay.textContent = tm.visited.size;
            }

            function stopTM() {
                if (tm.timer) {
                    clearInterval(tm.timer);
                    tm.timer = null;
                }
                tmPlayText.textContent = 'Play';
            }

            tmPlayBtn.addEventListener('click', () => {
                if (tm.halted || tmInputEl.value !== tm.lastInput) initTM();
                if (tm.timer) {
                    stopTM();
                } else {
                    tmPlayText.textContent = 'Pause';
                    tmStatusBadge.textContent = 'Sedang Berjalan...';
                    tmStatusBadge.className = 'px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300';
                    tm.timer = setInterval(stepTM, 420);
                }
            });

            tmStepBtn.addEventListener('click', () => {
                stopTM();
                if (tmInputEl.value !== tm.lastInput) initTM();
                stepTM();
            });
            tmInputEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    initTM();
                }
            });
            tmResetBtn.addEventListener('click', initTM);
            tmLoadBtn.addEventListener('click', initTM);
            tmModeEl.addEventListener('change', initTM);
            initTM();

            /* -----------------------------------------------------------------
             * 5. INTERACTIVE TOOL 3: VENN COMPLEXITY DIAGRAM
             * ----------------------------------------------------------------- */
            const classDetails = {
                p: {
                    name: 'Class P (Polynomial Time)',
                    color: 'text-emerald-400',
                    badge: 'Tractable • Cepat Diselesaikan',
                    formal: 'Himpunan masalah keputusan yang dapat diselesaikan oleh Deterministic Turing Machine dalam waktu polinomial O(nᵏ).',
                    analogy: 'Seperti mencari kata di kamus yang sudah terurut alfabetis — cepat dan terstruktur.',
                    examples: 'Sorting (Merge Sort O(n log n)), Shortest Path (Dijkstra), Pengecekan Bilangan Prima (AKS).'
                },
                np: {
                    name: 'Class NP (Nondeterministic Polynomial)',
                    color: 'text-indigo-400',
                    badge: 'Mudah Diverifikasi',
                    formal: 'Himpunan masalah yang dapat diselesaikan oleh Non-deterministic Turing Machine dalam waktu polinomial—atau ekuivalen: kandidat solusinya dapat diverifikasi dalam waktu polinomial.',
                    analogy: 'Seperti bermain Sudoku: menyelesaikannya dari awal bisa sangat sulit, tetapi mengecek apakah jawaban teman Anda benar sangatlah cepat.',
                    examples: 'Semua masalah di P, Sudoku, Faktorisasi Bilangan Besar (RSA), Graph Isomorphism.'
                },
                npc: {
                    name: 'NP-Complete (Paling Sulit di NP)',
                    color: 'text-amber-400',
                    badge: 'NP ∩ NP-Hard',
                    formal: 'Masalah L adalah NP-Complete jika L ∈ NP dan setiap masalah lain di NP dapat direduksi ke L dalam waktu polinomial (A ≤ₚ L).',
                    analogy: 'Domino utama: jika Anda menemukan solusi cepat (polinomial) untuk SATU saja masalah NP-Complete, maka SEMUA masalah di NP otomatis menjadi cepat (P = NP).',
                    examples: 'Boolean Satisfiability (SAT — Cook-Levin), Traveling Salesperson (Decision), Knapsack, Subset Sum, Clique.'
                },
                nphard: {
                    name: 'NP-Hard (Minimal Sesulit NP)',
                    color: 'text-rose-400',
                    badge: 'Bisa di Luar NP / Undecidable',
                    formal: 'Masalah yang setidaknya sama sulitnya dengan masalah tersulit di NP. Tidak harus berada di dalam NP (solusinya bahkan belum tentu bisa diverifikasi dengan cepat).',
                    analogy: 'Tantangan ekstrem yang bahkan jika seseorang memberi Anda jawabannya, Anda tetap kesulitan membuktikan apakah jawaban itu benar.',
                    examples: 'Halting Problem (Undecidable), Traveling Salesperson (Optimization), Strategi Optimal Catur n×n.'
                }
            };

            const infoPanel = document.getElementById('class-info-panel');
            const vennShapes = document.querySelectorAll('.venn-shape');
            const classSelectBtns = document.querySelectorAll('.class-select-btn');

            const pillInactiveByClass = {
                p: ['border-slate-700', 'text-emerald-400'],
                np: ['border-slate-700', 'text-indigo-400'],
                npc: ['border-slate-700', 'text-amber-400'],
                nphard: ['border-slate-700', 'text-rose-400']
            };
            const pillActiveByClass = {
                p: ['border-emerald-400', 'bg-emerald-500/20', 'text-emerald-300'],
                np: ['border-indigo-400', 'bg-indigo-500/20', 'text-indigo-300'],
                npc: ['border-amber-400', 'bg-amber-500/20', 'text-amber-300'],
                nphard: ['border-rose-400', 'bg-rose-500/20', 'text-rose-300']
            };

            function showClassInfo(key) {
                const c = classDetails[key];
                if (!c) return;

                vennShapes.forEach(shape => {
                    shape.classList.toggle('venn-active', shape.dataset.class === key);
                });

                classSelectBtns.forEach(btn => {
                    const cls = btn.dataset.class;
                    const activeCls = pillActiveByClass[cls] || [];
                    const inactiveCls = pillInactiveByClass[cls] || [];
                    btn.classList.remove(...activeCls, ...inactiveCls);
                    if (cls === key) {
                        btn.classList.add(...activeCls);
                    } else {
                        btn.classList.add(...inactiveCls);
                    }
                });

                infoPanel.innerHTML = `
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <h4 class="text-xl font-bold ${c.color}">${c.name}</h4>
                        <span class="font-mono text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300">${c.badge}</span>
                    </div>
                    <div class="space-y-3 text-sm">
                        <div>
                            <span class="font-mono text-xs text-slate-400 block">Definisi Formal (Turing Machine):</span>
                            <p class="text-slate-200 leading-relaxed">${c.formal}</p>
                        </div>
                        <div>
                            <span class="font-mono text-xs text-slate-400 block">Analogi Sederhana:</span>
                            <p class="text-slate-300 leading-relaxed">${c.analogy}</p>
                        </div>
                        <div class="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                            <span class="font-mono text-xs text-slate-400 block mb-0.5">Contoh Masalah Klasik:</span>
                            <p class="text-xs font-mono text-cyan-300">${c.examples}</p>
                        </div>
                    </div>
                `;
            }

            vennShapes.forEach(el => {
                el.addEventListener('click', () => showClassInfo(el.dataset.class));
            });
            classSelectBtns.forEach(btn => {
                btn.addEventListener('click', () => showClassInfo(btn.dataset.class));
            });
            showClassInfo('npc');

            // Toggle P != NP vs P = NP morph animation
            const btnNeq = document.getElementById('btn-p-neq-np');
            const btnEq = document.getElementById('btn-p-eq-np');
            const svgP = document.getElementById('svg-p');
            const svgNP = document.getElementById('svg-np');
            const svgNPC = document.getElementById('svg-npc');
            const svgNPH = document.getElementById('svg-nphard');
            const lblP = document.getElementById('lbl-p');
            const lblNP = document.getElementById('lbl-np');
            const lblNPC = document.getElementById('lbl-npc');

            btnNeq.addEventListener('click', () => {
                btnNeq.className = 'px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-indigo-500 text-white transition-all';
                btnEq.className = 'px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold text-slate-400 hover:text-white transition-all';

                svgNPH.setAttribute('cy', '105');
                svgNPH.setAttribute('rx', '145');
                svgNPH.setAttribute('ry', '88');
                svgNP.setAttribute('cy', '215');
                svgNP.setAttribute('rx', '145');
                svgNP.setAttribute('ry', '92');
                svgNPC.setAttribute('cy', '158');
                svgNPC.setAttribute('rx', '112');
                svgNPC.setAttribute('ry', '33');
                svgP.setAttribute('cy', '245');
                svgP.setAttribute('rx', '75');
                svgP.setAttribute('ry', '42');

                lblNP.setAttribute('x', '108');
                lblNP.setAttribute('y', '232');
                lblNP.textContent = 'NP';
                lblNPC.setAttribute('y', '162');
                lblNPC.style.opacity = '1';
                lblNPC.textContent = 'NP-Complete';
                lblP.setAttribute('class', 'venn-text font-mono font-bold text-base');
                lblP.setAttribute('y', '250');
                lblP.textContent = 'P';
            });

            btnEq.addEventListener('click', () => {
                btnEq.className = 'px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-emerald-500 text-slate-950 transition-all';
                btnNeq.className = 'px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold text-slate-400 hover:text-white transition-all';

                // Morph P, NP, and NP-Complete into one unified region inside NP-Hard
                svgNPH.setAttribute('cy', '150');
                svgNPH.setAttribute('rx', '165');
                svgNPH.setAttribute('ry', '125');
                svgNP.setAttribute('cy', '192');
                svgNP.setAttribute('rx', '140');
                svgNP.setAttribute('ry', '78');
                svgNPC.setAttribute('cy', '192');
                svgNPC.setAttribute('rx', '125');
                svgNPC.setAttribute('ry', '64');
                svgP.setAttribute('cy', '192');
                svgP.setAttribute('rx', '110');
                svgP.setAttribute('ry', '50');

                lblNP.setAttribute('x', '210');
                lblNP.setAttribute('y', '184');
                lblNP.textContent = 'P = NP = NP-Complete';
                lblNPC.setAttribute('y', '192');
                lblNPC.style.opacity = '0';
                lblNPC.textContent = '';
                lblP.setAttribute('class', 'venn-text font-mono font-bold text-xs');
                lblP.setAttribute('y', '206');
                lblP.textContent = '(Semua runtuh ke P)';
            });

            /* -----------------------------------------------------------------
             * 6. INTERACTIVE TOOL 4: SUBSET SUM PLAYGROUND (FINDING VS VERIFYING)
             * ----------------------------------------------------------------- */
            const ssNumbersEl = document.getElementById('ss-numbers');
            const ssTargetEl = document.getElementById('ss-target');
            const ssCurrentSumEl = document.getElementById('ss-current-sum');
            const ssAttemptsEl = document.getElementById('ss-attempts');
            const ssSpaceEl = document.getElementById('ss-space');
            const ssFeedbackEl = document.getElementById('ss-feedback');
            const ssVerifyBtn = document.getElementById('ss-verify-btn');
            const ssHintBtn = document.getElementById('ss-hint-btn');
            const ssNewBtn = document.getElementById('ss-new-btn');

            let ssState = { nums: [], selected: new Set(), solutionIdx: [], target: 0, attempts: 0 };

            function generateSubsetSum() {
                const count = 6;
                const nums = [];
                while (nums.length < count) {
                    const r = Math.floor(Math.random() * 28) + 3;
                    if (!nums.includes(r)) nums.push(r);
                }
                // Pick 3 random indices as guaranteed solution
                const indices = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, 3);
                const target = indices.reduce((acc, idx) => acc + nums[idx], 0);

                ssState = { nums, selected: new Set(), solutionIdx: indices, target, attempts: 0 };
                ssTargetEl.textContent = target;
                ssSpaceEl.textContent = `${Math.pow(2, count)} kombinasi`;
                ssAttemptsEl.textContent = '0 kali';
                ssCurrentSumEl.textContent = '0';
                ssFeedbackEl.innerHTML = 'Pilih beberapa angka di kiri, lalu klik <strong>Verifikasi Solusi (O(n))</strong>.';
                ssFeedbackEl.className = 'p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed';
                renderSubsetNumbers();
            }

            function renderSubsetNumbers() {
                ssNumbersEl.innerHTML = ssState.nums.map((num, idx) => {
                    const active = ssState.selected.has(idx);
                    return `
                        <button data-idx="${idx}" class="ss-tile py-3 rounded-xl font-mono font-bold text-base border transition-all ${active ? 'bg-cyan-500/25 border-cyan-400 text-white scale-105 shadow-md shadow-cyan-500/20' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'}">
                            ${num}
                        </button>
                    `;
                }).join('');

                document.querySelectorAll('.ss-tile').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const idx = parseInt(btn.dataset.idx, 10);
                        if (ssState.selected.has(idx)) ssState.selected.delete(idx);
                        else ssState.selected.add(idx);

                        let sum = 0;
                        ssState.selected.forEach(i => sum += ssState.nums[i]);
                        ssCurrentSumEl.textContent = sum;
                        renderSubsetNumbers();
                    });
                });
            }

            ssVerifyBtn.addEventListener('click', () => {
                const chosen = Array.from(ssState.selected).map(i => ssState.nums[i]);
                if (chosen.length === 0) {
                    ssFeedbackEl.innerHTML = 'Pilih minimal <strong>1 angka</strong> terlebih dahulu sebelum memverifikasi.';
                    ssFeedbackEl.className = 'p-3 rounded-xl bg-slate-900 border border-amber-500/40 text-xs text-amber-200 leading-relaxed';
                    return;
                }

                ssState.attempts += 1;
                ssAttemptsEl.textContent = `${ssState.attempts} kali`;

                const sum = chosen.reduce((a, b) => a + b, 0);
                if (sum === ssState.target) {
                    ssFeedbackEl.innerHTML = `<strong class="text-emerald-300">✓ VALID!</strong> Verifier hanya menjumlahkan ${chosen.join(' + ')} = ${sum} dalam <strong>${chosen.length} operasi (O(n))</strong>. Sangat cepat diverifikasi!`;
                    ssFeedbackEl.className = 'p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200 leading-relaxed';
                } else {
                    ssFeedbackEl.innerHTML = `<strong class="text-rose-300">✕ BELUM TEPAT.</strong> Jumlah saat ini ${sum} (Target: ${ssState.target}). Verifier mengeceknya secara instan dalam O(n), tetapi mencari kombinasinya butuh banyak percobaan!`;
                    ssFeedbackEl.className = 'p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200 leading-relaxed';
                }
            });

            ssHintBtn.addEventListener('click', () => {
                ssState.selected = new Set(ssState.solutionIdx);
                ssCurrentSumEl.textContent = ssState.target;
                renderSubsetNumbers();
                const chosen = ssState.solutionIdx.map(i => ssState.nums[i]);
                ssFeedbackEl.innerHTML = `<strong class="text-emerald-300">✓ SOLUSI DITEMUKAN!</strong> Verifier cukup menjumlahkan ${chosen.join(' + ')} = ${ssState.target} dalam <strong>${chosen.length} operasi (O(n))</strong>.`;
                ssFeedbackEl.className = 'p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200 leading-relaxed';
            });

            ssNewBtn.addEventListener('click', generateSubsetSum);
            generateSubsetSum();

            /* -----------------------------------------------------------------
             * 7. INTERACTIVE QUIZ (5 QUESTIONS)
             * ----------------------------------------------------------------- */
            const quizQuestions = [
                {
                    q: '1. Bagaimana Time Complexity dan Space Complexity diukur secara formal dalam Teori Bahasa & Automata?',
                    options: [
                        'Menggunakan jumlah detik eksekusi pada prosesor Intel/AMD terbaru',
                        'Menggunakan jumlah langkah transisi dan jumlah sel tape Turing Machine terhadap panjang input n',
                        'Menggunakan jumlah baris kode program dalam bahasa Python atau C++',
                        'Menggunakan kapasitas RAM fisik pada komputer pengguna'
                    ],
                    correct: 1,
                    explanation: 'Tepat! Secara teoritis, Time Complexity adalah jumlah transisi (langkah) Turing Machine, sedangkan Space Complexity adalah jumlah sel tape yang digunakan terhadap panjang input n.'
                },
                {
                    q: '2. Mengapa mesin regex berbasis DFA (seperti Google RE2) terhindar dari insiden seperti Cloudflare 2019?',
                    options: [
                        'Karena DFA menggunakan memori tak terbatas seperti Turing Machine',
                        'Karena DFA melakukan backtracking secara acak',
                        'Karena DFA membaca input satu karakter per langkah dengan waktu linear O(n) tanpa backtracking',
                        'Karena DFA hanya bekerja pada bahasa Context-Free'
                    ],
                    correct: 2,
                    explanation: 'Benar! DFA memproses setiap karakter tepat satu kali sehingga menjamin kompleksitas waktu O(n) dan kebal terhadap catastrophic backtracking.'
                },
                {
                    q: '3. Dalam Hierarki Chomsky, model mesin apakah yang mengenali Context-Sensitive Language (Type 1) dengan ruang memori O(n)?',
                    options: [
                        'Finite State Automaton (FSA)',
                        'Pushdown Automaton (PDA)',
                        'Linear Bounded Automaton (LBA)',
                        'Unrestricted Turing Machine'
                    ],
                    correct: 2,
                    explanation: 'Tepat! Linear Bounded Automaton (LBA) adalah Turing Machine dengan panjang tape yang dibatasi secara linear terhadap ukuran input O(n).'
                },
                {
                    q: '4. Apa syarat suatu masalah digolongkan sebagai NP-Complete (seperti SAT pada Teorema Cook-Levin)?',
                    options: [
                        'Masalah tersebut mustahil diselesaikan oleh komputer (Undecidable)',
                        'Masalah tersebut berada di kelas P dan membutuhkan ruang O(1)',
                        'Masalah tersebut berada di kelas NP dan semua masalah di NP dapat direduksi ke masalah tersebut dalam waktu polinomial',
                        'Masalah tersebut hanya bisa diverifikasi dalam waktu eksponensial'
                    ],
                    correct: 2,
                    explanation: 'Benar! NP-Complete adalah irisan dari NP dan NP-Hard: solusinya mudah diverifikasi (di NP) dan setiap masalah NP lain bisa direduksi kepadanya dalam waktu polinomial.'
                },
                {
                    q: '5. Manakah pernyataan yang benar mengenai Halting Problem?',
                    options: [
                        'Halting Problem berada di kelas P',
                        'Halting Problem adalah contoh masalah NP-Hard yang bersifat Undecidable (tidak berada di NP)',
                        'Halting Problem bisa diselesaikan oleh Pushdown Automaton',
                        'Halting Problem mudah diverifikasi dalam waktu polinomial'
                    ],
                    correct: 1,
                    explanation: 'Tepat! Halting Problem terbukti Undecidable oleh Alan Turing, sehingga termasuk NP-Hard tetapi tidak berada di dalam kelas NP.'
                }
            ];

            const quizContainer = document.getElementById('quiz-container');
            const quizScoreEl = document.getElementById('quiz-score');
            const quizSummary = document.getElementById('quiz-summary');
            const quizFinalTitle = document.getElementById('quiz-final-title');
            const quizFinalDesc = document.getElementById('quiz-final-desc');
            const quizResetBtn = document.getElementById('quiz-reset-btn');

            let answeredCount = 0;
            let score = 0;

            function renderQuiz() {
                answeredCount = 0;
                score = 0;
                quizScoreEl.textContent = '0';
                quizSummary.classList.add('hidden');

                quizContainer.innerHTML = quizQuestions.map((item, qIdx) => `
                    <div class="glass-card rounded-2xl p-5 sm:p-6" id="q-card-${qIdx}">
                        <h4 class="font-bold text-white text-base mb-4">${item.q}</h4>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            ${item.options.map((opt, oIdx) => `
                                <button data-q="${qIdx}" data-o="${oIdx}" class="quiz-opt text-left p-3.5 rounded-xl bg-slate-900/80 border border-slate-700/80 hover:border-cyan-400/60 text-xs sm:text-sm text-slate-200 transition-all">
                                    <span class="font-mono text-cyan-400 font-bold mr-2">${String.fromCharCode(65 + oIdx)}.</span>${opt}
                                </button>
                            `).join('')}
                        </div>
                        <div id="q-fb-${qIdx}" class="hidden mt-4 p-3.5 rounded-xl text-xs leading-relaxed"></div>
                    </div>
                `).join('');

                document.querySelectorAll('.quiz-opt').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const qIdx = parseInt(btn.dataset.q, 10);
                        const oIdx = parseInt(btn.dataset.o, 10);
                        const card = document.getElementById(`q-card-${qIdx}`);
                        if (card.dataset.answered) return;
                        card.dataset.answered = 'true';

                        const item = quizQuestions[qIdx];
                        const isCorrect = oIdx === item.correct;
                        const fb = document.getElementById(`q-fb-${qIdx}`);

                        card.querySelectorAll('.quiz-opt').forEach((b, idx) => {
                            b.disabled = true;
                            b.classList.add('cursor-default');
                            if (idx === item.correct) {
                                b.className = 'quiz-opt text-left p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400 text-xs sm:text-sm text-emerald-100';
                            } else if (idx === oIdx && !isCorrect) {
                                b.className = 'quiz-opt text-left p-3.5 rounded-xl bg-rose-500/20 border border-rose-400 text-xs sm:text-sm text-rose-100';
                            } else {
                                b.classList.add('opacity-50');
                            }
                        });

                        if (isCorrect) {
                            score += 1;
                            quizScoreEl.textContent = score;
                            fb.className = 'mt-4 p-3.5 rounded-xl text-xs leading-relaxed bg-emerald-950/50 border border-emerald-500/40 text-emerald-200';
                        } else {
                            fb.className = 'mt-4 p-3.5 rounded-xl text-xs leading-relaxed bg-rose-950/50 border border-rose-500/40 text-rose-200';
                        }
                        fb.textContent = item.explanation;
                        fb.classList.remove('hidden');

                        answeredCount += 1;
                        if (answeredCount === quizQuestions.length) {
                            quizSummary.classList.remove('hidden');
                            quizFinalTitle.textContent = score === 5 ? 'Sempurna! 5 / 5 🎉' : `Skor Akhir Anda: ${score} / 5`;
                            quizFinalDesc.textContent = score >= 4
                                ? 'Pemahaman Anda tentang Computational Complexity dan hubungannya dengan Teori Bahasa & Automata sangat kuat!'
                                : 'Bagus! Coba ulas kembali bagian Big-O, Turing Machine, dan Diagram P/NP di atas lalu ulangi kuis.';
                        }
                    });
                });
            }

            quizResetBtn.addEventListener('click', renderQuiz);
            renderQuiz();
        }); 