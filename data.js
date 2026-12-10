const EX_ICONS = {
    gym: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e091a5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5h11M6.5 17.5h11M3 10v4M21 10v4M6 8v8M18 8v8M9 12h6"/></svg>',
    circuit: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e091a5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6M12 2v3"/></svg>',
    cali: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e59a73" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M4 11h16M12 7v7M8 21l4-7 4 7"/></svg>',
    tennis: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#7fb69c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8"/></svg>'
};

const DEFAULT_EXERCISES = [
    { id: "gym_bench", name: "Bankdrücken (Langhantel)", domain: "Gym", subcat: "Krafttraining", type: "weight_reps", icon: EX_ICONS.gym, desc: "Schulterblätter fest auf der Bank zusammenziehen, Stange kontrolliert bis knapp über die Brust senken." },
    { id: "gym_squat", name: "Kniebeugen (Langhantel)", domain: "Gym", subcat: "Krafttraining", type: "weight_reps", icon: EX_ICONS.gym, desc: "Rumpf fest anspannen, Knie zeigen in Richtung Fußspitzen, Hüfte kontrolliert nach hinten-unten führen." },
    { id: "gym_deadlift", name: "Kreuzheben (Rumänisch)", domain: "Gym", subcat: "Krafttraining", type: "weight_reps", icon: EX_ICONS.gym, desc: "Rücken durchgehend gerade, Knie leicht gebeugt, Hüfte nach hinten schieben bis Dehnung spürbar ist." },
    { id: "gym_latpull", name: "Latzug zur Brust", domain: "Gym", subcat: "Krafttraining", type: "weight_reps", icon: EX_ICONS.gym, desc: "Brust rausstrecken, Schultern bewusst nach unten ziehen und Stange bis zum oberen Brustbein führen." },
    { id: "gym_row", name: "Rudern am Kabelzug", domain: "Gym", subcat: "Krafttraining", type: "weight_reps", icon: EX_ICONS.gym, desc: "Oberkörper aufrecht halten, Ellbogen eng am Körper vorbeiziehen und Schulterblätter zusammendrücken." },
    { id: "gym_ohp", name: "Schulterdrücken (Kurzhanteln)", domain: "Gym", subcat: "Krafttraining", type: "weight_reps", icon: EX_ICONS.gym, desc: "Bauch anspannen, Hanteln kontrolliert über den Kopf drücken und langsam auf Ohrhöhe absenken." },
    { id: "zirkel_kb_swing", name: "Kettlebell Swings", domain: "Gym", subcat: "Zirkeltraining", type: "time", icon: EX_ICONS.circuit, desc: "Explosiver Hüftimpuls aus der hinteren Kette! Arme fungieren nur als Seile." },
    { id: "zirkel_burpees", name: "Burpees", domain: "Gym", subcat: "Zirkeltraining", type: "time", icon: EX_ICONS.circuit, desc: "Gleichmäßiges Tempo halten. Beim Sprung nach oben Hüfte komplett strecken." },
    { id: "zirkel_battle_ropes", name: "Battle Ropes (Waves)", domain: "Gym", subcat: "Zirkeltraining", type: "time", icon: EX_ICONS.circuit, desc: "Leicht in die Knie gehen, Rumpf festmachen und schnelle Wellen aus den Armen erzeugen." },
    { id: "zirkel_box_jumps", name: "Box Jumps / Step-Ups", domain: "Gym", subcat: "Zirkeltraining", type: "reps", icon: EX_ICONS.circuit, desc: "Mit Armschwung explosiv auf die Box springen, weich landen und oben Hüfte strecken." },
    { id: "zirkel_mountain_climbers", name: "Mountain Climbers", domain: "Gym", subcat: "Zirkeltraining", type: "time", icon: EX_ICONS.circuit, desc: "Hände unter den Schultern, Gesäß tief halten, Knie zügig Richtung Brust ziehen." },
    { id: "cali_pushup_1", name: "Push-Up Lvl 1: Incline Push-Ups", domain: "Calisthenics", subcat: "Push-Progression", type: "reps", icon: EX_ICONS.cali, desc: "Hände erhöht auf einer Bank. Körper bildet eine gerade Linie, Ellbogen ca. 45° abspreizen." },
    { id: "cali_pushup_2", name: "Push-Up Lvl 2: Klassische Liegestütze", domain: "Calisthenics", subcat: "Push-Progression", type: "reps", icon: EX_ICONS.cali, desc: "Gesäß und Bauch fest anspannen, Brust berührt fast den Boden, oben Schultern rausdrücken." },
    { id: "cali_pushup_3", name: "Push-Up Lvl 3: Diamond / Archer Push-Ups", domain: "Calisthenics", subcat: "Push-Progression", type: "reps", icon: EX_ICONS.cali, desc: "Fortgeschrittene Variante für Trizeps und Brust. Langsame, kontrollierte Abwärtsbewegung." },
    { id: "cali_pullup_1", name: "Pull-Up Lvl 1: Australian Rows", domain: "Calisthenics", subcat: "Pull-Progression", type: "reps", icon: EX_ICONS.cali, desc: "An tiefer Stange. Körper steif wie ein Brett halten, Brust bis zur Stange hochziehen." },
    { id: "cali_pullup_2", name: "Pull-Up Lvl 2: Negative Klimmzüge", domain: "Calisthenics", subcat: "Pull-Progression", type: "reps", icon: EX_ICONS.cali, desc: "Mit Sprung in die oberste Position und dann 3–5 Sekunden extrem langsam absenken." },
    { id: "cali_pullup_3", name: "Pull-Up Lvl 3: Saubere Klimmzüge", domain: "Calisthenics", subcat: "Pull-Progression", type: "reps", icon: EX_ICONS.cali, desc: "Aus dem vollen Hang starten, Schultern aktivieren und ohne Schwung Kinn über die Stange ziehen." },
    { id: "cali_hold_plank", name: "Statisch: Unterarm-Plank (RKC)", domain: "Calisthenics", subcat: "Statische Holds", type: "time", icon: EX_ICONS.cali, desc: "Ellbogen aktiv Richtung Zehen ziehen, Gesäß maximal anspannen." },
    { id: "cali_hold_hollow", name: "Statisch: Hollow Body Hold", domain: "Calisthenics", subcat: "Statische Holds", type: "time", icon: EX_ICONS.cali, desc: "Unterer Rücken MUSS fest am Boden bleiben! Schultern und gestreckte Beine leicht anheben." },
    { id: "cali_hold_handstand", name: "Statisch: Handstand Hold (Wand)", domain: "Calisthenics", subcat: "Statische Holds", type: "time", icon: EX_ICONS.cali, desc: "Finger in den Boden krallen, Schultern maximal rausdrücken und Rippenbogen einziehen." },
    { id: "tennis_splitstep", name: "Split-Step & Explosiver Antritt", domain: "Tennis", subcat: "Beinarbeit", type: "reps", icon: EX_ICONS.tennis, desc: "Coaching-Tipp: Kleiner beidbeiniger Hopser beim gegnerischen Schlag – sofortiger Antritt in die Ecke." },
    { id: "tennis_spider", name: "Spider-Drill (T-Linie)", domain: "Tennis", subcat: "Beinarbeit", type: "time", icon: EX_ICONS.tennis, desc: "Coaching-Tipp: Schwerpunkt tief halten, kleine Anpassungsschritte vor Richtungswechsel, Sidesteps zurück." },
    { id: "tennis_shuffles", name: "Lateral Shuffles + Schatten-Schwung", domain: "Tennis", subcat: "Beinarbeit", type: "time", icon: EX_ICONS.tennis, desc: "Coaching-Tipp: Füße überkreuzen nicht. Am Endpunkt stabil abbremsen und sauber durchschwingen." },
    { id: "tennis_medball", name: "Medizinball Rotations-Würfe", domain: "Tennis", subcat: "Rotation & Power", type: "reps", icon: EX_ICONS.tennis, desc: "Coaching-Tipp: Kraft kommt aus der Hüftrotation (hinteres Bein eindrehen) – für Vorhand- & Rückhand-Power." },
    { id: "tennis_pallof", name: "Pallof Press (Anti-Rotation)", domain: "Tennis", subcat: "Rotation & Power", type: "reps", icon: EX_ICONS.tennis, desc: "Coaching-Tipp: Band seitlich halten und Hände gerade nach vorne drücken. Stabilisiert die Körpermitte." },
    { id: "tennis_shoulder_ext", name: "Schulter-Außenrotation (Miniband)", domain: "Tennis", subcat: "Stabilität & Prävention", type: "reps", icon: EX_ICONS.tennis, desc: "Coaching-Tipp: Ellbogen eng an der Taille fixieren und Unterarm langsam nach außen drehen. Schützt die Schulter." },
    { id: "tennis_balance", name: "Einbein-Stand & Ball-Prellen", domain: "Tennis", subcat: "Stabilität & Prävention", type: "time", icon: EX_ICONS.tennis, desc: "Coaching-Tipp: Sprunggelenk stabilisieren, während der Oberkörper reagiert. Ideal für Balance bei weiten Bällen." }
];

const DEFAULT_ROUTINES = [
    { id: "r_gym_fullbody", name: "Ganzkörper Kraft-Basis", domain: "Gym", subcat: "Krafttraining", exercises: ["gym_squat", "gym_bench", "gym_row", "gym_ohp"] },
    { id: "r_gym_zirkel", name: "20-Minuten Athletik-Zirkel", domain: "Gym", subcat: "Zirkeltraining", exercises: ["zirkel_kb_swing", "zirkel_burpees", "zirkel_mountain_climbers", "zirkel_box_jumps"] },
    { id: "r_cali_basics", name: "Calisthenics Progression & Core", domain: "Calisthenics", subcat: "Alle", exercises: ["cali_pullup_2", "cali_pushup_2", "cali_hold_hollow", "cali_hold_plank"] },
    { id: "r_tennis_court", name: "Tennis Court-Speed & Schulter", domain: "Tennis", subcat: "Alle", exercises: ["tennis_splitstep", "tennis_spider", "tennis_medball", "tennis_shoulder_ext"] }
];
