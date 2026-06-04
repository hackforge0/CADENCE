let currentDay = 'Monday';

const exerciseTemplate = `
    <hr>
    <input type="text" class="exercise-name" placeholder="Exercise Name">
    <input type="number" class="sets" placeholder="Sets">
    <input type="number" class="reps" placeholder="Reps">
    <input type="number" class="superset-group" placeholder="Superset Group (optional)">
    <button class="remove-exercise" onclick="removeExercise(this)">Remove</button>
`;

function switchDay(day) {
    currentDay = day;

    document.querySelectorAll('.day-tab').forEach(btn => {
        btn.classList.toggle('active', btn.textContent === day);
    });

    loadWorkout();
}

function addExercise() {
    const container = document.querySelector('.workout-container');
    const exerciseDiv = document.createElement('div');
    exerciseDiv.innerHTML = exerciseTemplate;
    container.appendChild(exerciseDiv);
}

function removeExercise(btn) {
    btn.closest('div').remove();
}

function saveWorkout() {
    const exercises = [];

    document.querySelectorAll('.workout-container > div').forEach(exerciseDiv => {
        exercises.push({
            name: exerciseDiv.querySelector('.exercise-name').value,
            sets: Number(exerciseDiv.querySelector('.sets').value),
            reps: Number(exerciseDiv.querySelector('.reps').value),
            supersetGroup: Number(exerciseDiv.querySelector('.superset-group').value) || null
        });
    });

    const workout = {
        workoutname: document.getElementById('workname').value,
        exercises
    };

    localStorage.setItem('workout_' + currentDay, JSON.stringify(workout));
    console.log('Saved', currentDay, workout);
}

function loadWorkout() {
    const container = document.querySelector('.workout-container');
    container.innerHTML = '';

    const saved = localStorage.getItem('workout_' + currentDay);

    if (!saved) {
        document.getElementById('workname').value = '';
        return;
    }

    const workout = JSON.parse(saved);
    document.getElementById('workname').value = workout.workoutname || '';

    (workout.exercises || []).forEach(ex => {
        const exerciseDiv = document.createElement('div');
        exerciseDiv.innerHTML = exerciseTemplate;
        exerciseDiv.querySelector('.exercise-name').value = ex.name || '';
        exerciseDiv.querySelector('.sets').value = ex.sets || '';
        exerciseDiv.querySelector('.reps').value = ex.reps || '';
        exerciseDiv.querySelector('.superset-group').value = ex.supersetGroup || '';
        container.appendChild(exerciseDiv);
    });
}


function exportWorkout() {
    const saved = localStorage.getItem('workout_' + currentDay);

    if (!saved) {
        alert('No workout saved for ' + currentDay + ' yet.');
        return;
    }

    const blob = new Blob([saved], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workout_' + currentDay + '.json';
    a.click();
    URL.revokeObjectURL(url);
}

function importWorkout() {
    document.getElementById('importFile').click();
}

function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);

            // Basic validation
            if (!data.workoutname || !Array.isArray(data.exercises)) {
                alert('Invalid workout file.');
                return;
            }

            localStorage.setItem('workout_' + currentDay, JSON.stringify(data));
            loadWorkout();
            alert('Imported to ' + currentDay + ' successfully!');
        } catch {
            alert('Could not read file — make sure it is a valid workout JSON.');
        }
    };

    reader.readAsText(file);

    // Reset so the same file can be re-imported if needed
    event.target.value = '';
}

loadWorkout();