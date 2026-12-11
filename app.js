let exercises = [];
let routines = [];
let history = [];
let activeWorkout = null;
let currentRoutineDomain = "Gym";
let currentRoutineSub = "Alle";
let currentExDomain = "Gym";
let currentExSub = "Alle";
let restInterval = null;
let restSecondsLeft = 0;

document.addEventListener("DOMContentLoaded", function() {
    loadData();
    renderRoutineSubchips();
    renderRoutines();
    renderExSubchips();
    renderExercises();
    populateProgressSelect();
});

function loadData() {
    const savedEx = localStorage.getItem("protrack_exercises");
    const savedRoutines = localStorage.getItem("protrack_routines");
    const savedHistory = localStorage.getItem("protrack_history");

    exercises = savedEx ? JSON.parse(savedEx) : DEFAULT_EXERCISES.slice();
    DEFAULT_EXERCISES.forEach(function(defEx) {
        const idx = exercises.findIndex(function(e) { return e.id === defEx.id; });
        if (idx === -1) exercises.push(defEx);
        else exercises[idx] = defEx;
    });

    routines = savedRoutines ? JSON.parse(savedRoutines) : DEFAULT_ROUTINES.slice();
    DEFAULT_ROUTINES.forEach(function(defR) {
        if (!routines.some(function(r) { return r.id === defR.id; })) routines.push(defR);
    });

    history = savedHistory ? JSON.parse(savedHistory) : [];
    saveExercises();
    saveRoutines();
}

function saveExercises() { localStorage.setItem("protrack_exercises", JSON.stringify(exercises)); }
function saveRoutines() { localStorage.setItem("protrack_routines", JSON.stringify(routines)); }
function saveHistory() { localStorage.setItem("protrack_history", JSON.stringify(history)); }

function switchView(viewId, navBtn) {
    document.querySelectorAll(".view").forEach(function(v) { v.classList.remove("active"); });
    document.getElementById("view-" + viewId).classList.add("active");
    document.querySelectorAll(".nav-item").forEach(function(b) { b.classList.remove("active"); });
    if (navBtn) navBtn.classList.add("active");
    const titles = { routines: "📋 Meine Routinen", workout: "▶️ Aktives Training", exercises: "📚 Übungen & Skills", progress: "📈 Dein Progress" };
    document.getElementById("header-title").textContent = titles[viewId] || "ProTrack";
    if (viewId === "progress") {
        populateProgressSelect();
        renderWeeksChart();
        renderSingleExerciseChart();
        renderHistoryList();
    }
}

function closeModal(modalId) { document.getElementById(modalId).style.display = "none"; }
function setRoutineDomain(domain) {
    currentRoutineDomain = domain;
    currentRoutineSub = "Alle";
    document.querySelectorAll("#r-domain-tabs .d-tab").forEach(function(t) { t.classList.toggle("active", t.dataset.dom === domain); });
    renderRoutineSubchips();
    renderRoutines();
}

function renderRoutineSubchips() {
    const container = document.getElementById("r-sub-chips");
    if (currentRoutineDomain !== "Gym") { container.innerHTML = ""; return; }
    container.innerHTML = [
        { key: "Alle", label: "Alle" },
        { key: "Krafttraining", label: "Normales Training" },
        { key: "Zirkeltraining", label: "Zirkeltraining" }
    ].map(function(s) {
        return '<div class="chip ' + (currentRoutineSub === s.key ? "active" : "") + '" onclick="setRoutineSub(\'' + s.key + '\')">' + s.label + '</div>';
    }).join("");
}

function setRoutineSub(sub) { currentRoutineSub = sub; renderRoutineSubchips(); renderRoutines(); }

function renderRoutines() {
    const list = document.getElementById("routines-list");
    const filtered = routines.filter(function(r) {
        return r.domain === currentRoutineDomain && (currentRoutineDomain !== "Gym" || currentRoutineSub === "Alle" || r.subcat === currentRoutineSub);
    });
    if (filtered.length === 0) {
        list.innerHTML = '<div class="card" style="text-align:center; color:var(--muted);">Keine Routinen in dieser Kategorie. Erstelle oben eine neue!</div>';
        return;
    }
    list.innerHTML = filtered.map(function(r) {
        const exNames = r.exercises.map(function(id) {
            const found = exercises.find(function(e) { return e.id === id; });
            return found ? found.name : null;
        }).filter(Boolean);
        let subText = "";
        if (r.subcat === "Zirkeltraining") subText = " • Zirkeltraining";
        else if (r.subcat === "Krafttraining") subText = " • Normal";
        return '<div class="card"><div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;"><div><span class="badge bg-' + r.domain + '">' + r.domain + subText + '</span><h3 style="margin:6px 0 4px 0;">' + r.name + '</h3></div><div style="display:flex; gap:6px;"><button class="btn btn-outline btn-small" onclick="openRoutineModal(\'' + r.id + '\')">✏️ Umbauen</button><button class="btn btn-red btn-small" onclick="deleteRoutine(\'' + r.id + '\')">🗑️</button></div></div><p style="font-size:0.85rem; color:var(--muted); margin:6px 0 12px 0;">' + (exNames.length > 0 ? exNames.join(" • ") : "Noch keine Übungen") + '</p><button class="btn btn-green" onclick="startWorkout(\'' + r.id + '\')">▶️ Training starten</button></div>';
    }).join("");
}

function openRoutineModal(routineId) {
    const modal = document.getElementById("routine-modal");
    document.getElementById("r-ex-search").value = "";
    let selectedExIds = [];
    if (routineId) {
        const r = routines.find(function(item) { return item.id === routineId; });
        document.getElementById("r-modal-title").textContent = "Routine bearbeiten / umbauen";
        document.getElementById("r-edit-id").value = r.id;
        document.getElementById("r-name").value = r.name;
        document.getElementById("r-domain").value = r.domain;
        updateModalSubcat();
        if (r.subcat && r.subcat !== "Alle") document.getElementById("r-subcat").value = r.subcat;
        selectedExIds = r.exercises.slice();
    } else {
        document.getElementById("r-modal-title").textContent = "Neue Routine bauen";
        document.getElementById("r-edit-id").value = "";
        document.getElementById("r-name").value = "";
        document.getElementById("r-domain").value = currentRoutineDomain;
        updateModalSubcat();
    }
    renderRoutinePicker(selectedExIds);
    modal.style.display = "block";
}

function updateModalSubcat() {
    document.getElementById("r-subcat-box").style.display = document.getElementById("r-domain").value === "Gym" ? "block" : "none";
}

function renderRoutinePicker(selectedIds) {
    selectedIds = selectedIds || [];
    document.getElementById("r-exercise-picker").innerHTML = exercises.map(function(ex) {
        const isChecked = selectedIds.includes(ex.id) ? "checked" : "";
        return '<label class="picker-item" data-name="' + ex.name.toLowerCase() + ' ' + ex.domain.toLowerCase() + '" style="display:flex; align-items:center; gap:10px; padding:8px 4px; border-bottom:1px solid var(--card-light); cursor:pointer;"><input type="checkbox" value="' + ex.id + '" ' + isChecked + ' style="width:auto; margin:0;"><div><div style="font-weight:600; font-size:0.9rem;">' + ex.name + '</div><small style="color:var(--muted);">' + ex.domain + ' • ' + ex.subcat + '</small></div></label>';
    }).join("");
}

function filterRoutinePicker() {
    const q = document.getElementById("r-ex-search").value.toLowerCase();
    document.querySelectorAll(".picker-item").forEach(function(item) {
        item.style.display = item.dataset.name.includes(q) ? "flex" : "none";
    });
}

function saveRoutine() {
    const id = document.getElementById("r-edit-id").value;
    const name = document.getElementById("r-name").value.trim() || "Unbenannte Routine";
    const domain = document.getElementById("r-domain").value;
    const subcat = domain === "Gym" ? document.getElementById("r-subcat").value : "Alle";
    const selectedEx = Array.from(document.querySelectorAll("#r-exercise-picker input[type='checkbox']:checked")).map(function(cb) { return cb.value; });
    if (selectedEx.length === 0) { alert("Bitte wähle mindestens eine Übung aus."); return; }
    if (id) {
        const idx = routines.findIndex(function(r) { return r.id === id; });
        if (idx > -1) routines[idx] = { id: id, name: name, domain: domain, subcat: subcat, exercises: selectedEx };
    } else {
        routines.push({ id: "r_" + Date.now(), name: name, domain: domain, subcat: subcat, exercises: selectedEx });
    }
    saveRoutines();
    closeModal("routine-modal");
    setRoutineDomain(domain);
}

function deleteRoutine(id) {
    if (!confirm("Diese Routine wirklich löschen?")) return;
    routines = routines.filter(function(r) { return r.id !== id; });
    saveRoutines();
    renderRoutines();
}
function createWorkoutItem(ex, roundCount, isCircuit) {
    const sets = [];
    const count = isCircuit ? roundCount : 3;
    const defaultRest = parseInt(document.getElementById("default-rest-sec").value, 10) || 60;
    for (let i = 0; i < count; i++) sets.push({ val1: "", val2: "", rest: defaultRest, done: false });
    return { exId: ex.id, name: ex.name, type: ex.type, desc: ex.desc, note: "", sets: sets };
}

function startWorkout(routineId) {
    const routine = routines.find(function(r) { return r.id === routineId; });
    if (!routine) return;
    const isCircuit = routine.subcat === "Zirkeltraining";
    const defaultRounds = 3;

    activeWorkout = {
        routineId: routine.id, routineName: routine.name, domain: routine.domain,
        isCircuit: isCircuit, rounds: defaultRounds, currentRound: 1,
        date: new Date().toISOString(), focusIndex: 0,
        items: routine.exercises.map(function(exId) {
            const ex = exercises.find(function(e) { return e.id === exId; });
            return createWorkoutItem(ex, defaultRounds, isCircuit);
        })
    };

    document.getElementById("no-active-workout").style.display = "none";
    document.getElementById("active-workout-area").style.display = "block";
    const badge = document.getElementById("active-badge");
    badge.className = "badge bg-" + routine.domain;
    badge.textContent = routine.domain;
    document.getElementById("active-routine-name").textContent = routine.name;

    document.getElementById("workout-mode-select").value = isCircuit ? "circuit" : "normal";
    updateCircuitHeaderUI();
    renderActiveWorkout();
    switchView("workout", document.querySelectorAll(".nav-item")[1]);
}

function toggleWorkoutMode(mode) {
    if (!activeWorkout) return;
    activeWorkout.isCircuit = (mode === "circuit");
    activeWorkout.currentRound = 1;
    activeWorkout.focusIndex = 0;
    if (activeWorkout.isCircuit) updateCircuitRounds(document.getElementById("circuit-rounds-select").value);
    updateCircuitHeaderUI();
    renderActiveWorkout();
}

function updateCircuitHeaderUI() {
    const roundsSel = document.getElementById("circuit-rounds-select");
    const statusText = document.getElementById("circuit-status-text");
    if (activeWorkout && activeWorkout.isCircuit) {
        roundsSel.style.display = "block";
        roundsSel.value = String(activeWorkout.rounds);
        statusText.style.display = "block";
        statusText.textContent = "🔄 Zirkel-Modus: Runde " + activeWorkout.currentRound + " von " + activeWorkout.rounds;
    } else {
        roundsSel.style.display = "none";
        statusText.style.display = "none";
    }
}

function updateCircuitRounds(newRounds) {
    if (!activeWorkout || !activeWorkout.isCircuit) return;
    const rCount = parseInt(newRounds, 10) || 3;
    const defaultRest = parseInt(document.getElementById("default-rest-sec").value, 10) || 60;
    activeWorkout.rounds = rCount;
    activeWorkout.items.forEach(function(item) {
        while (item.sets.length < rCount) item.sets.push({ val1: "", val2: "", rest: defaultRest, done: false });
        if (item.sets.length > rCount) item.sets.length = rCount;
    });
    updateCircuitHeaderUI();
    renderActiveWorkout();
}
function renderActiveWorkout() {
    const container = document.getElementById("active-exercises-container");
    container.innerHTML = activeWorkout.items.map(function(item, exIdx) {
        const isFocused = exIdx === activeWorkout.focusIndex ? "current-focus" : "";
        const isBand = item.name.toLowerCase().includes("band") || item.name.toLowerCase().includes("monster");
        const col1 = item.type === "weight_reps" ? (isBand ? "Band/kg" : "kg") : "-";
        const col2 = item.type === "time" ? "Sek." : "Wdh.";

        const setsHtml = item.sets.map(function(s, sIdx) {
            const label = activeWorkout.isCircuit ? "R" + (sIdx + 1) : (sIdx + 1);
            const in1 = item.type === "weight_reps"
                ? '<input type="text" placeholder="' + col1 + '" value="' + s.val1 + '" onchange="updateSetVal(' + exIdx + ',' + sIdx + ',\'val1\',this.value)">'
                : '<div style="text-align:center; color:var(--muted); font-size:0.8rem;">' + (item.type === "time" ? "⏱️" : "💪") + '</div>';
            const in2 = '<input type="number" placeholder="' + col2 + '" value="' + s.val2 + '" onchange="updateSetVal(' + exIdx + ',' + sIdx + ',\'val2\',this.value)">';
            const inRest = '<input type="number" placeholder="Sek" value="' + s.rest + '" onchange="updateSetVal(' + exIdx + ',' + sIdx + ',\'rest\',this.value)">';
            return '<div class="set-row"><strong style="color:var(--muted); font-size:0.85rem;">' + label + '</strong>' + in1 + in2 + inRest + '<button class="check-btn ' + (s.done ? "done" : "") + '" onclick="toggleSetDone(' + exIdx + ',' + sIdx + ')">✓</button></div>';
        }).join("");

        return '<div class="card ' + isFocused + '" id="active-ex-card-' + exIdx + '"><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;"><h3 style="margin:0; font-size:1rem;">' + item.name + '</h3><button class="btn btn-outline btn-small" onclick="showExerciseDetail(\'' + item.exId + '\')">ℹ️ Tipp</button></div><input type="text" placeholder="Notiz zur Übung (z.B. Bandstärke, Leiter-Drill, Vorsichtshinweis...)" value="' + (item.note || "") + '" onchange="updateExNote(' + exIdx + ', this.value)" style="font-size:0.82rem; padding:6px 10px; margin-bottom:8px;"><div class="set-row" style="margin-bottom:4px; font-size:0.72rem; color:var(--muted); text-align:center;"><span>' + (activeWorkout.isCircuit ? "Runde" : "Satz") + '</span><span>' + col1 + '</span><span>' + col2 + '</span><span>Pause(s)</span><span>OK</span></div>' + setsHtml + '<button class="btn btn-outline btn-small" style="margin-top:4px;" onclick="addSetToActive(' + exIdx + ')">+ Satz / Runde</button></div>';
    }).join("");
}

function updateSetVal(exIdx, sIdx, field, val) { activeWorkout.items[exIdx].sets[sIdx][field] = val; }
function updateExNote(exIdx, val) { activeWorkout.items[exIdx].note = val; }
function addSetToActive(exIdx) {
    const defaultRest = parseInt(document.getElementById("default-rest-sec").value, 10) || 60;
    activeWorkout.items[exIdx].sets.push({ val1: "", val2: "", rest: defaultRest, done: false });
    renderActiveWorkout();
}

function toggleSetDone(exIdx, sIdx) {
    const setObj = activeWorkout.items[exIdx].sets[sIdx];
    setObj.done = !setObj.done;
    if (setObj.done) {
        const customRest = parseInt(setObj.rest, 10) || parseInt(document.getElementById("default-rest-sec").value, 10) || 60;
        startRestTimer(customRest);
        if (activeWorkout.isCircuit) {
            if (exIdx + 1 < activeWorkout.items.length) {
                activeWorkout.focusIndex = exIdx + 1;
            } else if (sIdx + 1 < activeWorkout.rounds) {
                activeWorkout.focusIndex = 0;
                activeWorkout.currentRound = sIdx + 2;
                document.getElementById("circuit-status-text").textContent = "🔄 Runde " + activeWorkout.currentRound + " von " + activeWorkout.rounds + " (Neuer Durchgang!)";
            } else {
                document.getElementById("circuit-status-text").textContent = "✅ Alle " + activeWorkout.rounds + " Runden geschafft!";
            }
        } else {
            const allDone = activeWorkout.items[exIdx].sets.every(function(s) { return s.done; });
            activeWorkout.focusIndex = (allDone && exIdx + 1 < activeWorkout.items.length) ? exIdx + 1 : exIdx;
        }
    }
    renderActiveWorkout();
}

function openAddExerciseToWorkoutModal() {
    document.getElementById("active-ex-search").value = "";
    document.getElementById("active-ex-picker").innerHTML = exercises.map(function(ex) {
        return '<div class="active-pick-item" data-name="' + ex.name.toLowerCase() + ' ' + ex.domain.toLowerCase() + '" onclick="addExerciseToActiveWorkout(\'' + ex.id + '\')" style="padding:10px; border-bottom:1px solid var(--card-light); cursor:pointer; display:flex; justify-content:space-between; align-items:center;"><div><strong>' + ex.name + '</strong><br><small style="color:var(--muted);">' + ex.domain + ' • ' + ex.subcat + '</small></div><span style="color:var(--tennis); font-weight:bold;">+ Hinzufügen</span></div>';
    }).join("");
    document.getElementById("add-active-ex-modal").style.display = "block";
}

function filterActiveExPicker() {
    const q = document.getElementById("active-ex-search").value.toLowerCase();
    document.querySelectorAll(".active-pick-item").forEach(function(item) {
        item.style.display = item.dataset.name.includes(q) ? "flex" : "none";
    });
}

function addExerciseToActiveWorkout(exId) {
    const ex = exercises.find(function(e) { return e.id === exId; });
    if (!ex || !activeWorkout) return;
    activeWorkout.items.push(createWorkoutItem(ex, activeWorkout.rounds, activeWorkout.isCircuit));
    closeModal("add-active-ex-modal");
    renderActiveWorkout();
}

function startRestTimer(seconds) {
    stopRestTimer();
    restSecondsLeft = seconds || parseInt(document.getElementById("default-rest-sec").value, 10) || 60;
    updateRestClockDisplay();
    restInterval = setInterval(function() {
        restSecondsLeft--;
        updateRestClockDisplay();
        if (restSecondsLeft <= 0) {
            stopRestTimer();
            document.getElementById("rest-clock").textContent = "Weiter! 🔔";
            playGongSound();
            const el = document.getElementById("active-ex-card-" + activeWorkout.focusIndex);
            if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }, 1000);
}

function stopRestTimer() {
    if (restInterval) { clearInterval(restInterval); restInterval = null; }
    document.getElementById("rest-clock").textContent = "Bereit";
}

function updateRestClockDisplay() {
    const m = Math.floor(restSecondsLeft / 60), s = restSecondsLeft % 60;
    document.getElementById("rest-clock").textContent = m + ":" + (s < 10 ? "0" : "") + s;
}

function playGongSound() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(528, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(264, ctx.currentTime + 1.2);
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.3);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 1.3);
    } catch (e) {}
}

function finishWorkout() {
    if (!activeWorkout) return;
    stopRestTimer();
    const completed = activeWorkout.items.map(function(i) {
        return { exId: i.exId, name: i.name, type: i.type, note: i.note, sets: i.sets.filter(function(s) { return s.done || s.val2 !== ""; }) };
    }).filter(function(i) { return i.sets.length > 0; });
    if (completed.length === 0) { alert("Hake mindestens einen Satz ab, bevor du speicherst."); return; }
    history.unshift({ id: "w_" + Date.now(), date: new Date().toISOString(), routineName: activeWorkout.routineName, domain: activeWorkout.domain, items: completed });
    saveHistory();
    activeWorkout = null;
    document.getElementById("active-workout-area").style.display = "none";
    document.getElementById("no-active-workout").style.display = "block";
    switchView("progress", document.querySelectorAll(".nav-item")[3]);
}

function cancelWorkout() {
    if (!confirm("Aktives Training wirklich abbrechen?")) return;
    stopRestTimer(); activeWorkout = null;
    document.getElementById("active-workout-area").style.display = "none";
    document.getElementById("no-active-workout").style.display = "block";
}
function setExDomain(domain) {
    currentExDomain = domain; currentExSub = "Alle";
    document.querySelectorAll("#e-domain-tabs .d-tab").forEach(function(t) { t.classList.toggle("active", t.dataset.dom === domain); });
    renderExSubchips(); renderExercises();
}

function renderExSubchips() {
    const container = document.getElementById("e-sub-chips");
    const subs = ["Alle"].concat(Array.from(new Set(exercises.filter(function(e) { return e.domain === currentExDomain; }).map(function(e) { return e.subcat; }).filter(Boolean))));
    container.innerHTML = subs.length <= 1 ? "" : subs.map(function(s) {
        return '<div class="chip ' + (currentExSub === s ? "active" : "") + '" onclick="setExSub(\'' + s + '\')">' + s + '</div>';
    }).join("");
}

function setExSub(sub) { currentExSub = sub; renderExSubchips(); renderExercises(); }

function renderExercises() {
    const q = document.getElementById("ex-search").value.toLowerCase().trim();
    const labels = { weight_reps: "Gewicht / Band & Wdh.", reps: "Wiederholungen", time: "Haltezeit / Sek." };
    const filtered = exercises.filter(function(ex) {
        return ex.domain === currentExDomain && (currentExSub === "Alle" || ex.subcat === currentExSub) && (!q || ex.name.toLowerCase().includes(q) || (ex.desc || "").toLowerCase().includes(q));
    });
    document.getElementById("exercises-list").innerHTML = filtered.map(function(ex) {
        return '<div class="card" onclick="showExerciseDetail(\'' + ex.id + '\')" style="cursor:pointer;"><div class="ex-header"><div class="ex-svg">' + (ex.icon || EX_ICONS.gym) + '</div><div style="flex:1;"><span class="badge bg-' + ex.domain + '">' + (ex.subcat || ex.domain) + '</span><h3 style="margin:4px 0 2px 0; font-size:0.98rem;">' + ex.name + '</h3><small style="color:var(--muted);">' + (labels[ex.type] || "") + '</small></div></div></div>';
    }).join("");
}

function showExerciseDetail(exId) {
    const ex = exercises.find(function(e) { return e.id === exId; });
    if (!ex) return;
    document.getElementById("detail-modal-body").innerHTML = '<div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;"><div class="ex-svg">' + (ex.icon || EX_ICONS.gym) + '</div><div><span class="badge bg-' + ex.domain + '">' + ex.domain + ' • ' + ex.subcat + '</span><h3 style="margin:4px 0 0 0;">' + ex.name + '</h3></div></div><div style="background:var(--bg); padding:12px; border-radius:12px; border:1px solid var(--card-light); margin-bottom:14px; line-height:1.45;"><strong>Ausführung & Coaching-Tipp:</strong><br>' + (ex.desc || "Keine Beschreibung hinterlegt.") + '</div><button class="btn" onclick="closeModal(\'detail-modal\')">Schließen</button>';
    document.getElementById("detail-modal").style.display = "block";
}

function openNewExerciseModal() {
    document.getElementById("new-ex-name").value = "";
    document.getElementById("new-ex-dom").value = currentExDomain;
    document.getElementById("new-ex-desc").value = "";
    toggleNewExSub();
    document.getElementById("exercise-modal").style.display = "block";
}

function toggleNewExSub() { document.getElementById("new-ex-sub-box").style.display = document.getElementById("new-ex-dom").value === "Gym" ? "block" : "none"; }

function saveNewExercise() {
    const name = document.getElementById("new-ex-name").value.trim();
    const domain = document.getElementById("new-ex-dom").value;
    const subcat = domain === "Gym" ? document.getElementById("new-ex-sub").value : domain;
    const type = document.getElementById("new-ex-type").value;
    const desc = document.getElementById("new-ex-desc").value.trim();
    if (!name) { alert("Bitte gib einen Namen ein."); return; }
    const icons = { Gym: EX_ICONS.gym, Calisthenics: EX_ICONS.cali, Tennis: EX_ICONS.tennis, PreWorkout: EX_ICONS.pre, Mobilisation: EX_ICONS.mobi };
    exercises.unshift({ id: "custom_" + Date.now(), name: name, domain: domain, subcat: subcat, type: type, icon: icons[domain] || EX_ICONS.gym, desc: desc || "Eigene Übung" });
    saveExercises(); closeModal("exercise-modal"); setExDomain(domain);
}
function renderWeeksChart() {
    const canvas = document.getElementById("weeks-chart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const now = new Date();
    const buckets = [
        { label: "Vor 3 Wo.", Gym: 0, Calisthenics: 0, Tennis: 0, PreWorkout: 0, Mobilisation: 0 },
        { label: "Vor 2 Wo.", Gym: 0, Calisthenics: 0, Tennis: 0, PreWorkout: 0, Mobilisation: 0 },
        { label: "Letzte Wo.", Gym: 0, Calisthenics: 0, Tennis: 0, PreWorkout: 0, Mobilisation: 0 },
        { label: "Diese Wo.", Gym: 0, Calisthenics: 0, Tennis: 0, PreWorkout: 0, Mobilisation: 0 }
    ];
    history.forEach(function(entry) {
        const diffDays = Math.floor((now - new Date(entry.date)) / 86400000);
        if (diffDays >= 0 && diffDays < 28) {
            const idx = 3 - Math.floor(diffDays / 7);
            if (buckets[idx] && buckets[idx][entry.domain] !== undefined) buckets[idx][entry.domain]++;
        }
    });
    const maxVal = Math.max(3, Math.max.apply(null, buckets.map(function(b) { return Math.max(b.Gym, b.Calisthenics, b.Tennis, b.PreWorkout, b.Mobilisation); })));
    const padL = 35, padB = 30, padT = 20, chartH = h - padT - padB, groupW = (w - padL - 20) / 4, barW = 12;
    ctx.strokeStyle = "#dfd3c3"; ctx.fillStyle = "#7d6e65"; ctx.font = "12px sans-serif";
    for (let i = 0; i <= maxVal; i++) {
        const y = padT + chartH - (i / maxVal) * chartH;
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - 10, y); ctx.stroke();
        ctx.fillText(i, 12, y + 4);
    }
    const colors = { Gym: "#e091a5", Calisthenics: "#e59a73", Tennis: "#7fb69c", PreWorkout: "#d9a05b", Mobilisation: "#8fa8c8" };
    buckets.forEach(function(b, idx) {
        const baseX = padL + idx * groupW + 12;
        ["Gym", "Calisthenics", "Tennis", "PreWorkout", "Mobilisation"].forEach(function(dom, dIdx) {
            const barH = (b[dom] / maxVal) * chartH;
            ctx.fillStyle = colors[dom];
            ctx.fillRect(baseX + dIdx * (barW + 2), padT + chartH - barH, barW, barH);
        });
        ctx.fillStyle = "#3b302a"; ctx.fillText(b.label, baseX, h - 10);
    });
}

function populateProgressSelect() {
    const sel = document.getElementById("progress-ex-select");
    const cur = sel.value;
    sel.innerHTML = exercises.map(function(ex) { return '<option value="' + ex.id + '">' + ex.name + '</option>'; }).join("");
    if (cur && exercises.some(function(e) { return e.id === cur; })) sel.value = cur;
}

function renderSingleExerciseChart() {
    const exId = document.getElementById("progress-ex-select").value;
    const ex = exercises.find(function(e) { return e.id === exId; });
    const canvas = document.getElementById("single-ex-chart"), details = document.getElementById("exercise-progress-details");
    if (!canvas || !ex) return;
    const ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const points = [];
    history.slice().reverse().forEach(function(wo) {
        const found = wo.items.find(function(i) { return i.exId === exId; });
        if (found && found.sets.length > 0) {
            let best = 0;
            found.sets.forEach(function(s) {
                const v = (ex.type === "weight_reps" && !isNaN(parseFloat(s.val1))) ? parseFloat(s.val1) : (parseFloat(s.val2) || 0);
                if (v > best) best = v;
            });
            points.push({ date: new Date(wo.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }), val: best });
        }
    });
    if (points.length === 0) {
        ctx.fillStyle = "#7d6e65"; ctx.font = "14px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("Noch keine Trainingsdaten für diese Übung.", w / 2, h / 2); ctx.textAlign = "left";
        details.innerHTML = ""; return;
    }
    const isNumericWeight = ex.type === "weight_reps" && points.some(function(p) { return p.val > 0; });
    const unit = isNumericWeight ? "kg/Wdh." : (ex.type === "time" ? "Sek." : "Wdh.");
    const maxVal = Math.max(10, Math.max.apply(null, points.map(function(p) { return p.val; }))) * 1.15;
    const padL = 42, padR = 20, padT = 20, padB = 30, chartW = w - padL - padR, chartH = h - padT - padB;
    ctx.strokeStyle = "#e091a5"; ctx.lineWidth = 3; ctx.beginPath();
    points.forEach(function(p, idx) {
        const x = points.length === 1 ? padL + chartW / 2 : padL + (idx / (points.length - 1)) * chartW;
        const y = padT + chartH - (p.val / maxVal) * chartH;
        idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
    points.forEach(function(p, idx) {
        const x = points.length === 1 ? padL + chartW / 2 : padL + (idx / (points.length - 1)) * chartW;
        const y = padT + chartH - (p.val / maxVal) * chartH;
        ctx.fillStyle = "#3b302a"; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
        ctx.font = "11px sans-serif"; ctx.fillText(p.val + " " + unit, x - 14, y - 10);
        ctx.fillStyle = "#7d6e65"; ctx.fillText(p.date, x - 14, h - 10);
    });
    const latest = points[points.length - 1];
    const record = Math.max.apply(null, points.map(function(p) { return p.val; }));
    details.innerHTML = '<small style="color:var(--muted);">Letzter Bestwert: <strong>' + latest.val + ' ' + unit + '</strong> • Rekord: <strong>' + record + ' ' + unit + '</strong></small>';
}

function renderHistoryList() {
    const list = document.getElementById("workout-history-list");
    if (history.length === 0) { list.innerHTML = '<p style="color:var(--muted); font-size:0.9rem;">Noch keine abgeschlossenen Workouts.</p>'; return; }
    list.innerHTML = history.map(function(w) {
        const d = new Date(w.date).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
        const notes = w.items.filter(function(i) { return i.note; }).map(function(i) { return i.name + ': "' + i.note + '"'; }).join(" • ");
        return '<div style="padding:10px 0; border-bottom:1px solid var(--card-light);"><div style="display:flex; justify-content:space-between; align-items:center;"><strong>' + w.routineName + '</strong><span class="badge bg-' + w.domain + '">' + w.domain + '</span></div><small style="color:var(--muted); display:block;">' + d + ' • ' + w.items.length + ' Übungen absolviert</small>' + (notes ? '<small style="color:var(--text); display:block; margin-top:4px;">📝 ' + notes + '</small>' : '') + '</div>';
    }).join("");
}
