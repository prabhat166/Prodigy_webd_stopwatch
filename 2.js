document.addEventListener("DOMContentLoaded", () => {
    let startTime = 0;
    let elapsedTime = 0; // ms total
    let rafId = null;
    let isRunning = false;
    let lastLapTime = 0;

    const display = document.getElementById("display");
    const startPauseBtn = document.getElementById("startPauseBtn");
    const resetBtn = document.getElementById("resetBtn");
    const lapBtn = document.getElementById("lapBtn");
    const laps = document.getElementById("laps");

    // format milliseconds -> "hh:mm:ss.mmm"
    function formatTime(ms) {
        ms = Math.max(0, Math.floor(ms));
        const hours = Math.floor(ms / 3600000);
        const minutes = Math.floor((ms % 3600000) / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        const milliseconds = ms % 1000;
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(milliseconds).padStart(3, "0")}`;
    }

    function updateDisplay() {
        display.textContent = formatTime(elapsedTime);
    }

    function tick(now) {
        elapsedTime = Math.floor(now - startTime);
        updateDisplay();
        rafId = requestAnimationFrame(tick);
    }

    function startTimer() {
        // Use performance.now for precision; account for already elapsed time
        startTime = performance.now() - elapsedTime;
        rafId = requestAnimationFrame(tick);
        isRunning = true;
        startPauseBtn.textContent = "Pause";
        lapBtn.disabled = false;
    }

    function pauseTimer() {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        isRunning = false;
        startPauseBtn.textContent = "Start";
        lapBtn.disabled = true;
    }

    function resetTimer() {
        pauseTimer();
        elapsedTime = 0;
        lastLapTime = 0;
        updateDisplay();
        laps.innerHTML = "";
    }

    function recordLap() {
        if (!isRunning) return;
        const lapNumber = laps.children.length + 1;
        const lapDuration = elapsedTime - lastLapTime; // time since last lap
        lastLapTime = elapsedTime;

        const li = document.createElement("li");
        li.innerHTML = `<strong>Lap ${lapNumber}</strong> — ${formatTime(lapDuration)} (Total: ${formatTime(elapsedTime)})`;
        // newest on top:
        if (laps.firstChild) laps.insertBefore(li, laps.firstChild);
        else laps.appendChild(li);
    }

    // Initial UI state
    updateDisplay();
    lapBtn.disabled = true;

    // Event listeners
    startPauseBtn.addEventListener("click", () => {
        isRunning ? pauseTimer() : startTimer();
    });

    resetBtn.addEventListener("click", resetTimer);
    lapBtn.addEventListener("click", recordLap);

    // Optional: keyboard shortcuts (Space to start/pause, L for lap, R for reset)
    document.addEventListener("keydown", (e) => {
        if (e.code === "Space") {
            e.preventDefault();
            isRunning ? pauseTimer() : startTimer();
        } else if (e.key.toLowerCase() === "l") {
            recordLap();
        } else if (e.key.toLowerCase() === "r") {
            resetTimer();
        }
    });
});