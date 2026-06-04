const status = document.getElementById('status');
const timer = document.querySelector('.timer');
const progress = document.querySelector('.progress');
const pause = document.querySelector('.pause');
const skip = document.querySelector('.skip');
const setStatus = document.getElementById("setStatus")

const circumference = 2 * Math.PI * 90;
progress.style.strokeDasharray = circumference;

window.REST_DURATION  = 45;
window.SETUP_DURATION = 75;

let date = new Date();
let day = ["workout_Sunday","workout_Monday","workout_Tuesday","workout_Wednesday","workout_Thursday","workout_Friday","workout_Saturday"][date.getDay()];

const workout = JSON.parse(localStorage.getItem(day));

if (!workout) {
    status.textContent = "No workout planned for this day.";
    throw new Error("No workout today");
}

// Load saved timer settings
const savedRest  = localStorage.getItem('timer_rest');
const savedSetup = localStorage.getItem('timer_setup');
if (savedRest)  window.REST_DURATION  = parseInt(savedRest);
if (savedSetup) window.SETUP_DURATION = parseInt(savedSetup);

// --- Build exercise queue ---
// Supersets are grouped: each entry is either a single exercise
// or an array of exercises sharing the same supersetGroup.
function buildQueue(exercises) {
    const queue = [];
    const groupMap = {}; // supersetGroup -> queue index

    exercises.forEach(ex => {
        if (ex.supersetGroup != null) {
            if (groupMap[ex.supersetGroup] === undefined) {
                groupMap[ex.supersetGroup] = queue.length;
                queue.push({ type: 'superset', group: ex.supersetGroup, exercises: [ex] });
            } else {
                queue[groupMap[ex.supersetGroup]].exercises.push(ex);
            }
        } else {
            queue.push({ type: 'single', exercises: [ex] });
        }
    });

    return queue;
}

const queue = buildQueue(workout.exercises);

// --- State ---
var queueIndex    = 0;  // which queue entry (single or superset)
var currentSet    = 1;  // which set (1-based)
var supersetPos   = 0;  // which exercise within the current superset
var phase         = 'idle';
var paused        = false;
var timeLeft      = 0;
var totalSec      = 0;
var timerTimeout  = null;

function currentEntry() { return queue[queueIndex]; }

function currentExercise() {
    return currentEntry().exercises[supersetPos];
}

function workDuration() {
    return currentExercise().reps * 3;
}

function updateStatus(text) {
    status.textContent = String(text);
}

function setTimerDisplay(sec) {
    timer.textContent = sec;
    const offset = circumference - (sec / totalSec) * circumference;
    progress.style.strokeDashoffset = offset;
}

function startPhase(newPhase) {
    phase = newPhase;

    const entry = currentEntry();
    const ex    = currentExercise();
    const totalSets = ex.sets;

    if (phase === 'work') {
        totalSec = workDuration();
        if (entry.type === 'superset') {
            const pos   = supersetPos + 1;
            const total = entry.exercises.length;
            updateStatus(ex.name + '  (' + pos + '/' + total + ')  —  set ' + currentSet + ' / ' + totalSets);
        } else {
            updateStatus(ex.name);
            setStatus.textContent = 'Set: ' + currentSet + ' / ' + totalSets
        }
    } else if (phase === 'rest') {
        totalSec = window.REST_DURATION;
        updateStatus('Rest');
    } else if (phase === 'setup') {
        totalSec = window.SETUP_DURATION;
        updateStatus('Setup: ' + currentExercise().name);
    }

    timeLeft = totalSec;
    setTimerDisplay(timeLeft);
    if (timerTimeout) clearTimeout(timerTimeout);
    tick();
}

function tick() {
    if (paused) {
        timerTimeout = setTimeout(tick, 100);
        return;
    }

    setTimerDisplay(timeLeft);

    if (timeLeft > 0) {
        timeLeft--;
        timerTimeout = setTimeout(tick, 1000);
        return;
    }

    onPhaseEnd();
}

function onPhaseEnd() {
    const entry = currentEntry();

    if (phase === 'work') {
        const isSuperset    = entry.type === 'superset';
        const lastInGroup   = supersetPos >= entry.exercises.length - 1;
        const setsForThis   = currentExercise().sets;

        if (isSuperset && !lastInGroup) {
            // Move to next exercise in the superset — no rest
            supersetPos++;
            startPhase('work');

        } else if (currentSet < setsForThis) {
            // More sets remain — rest then repeat from start of superset
            startPhase('rest');

        } else {
            // All sets done — move to next queue entry
            queueIndex++;
            if (queueIndex < queue.length) {
                currentSet  = 1;
                supersetPos = 0;
                startPhase('setup');
            } else {
                phase = 'done';
                updateStatus('Done with training today!');
                timer.textContent = '✓';
                progress.style.strokeDashoffset = 0;
            }
        }

    } else if (phase === 'rest') {
        // After rest, go back to first exercise of the superset (or single)
        supersetPos = 0;
        currentSet++;
        startPhase('work');

    } else if (phase === 'setup') {
        supersetPos = 0;
        startPhase('work');
    }
}

// Click to start
timer.style.cursor = 'pointer';
timer.addEventListener('click', () => {
    if (phase === 'idle') {
        timer.style.cursor = '';
        currentSet  = 1;
        supersetPos = 0;
        startPhase('work');
    }
});

// Pause / resume
pause.addEventListener('click', () => {
    if (phase === 'idle' || phase === 'done') return;
    paused = !paused;
    pause.textContent = paused ? 'Resume' : 'Pause';
    if (!paused) tick();
});

// Skip
skip.addEventListener('click', () => {
    if (phase === 'idle' || phase === 'done') return;
    if (timerTimeout) clearTimeout(timerTimeout);
    timeLeft = 0;
    onPhaseEnd();
});

updateStatus(currentExercise().name);