/*
 * Story Hour Academy — Gamified Placement Test Engine
 *
 * Touch-first placement game for iPad, Android tablets, touchscreen laptops,
 * and desktop browsers. Persists progress in localStorage, tests phonograms
 * strictly in curriculum order, teaches missed answers with a 5-second visual
 * + audio animation, and exports a high-resolution PNG screenshot of unit results.
 */
(function (root) {
    'use strict';

    var STORAGE_KEY = 'sha_placement_progress_v1';
    var TEACH_DURATION_MS = 5000;
    var TEACH_REPLAY_AT_MS = 2400;
    var CORRECT_ADVANCE_MS = 950;
    var WRONG_WOBBLE_MS = 380;
    var CHOICES_COUNT = 4;

    var DATA = root.PLACEMENT_DATA;
    if (!DATA || !Array.isArray(DATA.units)) {
        return;
    }

    // ------------------------------------------------------------
    // Persistence helpers (localStorage with safe memory fallback)
    // ------------------------------------------------------------
    var memoryFallback = null;

    function createEmptyState() {
        return {
            version: 1,
            activeUnitId: DATA.units[0].id,
            sfxEnabled: true,
            units: {}
        };
    }

    function loadState() {
        var raw = null;
        try {
            raw = root.localStorage.getItem(STORAGE_KEY);
        } catch (err) {
            raw = memoryFallback;
        }
        if (!raw) return createEmptyState();
        try {
            var parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return createEmptyState();
            if (!parsed.units || typeof parsed.units !== 'object') parsed.units = {};
            if (typeof parsed.sfxEnabled !== 'boolean') parsed.sfxEnabled = true;
            if (!parsed.activeUnitId) parsed.activeUnitId = DATA.units[0].id;
            return parsed;
        } catch (err) {
            return createEmptyState();
        }
    }

    function saveState(state) {
        var serialized = JSON.stringify(state);
        memoryFallback = serialized;
        try {
            root.localStorage.setItem(STORAGE_KEY, serialized);
        } catch (err) {
            // Private browsing or quota full; memoryFallback still keeps session alive.
        }
    }

    function getUnitById(unitId) {
        for (var i = 0; i < DATA.units.length; i++) {
            if (DATA.units[i].id === unitId) return DATA.units[i];
        }
        return DATA.units[0];
    }

    function getNextUnit(unitId) {
        for (var i = 0; i < DATA.units.length; i++) {
            if (DATA.units[i].id === unitId) {
                return DATA.units[i + 1] || null;
            }
        }
        return null;
    }

    function getUnitState(state, unit) {
        var existing = state.units[unit.id];
        if (!existing || !Array.isArray(existing.results)) {
            return {
                currentIndex: 0,
                currentChoices: null,
                results: [],
                completed: false,
                completedAt: null,
                updatedAt: null
            };
        }
        // Guard against out-of-range index if curriculum data ever changes
        var maxLen = unit.items.length;
        if (existing.currentIndex > maxLen) {
            existing.currentIndex = maxLen;
        }
        if (existing.results.length >= maxLen && maxLen > 0) {
            existing.completed = true;
        }
        return existing;
    }

    function findNextUnfinishedUnit(state) {
        // Prefer any unit currently in progress
        for (var i = 0; i < DATA.units.length; i++) {
            var u = DATA.units[i];
            var us = getUnitState(state, u);
            if (!us.completed && us.results.length > 0) return u;
        }
        // Otherwise, the first unit not yet completed
        for (var j = 0; j < DATA.units.length; j++) {
            var u2 = DATA.units[j];
            var us2 = getUnitState(state, u2);
            if (!us2.completed) return u2;
        }
        return null;
    }

    function findLastCompletedUnit(state) {
        var last = null;
        for (var i = 0; i < DATA.units.length; i++) {
            var u = DATA.units[i];
            if (getUnitState(state, u).completed) last = u;
        }
        return last;
    }

    // ------------------------------------------------------------
    // Audio Engine (iOS/iPadOS Safari & Android Chrome safe)
    // ------------------------------------------------------------
    var AudioEngine = (function () {
        var player = new Audio();
        player.preload = 'auto';
        player.playsInline = true;

        var audioCtx = null;
        var playToken = 0;
        var unlocked = false;

        // Tiny silent WAV to prime HTMLAudioElement on first user tap
        var SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

        function ensureContext() {
            if (audioCtx) return audioCtx;
            var Ctx = root.AudioContext || root.webkitAudioContext;
            if (Ctx) {
                try {
                    audioCtx = new Ctx();
                } catch (err) {
                    audioCtx = null;
                }
            }
            return audioCtx;
        }

        function unlock() {
            if (!unlocked) {
                unlocked = true;
                try {
                    player.src = SILENT_WAV;
                    var p = player.play();
                    if (p && typeof p.then === 'function') {
                        p.then(function () {
                            player.pause();
                            player.currentTime = 0;
                        }).catch(function () {});
                    }
                } catch (err) {
                    // Ignore
                }
            }
            var ctx = ensureContext();
            if (ctx && ctx.state === 'suspended') {
                ctx.resume().catch(function () {});
            }
        }

        function stop() {
            playToken += 1;
            try {
                player.pause();
                player.currentTime = 0;
            } catch (err) {
                // Ignore
            }
        }

        function playUrl(url, callbacks) {
            callbacks = callbacks || {};
            var token = ++playToken;

            try {
                player.pause();
            } catch (err) {
                // Ignore
            }

            player.onended = function () {
                if (token !== playToken) return;
                if (callbacks.onEnd) callbacks.onEnd();
            };

            player.onerror = function () {
                if (token !== playToken) return;
                if (callbacks.onError) callbacks.onError();
            };

            player.src = url;
            try {
                player.currentTime = 0;
            } catch (err) {
                // Ignore before metadata loads
            }

            if (callbacks.onStart) callbacks.onStart();

            var playPromise = player.play();
            if (playPromise && typeof playPromise.then === 'function') {
                playPromise.catch(function () {
                    if (token !== playToken) return;
                    if (callbacks.onBlocked) callbacks.onBlocked();
                });
            }
        }

        function playTone(freq, startOffset, duration, gainLevel, type) {
            var ctx = ensureContext();
            if (!ctx) return;
            try {
                if (ctx.state === 'suspended') ctx.resume().catch(function () {});
                var now = ctx.currentTime + startOffset;
                var osc = ctx.createOscillator();
                var gain = ctx.createGain();
                osc.type = type || 'sine';
                osc.frequency.setValueAtTime(freq, now);
                gain.gain.setValueAtTime(0.0001, now);
                gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + duration + 0.03);
            } catch (err) {
                // Ignore Web Audio errors
            }
        }

        function playCorrectChime(enabled) {
            if (!enabled) return;
            // Warm, joyful C5 -> E5 -> G5 soft chime
            playTone(523.25, 0.00, 0.24, 0.14, 'triangle');
            playTone(659.25, 0.09, 0.26, 0.14, 'triangle');
            playTone(783.99, 0.18, 0.36, 0.12, 'sine');
        }

        function playGentleNudge(enabled) {
            if (!enabled) return;
            // Soft, encouraging wood-block / gentle drop (never harsh)
            playTone(392.0, 0.00, 0.18, 0.09, 'sine');
            playTone(329.63, 0.11, 0.24, 0.08, 'sine');
        }

        function playUnitFanfare(enabled) {
            if (!enabled) return;
            playTone(523.25, 0.00, 0.24, 0.13, 'triangle');
            playTone(659.25, 0.10, 0.24, 0.13, 'triangle');
            playTone(783.99, 0.20, 0.26, 0.13, 'triangle');
            playTone(1046.5, 0.32, 0.55, 0.15, 'triangle');
        }

        return {
            unlock: unlock,
            stop: stop,
            playUrl: playUrl,
            playCorrectChime: playCorrectChime,
            playGentleNudge: playGentleNudge,
            playUnitFanfare: playUnitFanfare
        };
    })();

    // ------------------------------------------------------------
    // Choice builder (smart distractors + Fisher-Yates shuffle)
    // ------------------------------------------------------------
    function shuffle(arr) {
        var copy = arr.slice();
        for (var i = copy.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = copy[i];
            copy[i] = copy[j];
            copy[j] = tmp;
        }
        return copy;
    }

    function getSoundKey(item) {
        return item.soundGroup || item.audioUrl || item.id;
    }

    function getLengthClass(display) {
        var len = String(display || '').length;
        if (len >= 6) return ' is-len-6';
        if (len === 5) return ' is-len-5';
        if (len === 4) return ' is-len-4';
        if (len === 3) return ' is-len-3';
        if (len === 2) return ' is-len-2';
        return '';
    }

    function buildChoicesForItem(unit, targetItem) {
        var targetSoundKey = getSoundKey(targetItem);
        var targetSylType = targetItem.syllableType || null;
        var eligible = unit.items.filter(function (it) {
            if (it.id === targetItem.id) return false;
            if (targetSylType) {
                var types = it.containsTypes || [it.syllableType];
                return types.indexOf(targetSylType) === -1;
            }
            return getSoundKey(it) !== targetSoundKey;
        });
        var eligibleIds = eligible.map(function (it) { return it.id; });
        var chosen = [targetItem.id];

        // Pick 1 confusable distractor if available and unambiguous
        var confusables = (targetItem.confusables || []).filter(function (id) {
            return eligibleIds.indexOf(id) !== -1;
        });
        if (confusables.length > 0) {
            var pickedConfusable = confusables[Math.floor(Math.random() * confusables.length)];
            chosen.push(pickedConfusable);
        }

        // Fill remaining slots with distinct random items from the same unit
        var pool = shuffle(eligibleIds.filter(function (id) {
            return chosen.indexOf(id) === -1;
        }));
        while (chosen.length < Math.min(CHOICES_COUNT, eligibleIds.length + 1) && pool.length > 0) {
            chosen.push(pool.shift());
        }

        return shuffle(chosen);
    }

    function uniqueMissedLessons(missed) {
        var seen = {};
        var list = [];
        missed.forEach(function (m) {
            if (!seen[m.lessonUrl]) {
                seen[m.lessonUrl] = true;
                list.push({ title: m.lessonTitle, url: m.lessonUrl });
            }
        });
        return list;
    }

    // ------------------------------------------------------------
    // High-DPI Native Canvas PNG Screenshot Generator
    // ------------------------------------------------------------
    function drawRoundedRect(ctx, x, y, w, h, r) {
        var radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    function wrapCanvasText(ctx, text, maxWidth) {
        var words = text.split(/\s+/);
        var lines = [];
        var current = '';
        for (var i = 0; i < words.length; i++) {
            var test = current ? current + ' ' + words[i] : words[i];
            if (ctx.measureText(test).width > maxWidth && current) {
                lines.push(current);
                current = words[i];
            } else {
                current = test;
            }
        }
        if (current) lines.push(current);
        return lines;
    }

    function formatDisplayDate(iso) {
        var d = iso ? new Date(iso) : new Date();
        if (isNaN(d.getTime())) d = new Date();
        try {
            return d.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (err) {
            return d.toISOString().slice(0, 10);
        }
    }

    function formatFileDate(iso) {
        var d = iso ? new Date(iso) : new Date();
        if (isNaN(d.getTime())) d = new Date();
        var yyyy = d.getFullYear();
        var mm = String(d.getMonth() + 1).padStart(2, '0');
        var dd = String(d.getDate()).padStart(2, '0');
        return yyyy + '-' + mm + '-' + dd;
    }

    function renderResultsCanvas(unit, unitState) {
        var results = unitState.results || [];
        var correctCount = results.filter(function (r) { return r.correct; }).length;
        var missed = results.filter(function (r) { return !r.correct; });
        var total = unit.items.length;

        var W = 1600;
        var cols = 4;
        var rows = Math.ceil(results.length / cols);
        var padX = 88;
        var gridTop = 380;
        var gapX = 24;
        var gapY = 24;
        var tileW = (W - padX * 2 - gapX * (cols - 1)) / cols;
        var tileH = 168;
        var gridH = rows * tileH + Math.max(0, rows - 1) * gapY;

        // Pre-measure practice lessons text so canvas height fits cleanly
        var tempCanvas = document.createElement('canvas');
        var tctx = tempCanvas.getContext('2d');
        tctx.font = '600 28px "Nunito", "Glacial Indifference", sans-serif';

        var missedLessons = uniqueMissedLessons(missed);
        var nextUnit = getNextUnit(unit.id);
        var lessonSummaryText = missedLessons.length === 0
            ? (nextUnit
                ? 'All ' + total + ' phonograms mastered! Ready to continue to Unit ' + nextUnit.number + ': ' + nextUnit.title + '.'
                : 'All ' + total + ' phonograms mastered! You completed the entire placement!')
            : missedLessons.map(function (l) { return l.title; }).join('  •  ');
        var summaryLines = wrapCanvasText(tctx, lessonSummaryText, W - padX * 2 - 72);
        var summaryBoxH = 112 + summaryLines.length * 40;

        var summaryTop = gridTop + gridH + 46;
        var H = summaryTop + summaryBoxH + 110;

        var canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        var ctx = canvas.getContext('2d');

        // Background parchment gradient
        var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, '#fdf9e7');
        bgGrad.addColorStop(1, '#f6eccb');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Outer storybook card
        drawRoundedRect(ctx, 40, 40, W - 80, H - 80, 34);
        ctx.fillStyle = '#fffdf5';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#e5d7b3';
        ctx.stroke();

        // Top banner gradient
        ctx.save();
        drawRoundedRect(ctx, 42, 42, W - 84, 290, 32);
        ctx.clip();
        var banGrad = ctx.createLinearGradient(42, 42, W - 42, 332);
        banGrad.addColorStop(0, '#eefaf8');
        banGrad.addColorStop(0.55, '#fdf9e7');
        banGrad.addColorStop(1, '#fcecc4');
        ctx.fillStyle = banGrad;
        ctx.fillRect(42, 42, W - 84, 290);
        ctx.restore();

        // Divider under banner
        ctx.beginPath();
        ctx.moveTo(42, 332);
        ctx.lineTo(W - 42, 332);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#e5d7b3';
        ctx.stroke();

        // Eyebrow text
        ctx.fillStyle = '#0f7f75';
        ctx.font = '800 24px "Nunito", "Glacial Indifference", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('STORY HOUR ACADEMY  •  PLACEMENT RESULTS', W / 2, 108);

        // Unit title
        ctx.fillStyle = '#33251a';
        ctx.font = '700 54px "Playfair Display", Georgia, serif';
        ctx.fillText('Unit ' + unit.number + ': ' + unit.title, W / 2, 182);

        // Score pill
        var scoreLabel = correctCount + ' / ' + total + ' Mastered';
        ctx.font = '800 34px "Nunito", "Glacial Indifference", sans-serif';
        var pillW = ctx.measureText(scoreLabel).width + 86;
        var pillH = 62;
        var pillX = (W - pillW) / 2;
        var pillY = 210;

        drawRoundedRect(ctx, pillX, pillY + 6, pillW, pillH, 31);
        ctx.fillStyle = '#073f3a';
        ctx.fill();

        drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 31);
        ctx.fillStyle = '#0f7f75';
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.fillText(scoreLabel, W / 2, pillY + 43);

        // Date stamp
        ctx.fillStyle = '#665545';
        ctx.font = '600 24px "Nunito", "Glacial Indifference", sans-serif';
        ctx.fillText('Completed ' + formatDisplayDate(unitState.completedAt), W / 2, 310);

        // Phonogram result cards in curriculum order
        for (var idx = 0; idx < results.length; idx++) {
            var item = results[idx];
            var col = idx % cols;
            var row = Math.floor(idx / cols);
            var x = padX + col * (tileW + gapX);
            var y = gridTop + row * (tileH + gapY);

            drawRoundedRect(ctx, x, y, tileW, tileH, 22);
            ctx.fillStyle = item.correct ? '#edf5e4' : '#fdf0e8';
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = item.correct ? '#9dc27e' : '#e7a07d';
            ctx.stroke();

            // IPA top-left
            ctx.textAlign = 'left';
            ctx.fillStyle = '#665545';
            ctx.font = '700 24px "Noto Sans", Arial, sans-serif';
            ctx.fillText(item.ipa, x + 22, y + 40);

            // Check / X badge top-right
            var cx = x + tileW - 34;
            var cy = y + 32;
            ctx.beginPath();
            ctx.arc(cx, cy, 18, 0, Math.PI * 2);
            ctx.fillStyle = item.correct ? '#4f7337' : '#d96b38';
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.font = '800 22px sans-serif';
            ctx.fillText(item.correct ? '✓' : '✕', cx, cy + 8);

            // Big phonogram or word glyph (scaled cleanly for 1-6+ characters)
            var glyphLen = String(item.display || '').length;
            var glyphPx = glyphLen >= 6 ? 44 : glyphLen === 5 ? 48 : glyphLen === 4 ? 54 : glyphLen === 3 ? 60 : glyphLen === 2 ? 66 : 72;
            ctx.fillStyle = '#33251a';
            ctx.font = '900 ' + glyphPx + 'px "Nunito", "Glacial Indifference", sans-serif';
            ctx.fillText(item.display, x + tileW / 2, y + 112);

            // Bottom status note
            ctx.font = '700 22px "Nunito", "Glacial Indifference", sans-serif';
            ctx.fillStyle = item.correct ? '#4f7337' : '#b44b1e';
            ctx.fillText(
                item.correct ? 'Mastered' : 'Tapped "' + item.selected + '"',
                x + tileW / 2,
                y + 148
            );
        }

        // Lessons to Practice summary box
        drawRoundedRect(ctx, padX, summaryTop, W - padX * 2, summaryBoxH, 24);
        ctx.fillStyle = missed.length === 0 ? '#eef9f7' : '#fdf9e7';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = missed.length === 0 ? '#98ded5' : '#e5d7b3';
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#33251a';
        ctx.font = '700 32px "Playfair Display", Georgia, serif';
        ctx.fillText(
            missed.length === 0 ? 'Next Step' : 'Lessons to Practice (in Curriculum Order)',
            padX + 36,
            summaryTop + 56
        );

        ctx.fillStyle = '#4e3f32';
        ctx.font = '600 28px "Nunito", "Glacial Indifference", sans-serif';
        for (var l = 0; l < summaryLines.length; l++) {
            ctx.fillText(summaryLines[l], padX + 36, summaryTop + 104 + l * 40);
        }

        // Footer watermark
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8b7965';
        ctx.font = '600 22px "Nunito", "Glacial Indifference", sans-serif';
        ctx.fillText('storyhouracademy.org/placement', W / 2, H - 62);

        return canvas;
    }

    function isTouchMobileOrTablet() {
        var ua = navigator.userAgent || '';
        var isIOS = /iPad|iPhone|iPod/.test(ua) ||
            (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        var isAndroid = /Android/i.test(ua);
        return isIOS || isAndroid;
    }

    function triggerBlobDownload(blob, fileName) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () {
            URL.revokeObjectURL(url);
        }, 4000);
    }

    function saveCanvasAsPng(canvas, fileName, shareTitle, shareText, onStatus) {
        var handleBlob = function (blob) {
            if (!blob) {
                if (onStatus) onStatus('Could not create the screenshot image. Please try again.');
                return;
            }

            // On iPad/iPhone/Android, offer the native Share sheet ("Save Image" to Photos / Files)
            if (isTouchMobileOrTablet() && navigator.share && navigator.canShare && typeof File === 'function') {
                try {
                    var file = new File([blob], fileName, { type: 'image/png' });
                    if (navigator.canShare({ files: [file] })) {
                        navigator.share({
                            files: [file],
                            title: shareTitle,
                            text: shareText
                        }).then(function () {
                            if (onStatus) onStatus('Screenshot saved!');
                        }).catch(function (err) {
                            if (err && err.name === 'AbortError') {
                                if (onStatus) onStatus('');
                                return;
                            }
                            triggerBlobDownload(blob, fileName);
                            if (onStatus) onStatus('Screenshot downloaded to your device!');
                        });
                        return;
                    }
                } catch (err) {
                    // Fall through to standard download
                }
            }

            triggerBlobDownload(blob, fileName);
            if (onStatus) onStatus('Screenshot saved as ' + fileName);
        };

        if (canvas.toBlob) {
            canvas.toBlob(handleBlob, 'image/png');
        } else {
            var dataUrl = canvas.toDataURL('image/png');
            var link = document.createElement('a');
            link.href = dataUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            if (onStatus) onStatus('Screenshot saved as ' + fileName);
        }
    }

    function saveResultsScreenshot(unit, unitState, onStatus) {
        var canvas = renderResultsCanvas(unit, unitState);
        var fileName = 'story-hour-academy-' + unit.id + '-results-' + formatFileDate(unitState.completedAt) + '.png';
        saveCanvasAsPng(
            canvas,
            fileName,
            'Story Hour Academy — Unit ' + unit.number + ' Results',
            'Unit ' + unit.number + ': ' + unit.title + ' placement results',
            onStatus
        );
    }

    function computeFinalSummary(state) {
        var totalTested = 0;
        var totalCorrect = 0;
        var completedUnits = 0;
        var allMissed = [];
        var unitRows = [];

        DATA.units.forEach(function (u) {
            var us = getUnitState(state, u);
            var res = us.results || [];
            var correct = res.filter(function (r) { return r.correct; }).length;
            var missed = res.filter(function (r) { return !r.correct; });
            if (us.completed) completedUnits += 1;
            if (res.length > 0) {
                totalTested += res.length;
                totalCorrect += correct;
                missed.forEach(function (m) { allMissed.push(m); });
            }
            unitRows.push({
                unit: u,
                state: us,
                correct: correct,
                total: u.items.length,
                missed: missed
            });
        });

        var missedLessons = uniqueMissedLessons(allMissed);
        return {
            totalTested: totalTested,
            totalCorrect: totalCorrect,
            completedUnits: completedUnits,
            totalUnits: DATA.units.length,
            allMissed: allMissed,
            missedLessons: missedLessons,
            unitRows: unitRows
        };
    }

    function renderFinalResultsCanvas(state) {
        var summary = computeFinalSummary(state);
        var W = 1600;
        var padX = 88;
        var rowsTop = 376;
        var rowH = 104;
        var rowGap = 18;
        var rowsBlockH = summary.unitRows.length * rowH + (summary.unitRows.length - 1) * rowGap;

        var tempCanvas = document.createElement('canvas');
        var tctx = tempCanvas.getContext('2d');
        tctx.font = '600 26px "Nunito", "Glacial Indifference", sans-serif';

        var practiceText = summary.missedLessons.length === 0
            ? (summary.completedUnits === summary.totalUnits
                ? 'All ' + summary.totalTested + ' skills mastered across every unit! Next up: Lesson 81 (The Schwa Sound).'
                : 'Every tested item was mastered! Complete any remaining units anytime.')
            : summary.missedLessons.map(function (l) { return l.title; }).join('  •  ');
        var practiceLines = wrapCanvasText(tctx, practiceText, W - padX * 2 - 72);
        var summaryBoxH = 112 + practiceLines.length * 38;

        var summaryTop = rowsTop + rowsBlockH + 40;
        var H = summaryTop + summaryBoxH + 110;

        var canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        var ctx = canvas.getContext('2d');

        var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, '#fdf9e7');
        bgGrad.addColorStop(1, '#f6eccb');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        drawRoundedRect(ctx, 40, 40, W - 80, H - 80, 34);
        ctx.fillStyle = '#fffdf5';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#e5d7b3';
        ctx.stroke();

        // Top celebratory banner
        ctx.save();
        drawRoundedRect(ctx, 42, 42, W - 84, 290, 32);
        ctx.clip();
        var banGrad = ctx.createLinearGradient(42, 42, W - 42, 332);
        banGrad.addColorStop(0, '#e7f8f5');
        banGrad.addColorStop(0.52, '#fdf8e2');
        banGrad.addColorStop(1, '#f8df9c');
        ctx.fillStyle = banGrad;
        ctx.fillRect(42, 42, W - 84, 290);
        ctx.restore();

        ctx.beginPath();
        ctx.moveTo(42, 332);
        ctx.lineTo(W - 42, 332);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#e5d7b3';
        ctx.stroke();

        ctx.fillStyle = '#0f7f75';
        ctx.font = '800 24px "Nunito", "Glacial Indifference", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('STORY HOUR ACADEMY  •  FINAL PLACEMENT RESULTS', W / 2, 108);

        ctx.fillStyle = '#33251a';
        ctx.font = '700 54px "Playfair Display", Georgia, serif';
        ctx.fillText('Placement Complete!', W / 2, 180);

        var scoreText = summary.totalCorrect + ' / ' + summary.totalTested + ' Mastered  •  ' +
            summary.completedUnits + ' of ' + summary.totalUnits + ' Units';
        ctx.font = '800 30px "Nunito", "Glacial Indifference", sans-serif';
        var pillW = ctx.measureText(scoreText).width + 80;
        var pillH = 60;
        var pillX = (W - pillW) / 2;
        var pillY = 208;

        drawRoundedRect(ctx, pillX, pillY + 6, pillW, pillH, 30);
        ctx.fillStyle = '#073f3a';
        ctx.fill();
        drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 30);
        ctx.fillStyle = '#0f7f75';
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(scoreText, W / 2, pillY + 41);

        ctx.fillStyle = '#665545';
        ctx.font = '600 24px "Nunito", "Glacial Indifference", sans-serif';
        ctx.fillText('Completed ' + formatDisplayDate(new Date().toISOString()), W / 2, 310);

        // Unit-by-unit rows
        for (var i = 0; i < summary.unitRows.length; i++) {
            var row = summary.unitRows[i];
            var y = rowsTop + i * (rowH + rowGap);
            var isPerfect = row.state.completed && row.missed.length === 0;
            var hasData = row.state.results.length > 0;

            drawRoundedRect(ctx, padX, y, W - padX * 2, rowH, 20);
            ctx.fillStyle = isPerfect ? '#edf5e4' : (hasData ? '#fdf9e7' : '#f8f5ec');
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = isPerfect ? '#9dc27e' : '#e5d7b3';
            ctx.stroke();

            ctx.textAlign = 'left';
            ctx.fillStyle = '#0f7f75';
            ctx.font = '800 22px "Nunito", "Glacial Indifference", sans-serif';
            ctx.fillText('UNIT ' + row.unit.number, padX + 28, y + 40);

            ctx.fillStyle = '#33251a';
            ctx.font = '700 30px "Playfair Display", Georgia, serif';
            ctx.fillText(row.unit.title, padX + 140, y + 42);

            ctx.font = '600 22px "Nunito", "Glacial Indifference", sans-serif';
            if (!hasData) {
                ctx.fillStyle = '#8b7965';
                ctx.fillText('Not tested yet', padX + 28, y + 80);
            } else if (row.missed.length === 0) {
                ctx.fillStyle = '#4f7337';
                ctx.fillText('All sounds mastered', padX + 28, y + 80);
            } else {
                ctx.fillStyle = '#b44b1e';
                var missedStr = 'Practice: ' + row.missed.map(function (m) { return m.display; }).join(', ');
                ctx.fillText(missedStr, padX + 28, y + 80);
            }

            // Right-side score pill
            var badgeTxt = hasData ? (row.correct + ' / ' + row.total) : '—';
            ctx.font = '800 26px "Nunito", "Glacial Indifference", sans-serif';
            var bw = Math.max(120, ctx.measureText(badgeTxt).width + 44);
            var bx = W - padX - bw - 24;
            var by = y + (rowH - 48) / 2;

            drawRoundedRect(ctx, bx, by, bw, 48, 24);
            ctx.fillStyle = isPerfect ? '#4f7337' : (hasData ? '#d96b38' : '#e5d7b3');
            ctx.fill();

            ctx.textAlign = 'center';
            ctx.fillStyle = hasData ? '#ffffff' : '#665545';
            ctx.fillText(badgeTxt, bx + bw / 2, by + 33);
        }

        // Bottom Lessons to Practice summary box
        drawRoundedRect(ctx, padX, summaryTop, W - padX * 2, summaryBoxH, 24);
        ctx.fillStyle = summary.missedLessons.length === 0 ? '#eef9f7' : '#fdf9e7';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = summary.missedLessons.length === 0 ? '#98ded5' : '#e5d7b3';
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#33251a';
        ctx.font = '700 32px "Playfair Display", Georgia, serif';
        ctx.fillText(
            summary.missedLessons.length === 0
                ? 'Recommended Next Step'
                : 'All Lessons to Practice (in Curriculum Order)',
            padX + 36,
            summaryTop + 56
        );

        ctx.fillStyle = '#4e3f32';
        ctx.font = '600 26px "Nunito", "Glacial Indifference", sans-serif';
        for (var l = 0; l < practiceLines.length; l++) {
            ctx.fillText(practiceLines[l], padX + 36, summaryTop + 102 + l * 38);
        }

        ctx.textAlign = 'center';
        ctx.fillStyle = '#8b7965';
        ctx.font = '600 22px "Nunito", "Glacial Indifference", sans-serif';
        ctx.fillText('storyhouracademy.org/placement', W / 2, H - 62);

        return canvas;
    }

    function saveFinalResultsScreenshot(state, onStatus) {
        var canvas = renderFinalResultsCanvas(state);
        var fileName = 'story-hour-academy-final-placement-results-' + formatFileDate(new Date().toISOString()) + '.png';
        saveCanvasAsPng(
            canvas,
            fileName,
            'Story Hour Academy — Final Placement Results',
            'Final placement results from Story Hour Academy',
            onStatus
        );
    }

    // ------------------------------------------------------------
    // Desktop / Laptop "Close the Gaps" Plan Builder (Final Results)
    // ------------------------------------------------------------
    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function csvField(value) {
        var s = String(value == null ? '' : value).replace(/[\r\n]+/g, ' ');
        if (/[",]/.test(s) || /^\s|\s$/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
        return s;
    }

    function csvRow(fields) {
        return fields.map(csvField).join(',');
    }

    function buildFinalCloseTheGapsPlan(state) {
        var SITE = 'https://www.storyhouracademy.org';
        var lessonMap = {};
        var missedUnit6 = false;

        DATA.units.forEach(function (u) {
            var us = getUnitState(state, u);
            (us.results || []).forEach(function (res) {
                if (res.correct) return;
                if (u.kind === 'syllable') missedUnit6 = true;
                var num = Number(res.lessonNumber);
                if (!lessonMap[num]) {
                    lessonMap[num] = {
                        lessonNumber: num,
                        slug: res.lessonUrl.replace(/^\//, ''),
                        url: SITE + res.lessonUrl,
                        title: res.lessonTitle,
                        practice: []
                    };
                }
                var label = u.kind === 'syllable'
                    ? (res.ipa + ' syllables ("' + res.display + '")')
                    : res.display;
                if (lessonMap[num].practice.indexOf(label) === -1) {
                    lessonMap[num].practice.push(label);
                }
            });
        });

        var lessonNumbers = Object.keys(lessonMap).map(Number).sort(function (a, b) { return a - b; });
        var lessons = lessonNumbers.map(function (num) {
            var entry = lessonMap[num];
            return {
                kind: 'lesson',
                slug: entry.slug,
                url: entry.url,
                title: entry.title,
                description: 'Work through each activity in this lesson. Practice: ' + entry.practice.join(', ') + '.'
            };
        });

        var closingSteps = [];
        if (missedUnit6) {
            closingSteps.push({
                kind: 'test',
                slug: 'test-8',
                url: SITE + '/test-8',
                title: 'Mastery Test of Syllable Types',
                description: 'Take the Syllable Types mastery test to check that the gaps are closed. Show your teacher the results.'
            });
        }
        closingSteps.push({
            kind: 'test',
            slug: 'test-10',
            url: SITE + '/test-10',
            title: 'Mastery Test of 75 Phonograms',
            description: 'Take the mastery test to check that the gaps are closed. Show your teacher the results.'
        });

        return {
            allCorrect: lessons.length === 0,
            lessons: lessons,
            closingSteps: closingSteps,
            items: lessons.length ? lessons.concat(closingSteps) : [],
            name: 'Story Hour Academy: Closing the Gaps after the Placement Game',
            description: 'Custom Story Hour Academy curriculum covering every lesson needed from the Placement Game, in curriculum order. Free and public domain at storyhouracademy.org.',
            fileName: 'story-hour-academy-closing-the-gaps-placement.csv'
        };
    }

    function finalCloseTheGapsToCsv(plan) {
        var rows = [
            csvRow(['Name', plan.name]),
            csvRow(['Description', plan.description]),
            csvRow(['Publisher', 'Story Hour Academy']),
            csvRow(['Grade Level', 'Any']),
            csvRow(['Link', 'https://www.storyhouracademy.org/placement']),
            '',
            csvRow(['Title', 'Description', 'Action', 'URL'])
        ];
        plan.items.forEach(function (item) {
            rows.push(csvRow([item.title, item.description, 'Do', item.url]));
        });
        return rows.join('\r\n') + '\r\n';
    }

    function renderFinalCloseTheGaps(container, state) {
        if (!container) return;
        // Desktop & laptop only — hide on phones and tablets (iPad/iPhone/Android)
        if (isTouchMobileOrTablet()) {
            container.innerHTML = '';
            return;
        }

        var plan = buildFinalCloseTheGapsPlan(state);
        var html = '<h2 class="close-gaps-title" id="finalCloseGapsTitle">Close the Gaps</h2>';

        if (plan.allCorrect) {
            html += '<p>Every tested answer was right, so there are no gaps to close! ' +
                'Your student has mastered all tested phonograms and syllable types.</p>' +
                '<p>If your student hasn\'t covered it yet, the one untestable lesson in the course is ' +
                '<a href="/lesson-81">Lesson 81: The Schwa Sound</a>.</p>';
            container.innerHTML = html;
            return;
        }

        var count = plan.lessons.length;
        var ending = plan.closingSteps.map(function (s) { return s.title; }).join(' and ') + '.';
        html += '<p>Here is a complete plan made from your placement results. It gathers all ' +
            (count === 1 ? '1 lesson' : count + ' lessons') +
            ' your student still needs across the curriculum, then ends with the ' + escapeHtml(ending) + '</p>' +
            '<ol class="close-gaps-list">' + plan.items.map(function (item) {
                return '<li class="close-gaps-item close-gaps-' + item.kind + '">' +
                    '<a href="/' + escapeHtml(item.slug) + '">' + escapeHtml(item.title) + '</a></li>';
            }).join('') + '</ol>' +
            '<div class="close-gaps-actions"><button type="button" class="primary-button close-gaps-download">' +
            '<i class="fas fa-download"></i> Download the Plan</button></div>' +
            '<h3 class="close-gaps-subtitle">Use it free in Lesson Hollow</h3>' +
            '<p><a href="https://lessonhollow.com" target="_blank" rel="noopener">Lesson Hollow</a> ' +
            'turns this plan into a daily checklist for your child.</p>' +
            '<ol class="close-gaps-steps">' +
            '<li>Download the plan. It is a small spreadsheet file, called a comma-separated values (CSV) file.</li>' +
            '<li>Sign up free at <a href="https://lessonhollow.com" target="_blank" rel="noopener">lessonhollow.com</a>. No credit card needed.</li>' +
            '<li>Switch to your child\'s Player View, open Curriculums, click New Curriculum, choose the CSV Upload tab, and add the file.</li>' +
            '<li>Enroll your child. Their first curriculum is free.</li>' +
            '</ol>' +
            '<p class="close-gaps-note">This plan is made right here in your browser. Nothing about your student is saved or sent anywhere.</p>';

        container.innerHTML = html;
        var btn = container.querySelector('.close-gaps-download');
        if (btn) {
            btn.addEventListener('click', function () {
                var blob = new Blob([finalCloseTheGapsToCsv(plan)], { type: 'text/csv;charset=utf-8' });
                triggerBlobDownload(blob, plan.fileName);
            });
        }
    }

    // ------------------------------------------------------------
    // Main UI Controller
    // ------------------------------------------------------------
    function initPlacementApp() {
        var state = loadState();
        var activeUnit = getUnitById(state.activeUnitId);
        if (!activeUnit || activeUnit.status !== 'ready') {
            activeUnit = DATA.units[0];
            state.activeUnitId = activeUnit.id;
        }

        // Screen elements
        var hubScreen = document.getElementById('hubScreen');
        var resultsScreen = document.getElementById('resultsScreen');
        var finalResultsScreen = document.getElementById('finalResultsScreen');
        var gameStage = document.getElementById('gameStage');

        // Hub elements
        var hubStatusMount = document.getElementById('hubStatusMount');
        var hubActionsMount = document.getElementById('hubActionsMount');
        var hubResetConfirm = document.getElementById('hubResetConfirm');
        var hubResetMessage = document.getElementById('hubResetMessage');
        var confirmResetBtn = document.getElementById('confirmResetBtn');
        var cancelResetBtn = document.getElementById('cancelResetBtn');
        var unitPathGrid = document.getElementById('unitPathGrid');

        // Game stage elements
        var exitStageBtn = document.getElementById('exitStageBtn');
        var sfxToggleBtn = document.getElementById('sfxToggleBtn');
        var stageProgressLabel = document.getElementById('stageProgressLabel');
        var stageStones = document.getElementById('stageStones');
        var soundPlayBtn = document.getElementById('soundPlayBtn');
        var syllablePromptPill = document.getElementById('syllablePromptPill');
        var soundHint = document.getElementById('soundHint');
        var choicesGrid = document.getElementById('choicesGrid');

        // 5-second teaching overlay elements
        var teachOverlay = document.getElementById('teachOverlay');
        var teachHeroWrap = document.getElementById('teachHeroWrap');
        var teachHeroTile = document.getElementById('teachHeroTile');
        var teachHeroGlyph = document.getElementById('teachHeroGlyph');
        var teachCaption = document.getElementById('teachCaption');
        var teachSubcaption = document.getElementById('teachSubcaption');
        var teachTimerFill = document.getElementById('teachTimerFill');
        var teachTimerCount = document.getElementById('teachTimerCount');

        // Results elements
        var resultsUnitTag = document.getElementById('resultsUnitTag');
        var resultsHeading = document.getElementById('resultsHeading');
        var resultsScoreBadge = document.getElementById('resultsScoreBadge');
        var resultsDate = document.getElementById('resultsDate');
        var saveScreenshotBtn = document.getElementById('saveScreenshotBtn');
        var continueNextUnitBtn = document.getElementById('continueNextUnitBtn');
        var screenshotToast = document.getElementById('screenshotToast');
        var resultsSectionTitle = document.getElementById('resultsSectionTitle');
        var resultsPhonogramGrid = document.getElementById('resultsPhonogramGrid');
        var resultsLessonsBox = document.getElementById('resultsLessonsBox');
        var resultsFinalBtn = document.getElementById('resultsFinalBtn');
        var playUnitAgainBtn = document.getElementById('playUnitAgainBtn');
        var backToHubBtn = document.getElementById('backToHubBtn');

        // Final results elements
        var finalResultsHeading = document.getElementById('finalResultsHeading');
        var finalScoreBadge = document.getElementById('finalScoreBadge');
        var finalUnitsBadge = document.getElementById('finalUnitsBadge');
        var finalResultsDate = document.getElementById('finalResultsDate');
        var saveFinalScreenshotBtn = document.getElementById('saveFinalScreenshotBtn');
        var finalRecommendedLink = document.getElementById('finalRecommendedLink');
        var finalScreenshotToast = document.getElementById('finalScreenshotToast');
        var finalSummaryBox = document.getElementById('finalSummaryBox');
        var finalUnitsList = document.getElementById('finalUnitsList');
        var finalCloseTheGaps = document.getElementById('finalCloseTheGaps');
        var finalBackToHubBtn = document.getElementById('finalBackToHubBtn');

        // Active session timers & guards
        var isLocked = false;
        var pendingTimeouts = [];
        var teachRafId = null;
        var currentTeachingItem = null;

        function clearTimers() {
            while (pendingTimeouts.length > 0) {
                clearTimeout(pendingTimeouts.pop());
            }
            if (teachRafId !== null) {
                cancelAnimationFrame(teachRafId);
                teachRafId = null;
            }
            currentTeachingItem = null;
            teachOverlay.classList.remove('is-active');
            teachHeroWrap.classList.remove('is-speaking');
            soundPlayBtn.classList.remove('is-playing', 'needs-tap');
        }

        function schedule(fn, ms) {
            var id = setTimeout(fn, ms);
            pendingTimeouts.push(id);
            return id;
        }

        function updateSfxButton() {
            var icon = sfxToggleBtn.querySelector('i');
            if (state.sfxEnabled) {
                icon.className = 'fas fa-music';
                sfxToggleBtn.setAttribute('aria-label', 'Sound effects on. Tap to turn off.');
                sfxToggleBtn.setAttribute('title', 'Chimes: On');
            } else {
                icon.className = 'fas fa-volume-xmark';
                sfxToggleBtn.setAttribute('aria-label', 'Sound effects off. Tap to turn on.');
                sfxToggleBtn.setAttribute('title', 'Chimes: Off');
            }
        }

        function setScreen(screenName) {
            clearTimers();
            AudioEngine.stop();
            hubResetConfirm.classList.remove('is-open');

            hubScreen.classList.toggle('is-active', screenName === 'hub');
            resultsScreen.classList.toggle('is-active', screenName === 'results');
            finalResultsScreen.classList.toggle('is-active', screenName === 'final');
            gameStage.classList.toggle('is-active', screenName === 'game');
            document.body.classList.toggle('placement-playing', screenName === 'game');

            if (screenName !== 'game') {
                root.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }

        // --------------------------------------------------------
        // Render Screen 1: Hub / Welcome / Resume
        // --------------------------------------------------------
        function renderHubStepper(focusUnit) {
            var strip = document.createElement('div');
            strip.className = 'hub-stepper';
            strip.setAttribute('aria-label', 'Placement units');

            DATA.units.forEach(function (u, idx) {
                var us = getUnitState(state, u);
                var pill = document.createElement('button');
                pill.type = 'button';
                pill.className = 'hub-step-pill';
                if (us.completed) pill.classList.add('is-done');
                else if (focusUnit && focusUnit.id === u.id) pill.classList.add('is-next');
                else if (us.results.length > 0) pill.classList.add('is-progress');

                pill.title = 'Unit ' + u.number + ': ' + u.title;
                pill.innerHTML =
                    (us.completed
                        ? '<i class="fas fa-check" aria-hidden="true"></i> '
                        : (focusUnit && focusUnit.id === u.id ? '<i class="fas fa-play" aria-hidden="true"></i> ' : '')) +
                    'U' + u.number;

                pill.addEventListener('click', function () {
                    AudioEngine.unlock();
                    activeUnit = u;
                    state.activeUnitId = u.id;
                    saveState(state);
                    if (us.completed) showResults(u);
                    else startOrResumeUnit(u);
                });

                strip.appendChild(pill);

                if (idx < DATA.units.length - 1) {
                    var sep = document.createElement('span');
                    sep.className = 'hub-step-sep';
                    sep.setAttribute('aria-hidden', 'true');
                    sep.innerHTML = '&rsaquo;';
                    strip.appendChild(sep);
                }
            });

            var lastUnit = DATA.units[DATA.units.length - 1];
            var anyCompletedCount = DATA.units.filter(function (u) {
                return getUnitState(state, u).completed;
            }).length;
            if (getUnitState(state, lastUnit).completed || anyCompletedCount >= 2) {
                var finalSep = document.createElement('span');
                finalSep.className = 'hub-step-sep';
                finalSep.setAttribute('aria-hidden', 'true');
                finalSep.innerHTML = '&rsaquo;';
                strip.appendChild(finalSep);

                var finalPill = document.createElement('button');
                finalPill.type = 'button';
                finalPill.className = 'hub-step-pill is-final';
                finalPill.title = 'See Final Results for All Units';
                finalPill.innerHTML = '<i class="fas fa-trophy" aria-hidden="true"></i> Final';
                finalPill.addEventListener('click', function () {
                    AudioEngine.unlock();
                    showFinalResults();
                });
                strip.appendChild(finalPill);
            }

            return strip;
        }

        function renderHub() {
            var nextUnfinished = findNextUnfinishedUnit(state);
            var lastCompleted = findLastCompletedUnit(state);
            var completedCount = DATA.units.filter(function (u) {
                return getUnitState(state, u).completed;
            }).length;

            // Focus the hero above the fold on the true next step
            var unit = nextUnfinished || activeUnit;
            activeUnit = unit;
            var uState = getUnitState(state, unit);
            var total = unit.items.length;
            var answered = uState.results.length;

            hubStatusMount.innerHTML = '';
            hubActionsMount.innerHTML = '';
            if (hubResetMessage) {
                hubResetMessage.textContent = 'Start Unit ' + unit.number + ' from the beginning?';
            }

            // Always show compact clickable unit path above the fold
            hubStatusMount.appendChild(renderHubStepper(nextUnfinished));

            if (!nextUnfinished) {
                // Every phonogram unit completed!
                var allDoneBox = document.createElement('div');
                allDoneBox.className = 'hub-status-box is-complete';
                allDoneBox.innerHTML =
                    '<div class="hub-status-heading">' +
                        '<span><i class="fas fa-trophy" style="color:#e89b38"></i> All Phonogram Units Complete!</span>' +
                        '<span class="hub-status-pill">' + completedCount + ' / ' + DATA.units.length + ' Units</span>' +
                    '</div>' +
                    '<div class="hub-progress-track"><div class="hub-progress-fill" style="width:100%"></div></div>' +
                    '<p class="hub-status-detail">Tap any unit above to review saved results or play it again.</p>';
                hubStatusMount.appendChild(allDoneBox);

                var reviewLastBtn = document.createElement('button');
                reviewLastBtn.type = 'button';
                reviewLastBtn.className = 'pl-btn pl-btn-primary pl-btn-lg';
                reviewLastBtn.innerHTML = '<i class="fas fa-trophy"></i> See Final Results';
                reviewLastBtn.addEventListener('click', function () {
                    AudioEngine.unlock();
                    showFinalResults();
                });
                hubActionsMount.appendChild(reviewLastBtn);
            } else if (answered > 0) {
                // Resuming mid-unit
                var pct = Math.round((answered / total) * 100);
                var resumeBox = document.createElement('div');
                resumeBox.className = 'hub-status-box is-resume';
                resumeBox.innerHTML =
                    '<div class="hub-status-heading">' +
                        '<span><i class="fas fa-bookmark" style="color:#0f7f75"></i> Pick Up Where You Left Off</span>' +
                        '<span class="hub-status-pill">Unit ' + unit.number + ' &bull; ' + answered + '/' + total + '</span>' +
                    '</div>' +
                    '<div class="hub-progress-track"><div class="hub-progress-fill" style="width:' + pct + '%"></div></div>' +
                    '<p class="hub-status-detail"><strong>Unit ' + unit.number + ': ' + unit.title + '</strong> &mdash; next up: phonogram #' + (uState.currentIndex + 1) + ' of ' + total + '.</p>';
                hubStatusMount.appendChild(resumeBox);

                var keepGoingBtn = document.createElement('button');
                keepGoingBtn.type = 'button';
                keepGoingBtn.className = 'pl-btn pl-btn-primary pl-btn-lg';
                keepGoingBtn.innerHTML = 'Continue Unit ' + unit.number + ' <i class="fas fa-arrow-right"></i>';
                keepGoingBtn.addEventListener('click', function () {
                    AudioEngine.unlock();
                    startOrResumeUnit(unit);
                });
                hubActionsMount.appendChild(keepGoingBtn);

                var startOverBtn = document.createElement('button');
                startOverBtn.type = 'button';
                startOverBtn.className = 'pl-btn pl-btn-ghost';
                startOverBtn.innerHTML = '<i class="fas fa-rotate-left"></i> Restart Unit ' + unit.number;
                startOverBtn.addEventListener('click', function () {
                    hubResetConfirm.classList.add('is-open');
                });
                hubActionsMount.appendChild(startOverBtn);
            } else if (lastCompleted) {
                // Finished previous unit(s) — clear path above the fold to continue right into the next unit!
                var lastState = getUnitState(state, lastCompleted);
                var lastCorrect = lastState.results.filter(function (r) { return r.correct; }).length;
                var overallPct = Math.round((completedCount / DATA.units.length) * 100);

                var nextBox = document.createElement('div');
                nextBox.className = 'hub-status-box is-complete';
                nextBox.innerHTML =
                    '<div class="hub-status-heading">' +
                        '<span><i class="fas fa-star" style="color:#e89b38"></i> Unit ' + lastCompleted.number + ' Complete (' + lastCorrect + '/' + lastCompleted.items.length + ')</span>' +
                        '<span class="hub-status-pill">Next: Unit ' + unit.number + '</span>' +
                    '</div>' +
                    '<div class="hub-progress-track"><div class="hub-progress-fill" style="width:' + overallPct + '%"></div></div>' +
                    '<p class="hub-status-detail">Ready to keep going? Continue directly into <strong>Unit ' + unit.number + ': ' + unit.title + '</strong> (' + total + ' sounds).</p>';
                hubStatusMount.appendChild(nextBox);

                var continueBtn = document.createElement('button');
                continueBtn.type = 'button';
                continueBtn.className = 'pl-btn pl-btn-primary pl-btn-lg';
                continueBtn.innerHTML = 'Continue to Unit ' + unit.number + ' <i class="fas fa-arrow-right"></i>';
                continueBtn.addEventListener('click', function () {
                    AudioEngine.unlock();
                    startOrResumeUnit(unit);
                });
                hubActionsMount.appendChild(continueBtn);

                var viewLastBtn = document.createElement('button');
                viewLastBtn.type = 'button';
                viewLastBtn.className = 'pl-btn pl-btn-outline';
                viewLastBtn.innerHTML = '<i class="fas fa-award"></i> See Unit ' + lastCompleted.number + ' Results';
                viewLastBtn.addEventListener('click', function () {
                    AudioEngine.unlock();
                    showResults(lastCompleted);
                });
                hubActionsMount.appendChild(viewLastBtn);

                var lastUnitInList = DATA.units[DATA.units.length - 1];
                if (completedCount >= 2 || getUnitState(state, lastUnitInList).completed) {
                    var allUnitsBtn = document.createElement('button');
                    allUnitsBtn.type = 'button';
                    allUnitsBtn.className = 'pl-btn pl-btn-honey';
                    allUnitsBtn.innerHTML = '<i class="fas fa-trophy"></i> Final Results (All Units)';
                    allUnitsBtn.addEventListener('click', function () {
                        AudioEngine.unlock();
                        showFinalResults();
                    });
                    hubActionsMount.appendChild(allUnitsBtn);
                }
            } else {
                // Brand new session — start Unit 1
                var freshBox = document.createElement('div');
                freshBox.className = 'hub-status-box';
                freshBox.innerHTML =
                    '<div class="hub-status-heading">' +
                        '<span>Unit ' + unit.number + ': ' + unit.title + '</span>' +
                        '<span class="hub-status-pill">' + total + ' Sounds</span>' +
                    '</div>' +
                    '<p class="hub-status-detail">Listen to each sound and tap the matching letter tile. Your spot is saved automatically if you take a break.</p>';
                hubStatusMount.appendChild(freshBox);

                var startBtn = document.createElement('button');
                startBtn.type = 'button';
                startBtn.className = 'pl-btn pl-btn-primary pl-btn-lg';
                startBtn.innerHTML = '<i class="fas fa-play"></i> Let\'s Play!';
                startBtn.addEventListener('click', function () {
                    AudioEngine.unlock();
                    startOrResumeUnit(unit);
                });
                hubActionsMount.appendChild(startBtn);

                var hearDirBtn = document.createElement('button');
                hearDirBtn.type = 'button';
                hearDirBtn.className = 'pl-btn pl-btn-outline';
                hearDirBtn.innerHTML = '<i class="fas fa-volume-high"></i> Hear Directions';
                hearDirBtn.addEventListener('click', function () {
                    AudioEngine.unlock();
                    AudioEngine.playUrl(DATA.instructionsAudioUrl);
                });
                hubActionsMount.appendChild(hearDirBtn);
            }

            // Render unit roadmap cards
            unitPathGrid.innerHTML = '';
            DATA.units.forEach(function (u) {
                var us = getUnitState(state, u);
                var card = document.createElement('div');
                var isReady = u.status === 'ready' && u.items.length > 0;
                var statusTag = 'Coming Soon';
                var extraClass = isReady ? ' is-ready' : ' is-coming-soon';

                if (isReady) {
                    if (us.completed) {
                        var score = us.results.filter(function (r) { return r.correct; }).length;
                        statusTag = score + '/' + u.items.length + ' Done';
                        extraClass += ' is-completed';
                    } else if (us.results.length > 0) {
                        statusTag = us.results.length + '/' + u.items.length + ' In Progress';
                    } else {
                        statusTag = 'Ready';
                    }
                }

                card.className = 'unit-path-card' + extraClass;
                card.innerHTML =
                    '<div class="unit-path-top">' +
                        '<span class="unit-badge">Unit ' + u.number + '</span>' +
                        '<span class="unit-state-tag">' + statusTag + '</span>' +
                    '</div>' +
                    '<p class="unit-path-name">' + u.title + '</p>' +
                    '<p class="unit-path-meta">' + u.subtitle + '</p>';

                if (isReady) {
                    card.setAttribute('role', 'button');
                    card.setAttribute('tabindex', '0');
                    var openUnit = function () {
                        AudioEngine.unlock();
                        activeUnit = u;
                        state.activeUnitId = u.id;
                        saveState(state);
                        if (us.completed) {
                            showResults(u);
                        } else {
                            startOrResumeUnit(u);
                        }
                    };
                    card.addEventListener('click', openUnit);
                    card.addEventListener('keydown', function (e) {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openUnit();
                        }
                    });
                }

                unitPathGrid.appendChild(card);
            });
        }

        // --------------------------------------------------------
        // Screen 2: Active Game Stage
        // --------------------------------------------------------
        function startOrResumeUnit(unit) {
            activeUnit = unit;
            state.activeUnitId = unit.id;
            var uState = getUnitState(state, unit);
            state.units[unit.id] = uState;

            if (uState.completed || uState.currentIndex >= unit.items.length) {
                showResults(unit);
                return;
            }

            saveState(state);
            setScreen('game');
            renderCurrentQuestion(true);
        }

        function resetUnitAndStart(unit) {
            activeUnit = unit;
            state.activeUnitId = unit.id;
            state.units[unit.id] = {
                currentIndex: 0,
                currentChoices: null,
                results: [],
                completed: false,
                completedAt: null,
                updatedAt: new Date().toISOString()
            };
            saveState(state);
            setScreen('game');
            renderCurrentQuestion(true);
        }

        function renderProgressStones(unit, currentIndex) {
            var total = unit.items.length;
            stageProgressLabel.innerHTML =
                'Unit ' + unit.number + ' &bull; <strong>' + (currentIndex + 1) + '</strong> of ' + total;

            stageStones.innerHTML = '';
            for (var i = 0; i < total; i++) {
                var stone = document.createElement('span');
                stone.className = 'stage-stone';
                if (i < currentIndex) stone.classList.add('is-done');
                else if (i === currentIndex) stone.classList.add('is-current');
                stageStones.appendChild(stone);
            }
        }

        function playQuestionAudio(item) {
            var isSyllable = activeUnit && activeUnit.kind === 'syllable';
            soundPlayBtn.classList.remove('needs-tap');
            soundHint.textContent = 'Listening...';
            AudioEngine.playUrl(item.promptAudioUrl || item.audioUrl, {
                onStart: function () {
                    soundPlayBtn.classList.add('is-playing');
                },
                onEnd: function () {
                    soundPlayBtn.classList.remove('is-playing');
                    soundHint.textContent = isSyllable
                        ? 'Tap the word with this syllable type, or tap play to hear again'
                        : 'Tap the matching letter, or tap play to hear again';
                },
                onBlocked: function () {
                    soundPlayBtn.classList.remove('is-playing');
                    soundPlayBtn.classList.add('needs-tap');
                    soundHint.textContent = 'Tap the big play button to hear the prompt';
                },
                onError: function () {
                    soundPlayBtn.classList.remove('is-playing');
                    soundPlayBtn.classList.add('needs-tap');
                    soundHint.textContent = 'Tap the play button to try the sound again';
                }
            });
        }

        function renderCurrentQuestion(autoPlay) {
            clearTimers();
            isLocked = false;

            var unit = activeUnit;
            var uState = getUnitState(state, unit);

            if (uState.currentIndex >= unit.items.length) {
                uState.completed = true;
                uState.completedAt = uState.completedAt || new Date().toISOString();
                state.units[unit.id] = uState;
                saveState(state);
                handleUnitFinished(unit);
                return;
            }

            var item = unit.items[uState.currentIndex];
            renderProgressStones(unit, uState.currentIndex);

            if (syllablePromptPill) {
                if (unit.kind === 'syllable' && item.syllableLabel) {
                    syllablePromptPill.textContent = 'Find the ' + item.syllableLabel;
                    syllablePromptPill.style.display = 'inline-flex';
                } else {
                    syllablePromptPill.textContent = '';
                    syllablePromptPill.style.display = 'none';
                }
            }

            // Reuse saved choices if returning to the same question; otherwise build & save them
            var validSaved = Array.isArray(uState.currentChoices) &&
                uState.currentChoices.length === Math.min(CHOICES_COUNT, unit.items.length) &&
                uState.currentChoices.indexOf(item.id) !== -1;

            if (!validSaved) {
                uState.currentChoices = buildChoicesForItem(unit, item);
                uState.updatedAt = new Date().toISOString();
                state.units[unit.id] = uState;
                saveState(state);
            }

            choicesGrid.innerHTML = '';
            uState.currentChoices.forEach(function (choiceId) {
                var choiceItem = unit.items.find(function (it) { return it.id === choiceId; });
                if (!choiceItem) return;

                var tile = document.createElement('button');
                tile.type = 'button';
                tile.className = 'phonogram-tile' + getLengthClass(choiceItem.display);
                tile.dataset.phonogramId = choiceItem.id;
                tile.setAttribute('aria-label', (unit.kind === 'syllable' ? 'Word ' : 'Phonogram ') + choiceItem.display);
                tile.innerHTML = '<span class="tile-glyph">' + choiceItem.display + '</span>';

                tile.addEventListener('click', function () {
                    handleTileChoice(tile, choiceItem, item);
                });

                choicesGrid.appendChild(tile);
            });

            if (autoPlay) {
                playQuestionAudio(item);
            } else {
                soundHint.textContent = 'Tap the big play button to hear the prompt';
            }
        }

        function spawnCelebrationStars(tile) {
            var burst = document.createElement('div');
            burst.className = 'celebration-burst';
            var vectors = [
                { tx: '-75px', ty: '-70px', icon: '★' },
                { tx: '75px', ty: '-68px', icon: '★' },
                { tx: '-88px', ty: '18px', icon: '✦' },
                { tx: '88px', ty: '22px', icon: '✦' },
                { tx: '0px', ty: '-95px', icon: '★' },
                { tx: '-42px', ty: '78px', icon: '✦' },
                { tx: '48px', ty: '75px', icon: '★' }
            ];
            vectors.forEach(function (v, idx) {
                var star = document.createElement('span');
                star.className = 'burst-star';
                star.textContent = v.icon;
                star.style.setProperty('--tx', v.tx);
                star.style.setProperty('--ty', v.ty);
                star.style.animationDelay = (idx * 25) + 'ms';
                burst.appendChild(star);
            });
            tile.appendChild(burst);
        }

        function recordAnswerAndAdvanceIndex(unit, targetItem, selectedItem, isCorrect) {
            var uState = getUnitState(state, unit);
            uState.results.push({
                id: targetItem.id,
                display: targetItem.display,
                ipa: targetItem.ipa,
                selected: selectedItem.display,
                correct: isCorrect,
                lessonNumber: targetItem.lessonNumber,
                lessonTitle: targetItem.lessonTitle,
                lessonUrl: targetItem.lessonUrl
            });
            uState.currentIndex += 1;
            uState.currentChoices = null;
            uState.updatedAt = new Date().toISOString();

            if (uState.currentIndex >= unit.items.length) {
                uState.completed = true;
                uState.completedAt = new Date().toISOString();
            }

            state.units[unit.id] = uState;
            saveState(state);
            return uState;
        }

        function handleUnitFinished(unit) {
            if (!getNextUnit(unit.id)) {
                showFinalResults();
            } else {
                showResults(unit);
            }
        }

        function handleTileChoice(tappedTile, selectedItem, targetItem) {
            if (isLocked) return;
            isLocked = true;
            AudioEngine.stop();

            var allTiles = choicesGrid.querySelectorAll('.phonogram-tile');
            allTiles.forEach(function (btn) {
                btn.disabled = true;
                if (btn !== tappedTile) btn.classList.add('is-dimmed');
            });

            var isCorrect = selectedItem.id === targetItem.id;
            var uState = recordAnswerAndAdvanceIndex(activeUnit, targetItem, selectedItem, isCorrect);

            if (isCorrect) {
                tappedTile.classList.add('is-correct');
                spawnCelebrationStars(tappedTile);
                soundHint.textContent = 'Great job!';
                AudioEngine.playCorrectChime(state.sfxEnabled);

                schedule(function () {
                    if (uState.completed) {
                        AudioEngine.playUnitFanfare(state.sfxEnabled);
                        handleUnitFinished(activeUnit);
                    } else {
                        renderCurrentQuestion(true);
                    }
                }, CORRECT_ADVANCE_MS);
            } else {
                tappedTile.classList.add('is-wrong');
                soundHint.textContent = 'Let\'s learn this sound together!';
                AudioEngine.playGentleNudge(state.sfxEnabled);

                schedule(function () {
                    runFiveSecondTeachingAnimation(targetItem, uState.completed);
                }, WRONG_WOBBLE_MS);
            }
        }

        // --------------------------------------------------------
        // 5-Second Teaching Animation on Missed Answer
        // --------------------------------------------------------
        function triggerTeachVoice(item, customUrl) {
            teachHeroTile.classList.remove('is-pulse');
            void teachHeroTile.offsetWidth; // restart CSS animation cleanly
            teachHeroTile.classList.add('is-pulse');

            AudioEngine.playUrl(customUrl || item.audioUrl, {
                onStart: function () {
                    teachHeroWrap.classList.add('is-speaking');
                },
                onEnd: function () {
                    teachHeroWrap.classList.remove('is-speaking');
                },
                onBlocked: function () {
                    teachHeroWrap.classList.remove('is-speaking');
                },
                onError: function () {
                    teachHeroWrap.classList.remove('is-speaking');
                }
            });
        }

        function renderHighlightedWordHtml(item) {
            if (!Array.isArray(item.highlightParts)) return escapeHtml(item.display);
            return item.highlightParts.map(function (part) {
                if (Array.isArray(part)) {
                    return '<span class="teach-highlight">' + escapeHtml(part[0]) + '</span>';
                }
                return escapeHtml(part);
            }).join('');
        }

        function runFiveSecondTeachingAnimation(item, isUnitFinishedAfter) {
            currentTeachingItem = item;
            var isSyllable = !!item.syllableLabel;

            if (isSyllable) {
                teachHeroGlyph.innerHTML = renderHighlightedWordHtml(item);
                teachCaption.textContent = '"' + item.display + '" has a ' + item.syllableLabel;
                teachSubcaption.textContent = item.teachRule || 'Tap the tile to hear the word again';
            } else {
                teachHeroGlyph.textContent = item.display;
                teachCaption.textContent = 'This is "' + item.display + '"';
                teachSubcaption.textContent = (item.ipa === 'Multi-sound' ? 'Listen to the sounds' : 'Sound: ' + item.ipa) +
                    '  •  Tap the tile to hear again';
            }

            teachHeroTile.className = 'teach-hero-tile' + getLengthClass(item.display);
            teachTimerFill.style.width = '100%';
            teachTimerCount.textContent = '5s';

            teachOverlay.classList.add('is-active');

            // Play the prompt audio immediately, and halfway through replay the word (for Unit 6) or phonogram sound
            triggerTeachVoice(item, item.audioUrl);
            schedule(function () {
                if (currentTeachingItem === item) {
                    triggerTeachVoice(item, item.wordAudioUrl || item.audioUrl);
                }
            }, isSyllable ? 2200 : TEACH_REPLAY_AT_MS);

            var startTime = performance.now();

            function tick(now) {
                var elapsed = now - startTime;
                var remaining = Math.max(0, TEACH_DURATION_MS - elapsed);
                var ratio = remaining / TEACH_DURATION_MS;

                teachTimerFill.style.width = (ratio * 100).toFixed(2) + '%';
                teachTimerCount.textContent = Math.max(1, Math.ceil(remaining / 1000)) + 's';

                if (elapsed >= TEACH_DURATION_MS) {
                    teachRafId = null;
                    teachOverlay.classList.remove('is-active');
                    teachHeroWrap.classList.remove('is-speaking');
                    currentTeachingItem = null;

                    if (isUnitFinishedAfter) {
                        AudioEngine.playUnitFanfare(state.sfxEnabled);
                        handleUnitFinished(activeUnit);
                    } else {
                        renderCurrentQuestion(true);
                    }
                    return;
                }

                teachRafId = requestAnimationFrame(tick);
            }

            teachRafId = requestAnimationFrame(tick);
        }

        // --------------------------------------------------------
        // Screen 3: Results Page + Screenshot + Next Unit Flow
        // --------------------------------------------------------
        function showResults(unit) {
            activeUnit = unit;
            var uState = getUnitState(state, unit);
            var results = uState.results || [];
            var total = unit.items.length;
            var correctCount = results.filter(function (r) { return r.correct; }).length;
            var missed = results.filter(function (r) { return !r.correct; });

            setScreen('results');
            screenshotToast.textContent = '';

            resultsUnitTag.textContent = 'Unit ' + unit.number + ' • ' + unit.title;
            resultsHeading.textContent = missed.length === 0
                ? (unit.kind === 'syllable'
                    ? 'Wonderful Work! Every Syllable Type Mastered!'
                    : 'Wonderful Work! Every Sound Mastered!')
                : 'Unit ' + unit.number + ' Complete!';
            if (resultsSectionTitle) {
                resultsSectionTitle.textContent = unit.kind === 'syllable'
                    ? 'Syllable Type Results (in Curriculum Order)'
                    : 'Phonogram Results (in Curriculum Order)';
            }
            resultsScoreBadge.textContent = correctCount + ' / ' + total + ' Mastered';
            resultsDate.textContent = 'Completed ' + formatDisplayDate(uState.completedAt);
            playUnitAgainBtn.innerHTML = '<i class="fas fa-rotate-right"></i> Play Unit ' + unit.number + ' Again';

            // Configure direct Continue to Next Unit (or Final Results after Unit 9)
            var nextUnit = getNextUnit(unit.id);
            var completedUnitCount = DATA.units.filter(function (u) {
                return getUnitState(state, u).completed;
            }).length;
            var unit9Done = getUnitState(state, DATA.units[DATA.units.length - 1]).completed;

            continueNextUnitBtn.style.display = '';
            if (nextUnit) {
                continueNextUnitBtn.innerHTML =
                    'Continue to Unit ' + nextUnit.number + ': ' + nextUnit.title +
                    ' <i class="fas fa-arrow-right"></i>';
                continueNextUnitBtn.onclick = function () {
                    AudioEngine.unlock();
                    startOrResumeUnit(nextUnit);
                };
            } else {
                continueNextUnitBtn.innerHTML =
                    '<i class="fas fa-trophy"></i> Final Results (All Units) <i class="fas fa-arrow-right"></i>';
                continueNextUnitBtn.onclick = function () {
                    AudioEngine.unlock();
                    showFinalResults();
                };
            }

            if (resultsFinalBtn) {
                resultsFinalBtn.style.display = (!nextUnit || unit9Done || completedUnitCount >= 2) ? '' : 'none';
            }

            // Render interactive phonogram results grid in curriculum order
            resultsPhonogramGrid.innerHTML = '';
            results.forEach(function (res) {
                var item = unit.items.find(function (it) { return it.id === res.id; });
                var tile = document.createElement('button');
                tile.type = 'button';
                tile.className = 'result-tile ' + (res.correct ? 'is-correct' : 'is-missed');
                tile.setAttribute(
                    'aria-label',
                    res.display + ', sound ' + res.ipa + ', ' +
                    (res.correct ? 'mastered' : 'tapped ' + res.selected) + '. Tap to hear sound.'
                );
                tile.innerHTML =
                    '<div class="result-tile-top">' +
                        '<span class="result-tile-ipa">' + res.ipa + '</span>' +
                        '<span class="result-tile-mark">' + (res.correct ? '✓' : '✕') + '</span>' +
                    '</div>' +
                    '<div class="result-tile-letter">' + res.display + '</div>' +
                    '<div class="result-tile-note">' +
                        (res.correct ? 'Mastered' : 'Tapped "' + res.selected + '"') +
                    '</div>';

                if (item) {
                    tile.addEventListener('click', function () {
                        AudioEngine.unlock();
                        AudioEngine.playUrl(item.wordAudioUrl || item.audioUrl);
                    });
                }

                resultsPhonogramGrid.appendChild(tile);
            });

            // Recommended lessons summary
            var missedLessons = uniqueMissedLessons(missed);
            resultsLessonsBox.className = 'results-lessons-box' + (missedLessons.length === 0 ? ' is-all-correct' : '');
            if (missedLessons.length === 0) {
                resultsLessonsBox.innerHTML =
                    '<h3 class="results-section-title">No Gaps in Unit ' + unit.number + '!</h3>' +
                    '<p class="results-section-hint" style="margin-bottom:0">Your student recognized all ' + total +
                    ' sounds in Unit ' + unit.number + '. ' +
                    (nextUnit
                        ? 'Save a screenshot if you\'d like, then continue right into Unit ' + nextUnit.number + '.'
                        : 'Save a screenshot of these results to celebrate completing all phonogram units!') +
                    '</p>';
            } else {
                var chipsHtml = missedLessons.map(function (l) {
                    return '<a class="lesson-chip" href="' + l.url + '">' +
                        '<i class="fas fa-book-open"></i> ' + l.title +
                    '</a>';
                }).join('');
                resultsLessonsBox.innerHTML =
                    '<h3 class="results-section-title">Lessons to Practice (' + missedLessons.length + ')</h3>' +
                    '<p class="results-section-hint" style="margin-bottom:0">These lessons match the sounds missed in curriculum order:</p>' +
                    '<div class="results-lesson-chips">' + chipsHtml + '</div>';
            }
        }

        // --------------------------------------------------------
        // Screen 4: Final Placement Results (End of Unit 9)
        // --------------------------------------------------------
        function showFinalResults() {
            var summary = computeFinalSummary(state);
            setScreen('final');
            finalScreenshotToast.textContent = '';

            var allUnitsPerfect = summary.completedUnits === summary.totalUnits && summary.missedLessons.length === 0;
            finalResultsHeading.textContent = allUnitsPerfect
                ? 'Amazing! Every Unit Mastered!'
                : 'Placement Complete!';
            finalScoreBadge.textContent = summary.totalCorrect + ' / ' + summary.totalTested + ' Mastered';
            finalUnitsBadge.textContent = summary.completedUnits + ' of ' + summary.totalUnits + ' Units Completed';
            finalResultsDate.textContent = 'Completed ' + formatDisplayDate(new Date().toISOString());

            // Configure primary recommended next step button
            if (summary.missedLessons.length > 0) {
                var firstLesson = summary.missedLessons[0];
                finalRecommendedLink.href = firstLesson.url;
                finalRecommendedLink.innerHTML =
                    'Start ' + firstLesson.title + ' <i class="fas fa-arrow-right"></i>';
            } else {
                finalRecommendedLink.href = '/lesson-81';
                finalRecommendedLink.innerHTML =
                    'Explore Lesson 81: The Schwa Sound <i class="fas fa-arrow-right"></i>';
            }

            // Summary / lessons to practice box
            finalSummaryBox.className = 'results-lessons-box' + (summary.missedLessons.length === 0 ? ' is-all-correct' : '');
            if (summary.missedLessons.length === 0) {
                finalSummaryBox.innerHTML =
                    '<h3 class="results-section-title">Every Tested Skill Mastered!</h3>' +
                    '<p class="results-section-hint" style="margin-bottom:0">' +
                        (summary.completedUnits === summary.totalUnits
                            ? 'Your student mastered all ' + summary.totalTested + ' phonograms and syllable words across every unit. The one untestable lesson left in Story Hour Academy is Lesson 81 (The Schwa Sound).'
                            : 'Your student mastered every item tested so far! You can test any remaining units below or save a screenshot of these results.') +
                    '</p>';
            } else {
                var firstMissed = summary.missedLessons[0];
                var allChipsHtml = summary.missedLessons.map(function (l) {
                    return '<a class="lesson-chip" href="' + l.url + '">' +
                        '<i class="fas fa-book-open"></i> ' + l.title +
                    '</a>';
                }).join('');
                finalSummaryBox.innerHTML =
                    '<h3 class="results-section-title">Recommended Starting Point: ' + firstMissed.title + '</h3>' +
                    '<p class="results-section-hint" style="margin-bottom:0">All ' + summary.missedLessons.length +
                        ' lessons to practice across your placement, in curriculum order:</p>' +
                    '<div class="results-lesson-chips">' + allChipsHtml + '</div>';
            }

            // Unit-by-unit breakdown cards
            finalUnitsList.innerHTML = '';
            summary.unitRows.forEach(function (row) {
                var u = row.unit;
                var us = row.state;
                var hasData = us.results.length > 0;
                var isPerfect = us.completed && row.missed.length === 0;

                var card = document.createElement('div');
                card.className = 'final-unit-card' +
                    (isPerfect ? ' is-perfect' : '') +
                    (!hasData ? ' is-not-started' : '');

                var head = document.createElement('div');
                head.className = 'final-unit-head';
                head.innerHTML =
                    '<div class="final-unit-title-group">' +
                        '<span class="final-unit-num">Unit ' + u.number + '</span>' +
                        '<h3 class="final-unit-name">' + u.title + '</h3>' +
                    '</div>';

                var right = document.createElement('div');
                right.className = 'final-unit-right';

                var scoreEl = document.createElement('span');
                scoreEl.className = 'final-unit-score';
                scoreEl.textContent = hasData
                    ? (row.correct + ' / ' + row.total + (us.completed ? '' : ' (in progress)'))
                    : 'Not tested';
                right.appendChild(scoreEl);

                var actionBtn = document.createElement('button');
                actionBtn.type = 'button';
                actionBtn.className = 'final-unit-action';
                actionBtn.textContent = us.completed ? 'View Unit' : (hasData ? 'Continue' : 'Test Unit');
                actionBtn.addEventListener('click', function () {
                    AudioEngine.unlock();
                    if (us.completed) showResults(u);
                    else startOrResumeUnit(u);
                });
                right.appendChild(actionBtn);

                head.appendChild(right);
                card.appendChild(head);

                if (hasData) {
                    var pillsWrap = document.createElement('div');
                    pillsWrap.className = 'final-phonogram-pills';
                    us.results.forEach(function (res) {
                        var item = u.items.find(function (it) { return it.id === res.id; });
                        var pill = document.createElement('button');
                        pill.type = 'button';
                        pill.className = 'final-ph-pill ' + (res.correct ? 'is-correct' : 'is-missed');
                        pill.title = res.correct
                            ? res.display + ' — Mastered (tap to hear)'
                            : res.display + ' — Tapped "' + res.selected + '" (tap to hear)';
                        pill.innerHTML =
                            '<span>' + res.display + '</span>' +
                            '<span class="ph-mark">' + (res.correct ? '✓' : '✕') + '</span>';
                        if (item) {
                            pill.addEventListener('click', function () {
                                AudioEngine.unlock();
                                AudioEngine.playUrl(item.wordAudioUrl || item.audioUrl);
                            });
                        }
                        pillsWrap.appendChild(pill);
                    });
                    card.appendChild(pillsWrap);
                } else {
                    var emptyP = document.createElement('p');
                    emptyP.className = 'final-unit-empty';
                    emptyP.textContent = u.subtitle;
                    card.appendChild(emptyP);
                }

                finalUnitsList.appendChild(card);
            });

            // Desktop / laptop only "Close the Gaps" full-curriculum plan at bottom of Final Results
            renderFinalCloseTheGaps(finalCloseTheGaps, state);
        }

        // --------------------------------------------------------
        // Event Listeners
        // --------------------------------------------------------
        soundPlayBtn.addEventListener('click', function () {
            if (isLocked) return;
            AudioEngine.unlock();
            var uState = getUnitState(state, activeUnit);
            var item = activeUnit.items[uState.currentIndex];
            if (item) playQuestionAudio(item);
        });

        teachHeroTile.addEventListener('click', function () {
            if (!currentTeachingItem) return;
            AudioEngine.unlock();
            triggerTeachVoice(currentTeachingItem, currentTeachingItem.wordAudioUrl || currentTeachingItem.audioUrl);
        });

        exitStageBtn.addEventListener('click', function () {
            setScreen('hub');
            renderHub();
        });

        sfxToggleBtn.addEventListener('click', function () {
            state.sfxEnabled = !state.sfxEnabled;
            saveState(state);
            updateSfxButton();
        });

        confirmResetBtn.addEventListener('click', function () {
            AudioEngine.unlock();
            hubResetConfirm.classList.remove('is-open');
            resetUnitAndStart(activeUnit);
        });

        cancelResetBtn.addEventListener('click', function () {
            hubResetConfirm.classList.remove('is-open');
        });

        saveScreenshotBtn.addEventListener('click', function () {
            var uState = getUnitState(state, activeUnit);
            screenshotToast.textContent = 'Creating screenshot...';
            saveResultsScreenshot(activeUnit, uState, function (msg) {
                screenshotToast.textContent = msg;
            });
        });

        if (resultsFinalBtn) {
            resultsFinalBtn.addEventListener('click', function () {
                AudioEngine.unlock();
                showFinalResults();
            });
        }

        playUnitAgainBtn.addEventListener('click', function () {
            AudioEngine.unlock();
            resetUnitAndStart(activeUnit);
        });

        backToHubBtn.addEventListener('click', function () {
            setScreen('hub');
            renderHub();
        });

        saveFinalScreenshotBtn.addEventListener('click', function () {
            finalScreenshotToast.textContent = 'Creating screenshot...';
            saveFinalResultsScreenshot(state, function (msg) {
                finalScreenshotToast.textContent = msg;
            });
        });

        finalBackToHubBtn.addEventListener('click', function () {
            setScreen('hub');
            renderHub();
        });

        // Keyboard shortcuts for desktop/laptop accessibility
        document.addEventListener('keydown', function (e) {
            if (!gameStage.classList.contains('is-active') || isLocked) return;
            if (e.code === 'Space' || e.key === 'r' || e.key === 'R') {
                e.preventDefault();
                soundPlayBtn.click();
            } else if (e.key >= '1' && e.key <= '4') {
                var idx = Number(e.key) - 1;
                var tiles = choicesGrid.querySelectorAll('.phonogram-tile');
                if (tiles[idx]) tiles[idx].click();
            }
        });

        // Initial render
        updateSfxButton();
        renderHub();
        setScreen('hub');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPlacementApp);
    } else {
        initPlacementApp();
    }
})(typeof window !== 'undefined' ? window : globalThis);
